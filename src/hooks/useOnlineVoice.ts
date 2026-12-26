import { useCallback, useEffect, useRef, useState } from 'react';
import type { ActiveOnlineRoom } from '../types/games';
import type { ConnectionState, OnlineRtcEvent } from './useOnlineSocket';

export type MicPermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';

interface UseOnlineVoiceOptions {
  onlineActive: boolean;
  connState: ConnectionState;
  activeRoom: ActiveOnlineRoom | null;
  muted: boolean;
  incomingRtcSignal: OnlineRtcEvent | null;
  onSendRtcSignal: (signal: OnlineRtcEvent['signal']) => boolean;
  onClearRtcSignal: () => void;
}

export function useOnlineVoice({
  onlineActive,
  connState,
  activeRoom,
  muted,
  incomingRtcSignal,
  onSendRtcSignal,
  onClearRtcSignal,
}: UseOnlineVoiceOptions) {
  const [isNetworkOnline, setIsNetworkOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [micEnabled, setMicEnabled] = useState<boolean>(false);
  const [micPermission, setMicPermission] = useState<MicPermissionState>('prompt');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isRemoteSpeaking, setIsRemoteSpeaking] = useState<boolean>(false);
  const [offlineAlert, setOfflineAlert] = useState<string | null>(null);

  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const remoteAudioElRef = useRef<HTMLAudioElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const localAnalyserRef = useRef<AnalyserNode | null>(null);
  const remoteAnalyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const requestedOnOpenRef = useRef<boolean>(false);
  const sendSignalRef = useRef(onSendRtcSignal);
  sendSignalRef.current = onSendRtcSignal;

  // Track browser online / offline connectivity status live
  useEffect(() => {
    const handleOnline = () => {
      setIsNetworkOnline(true);
      setOfflineAlert(null);
    };
    const handleOffline = () => {
      setIsNetworkOnline(false);
      setMicEnabled(false);
      setIsSpeaking(false);
      if (localStreamRef.current) {
        localStreamRef.current.getAudioTracks().forEach((t) => {
          t.enabled = false;
        });
      }
      setOfflineAlert(
        'لا يوجد اتصال بالإنترنت حالياً — يرجى الاتصال بالشبكة لتشغيل المايك والمحادثة الصوتية أونلاين.',
      );
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const ensureAudioCtx = useCallback((): AudioContext | null => {
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    }
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      const ctx = new Ctor();
      audioCtxRef.current = ctx;
      return ctx;
    } catch {
      return null;
    }
  }, []);

  const startLocalAnalyser = useCallback(
    (stream: MediaStream) => {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      try {
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.55;
        src.connect(analyser);
        localAnalyserRef.current = analyser;
      } catch {
        // Ignore WebAudio routing errors
      }
    },
    [ensureAudioCtx],
  );

  const attachRemoteAnalyser = useCallback(
    (stream: MediaStream) => {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      try {
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.55;
        src.connect(analyser);
        remoteAnalyserRef.current = analyser;
      } catch {
        // Ignore WebAudio routing errors
      }
    },
    [ensureAudioCtx],
  );

  const requestAndEnableMic = useCallback(
    async (explicitTap = false): Promise<boolean> => {
      const currentlyOnline =
        typeof navigator === 'undefined' ? true : navigator.onLine;
      if (!currentlyOnline) {
        setIsNetworkOnline(false);
        setMicEnabled(false);
        setOfflineAlert(
          'لا يوجد اتصال بالإنترنت حالياً — يرجى الاتصال بالشبكة لتشغيل المايك والمحادثة الصوتية أونلاين.',
        );
        return false;
      }

      if (explicitTap && connState === 'disconnected') {
        setOfflineAlert(
          'تعذر الاتصال بخادم المحادثة الصوتية — تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.',
        );
        return false;
      }

      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== 'function'
      ) {
        setMicPermission('unsupported');
        if (explicitTap) {
          setOfflineAlert('الميكروفون غير مدعوم في هذا المتصفح.');
        }
        return false;
      }

      // Reuse existing local stream if still live
      if (localStreamRef.current) {
        const tracks = localStreamRef.current.getAudioTracks();
        if (tracks.some((t) => t.readyState === 'live')) {
          tracks.forEach((t) => {
            t.enabled = true;
          });
          setMicEnabled(true);
          setMicPermission('granted');
          setOfflineAlert(null);
          return true;
        }
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        localStreamRef.current = stream;
        setMicPermission('granted');
        setMicEnabled(true);
        setOfflineAlert(null);
        startLocalAnalyser(stream);

        // Attach audio track dynamically if RTCPeerConnection is already open
        if (pcRef.current) {
          const senders = pcRef.current.getSenders();
          stream.getAudioTracks().forEach((track) => {
            const already = senders.some((s) => s.track === track);
            if (!already) pcRef.current?.addTrack(track, stream);
          });
        }
        return true;
      } catch {
        setMicPermission('denied');
        setMicEnabled(false);
        if (explicitTap) {
          setOfflineAlert('يرجى السماح بصلاحية الميكروفون من إعدادات المتصفح للتحدث أونلاين.');
        }
        return false;
      }
    },
    [connState, startLocalAnalyser],
  );

  const muteMic = useCallback(() => {
    setMicEnabled(false);
    setIsSpeaking(false);
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = false;
      });
    }
  }, []);

  const toggleMic = useCallback(async () => {
    if (micEnabled) {
      muteMic();
      return;
    }
    await requestAndEnableMic(true);
  }, [micEnabled, muteMic, requestAndEnableMic]);

  // Automatically request microphone permission when Online section is activated (if connected)
  useEffect(() => {
    if (!onlineActive) {
      requestedOnOpenRef.current = false;
      setMicEnabled(false);
      setIsSpeaking(false);
      setIsRemoteSpeaking(false);
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
      localAnalyserRef.current = null;
      remoteAnalyserRef.current = null;
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
      if (remoteAudioElRef.current) {
        remoteAudioElRef.current.srcObject = null;
      }
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsNetworkOnline(false);
      setOfflineAlert(
        'لا يوجد اتصال بالإنترنت حالياً — يرجى الاتصال بالشبكة لتشغيل المايك والمحادثة الصوتية أونلاين.',
      );
      return;
    }

    if (!requestedOnOpenRef.current) {
      requestedOnOpenRef.current = true;
      void requestAndEnableMic(false);
    }
  }, [onlineActive, requestAndEnableMic]);

  // Real-time Web Audio speaking level loop for animated audio waves around avatar
  useEffect(() => {
    if (!onlineActive) return;
    const dataBuf = new Uint8Array(128);

    const tick = () => {
      if (micEnabled && localAnalyserRef.current) {
        localAnalyserRef.current.getByteTimeDomainData(dataBuf);
        let sumSq = 0;
        for (let i = 0; i < dataBuf.length; i++) {
          const norm = (dataBuf[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / dataBuf.length);
        setIsSpeaking(rms > 0.032);
      } else {
        setIsSpeaking(false);
      }

      if (remoteAnalyserRef.current && !muted) {
        remoteAnalyserRef.current.getByteTimeDomainData(dataBuf);
        let sumSq = 0;
        for (let i = 0; i < dataBuf.length; i++) {
          const norm = (dataBuf[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / dataBuf.length);
        setIsRemoteSpeaking(rms > 0.025);
      } else {
        setIsRemoteSpeaking(false);
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [onlineActive, micEnabled, muted]);

  // Manage live WebRTC RTCPeerConnection when inside an active playing online room
  const roomCode = activeRoom?.code ?? null;
  const roomStatus = activeRoom?.status ?? null;
  const myPlayer = activeRoom?.myPlayer ?? 1;

  useEffect(() => {
    if (!onlineActive || !roomCode || roomStatus !== 'playing') {
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
      if (remoteAudioElRef.current) {
        remoteAudioElRef.current.srcObject = null;
      }
      remoteStreamRef.current = null;
      remoteAnalyserRef.current = null;
      setIsRemoteSpeaking(false);
      return;
    }

    if (typeof RTCPeerConnection === 'undefined') return;

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });
    pcRef.current = pc;

    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current!);
      });
    }

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        sendSignalRef.current({ candidate: ev.candidate.toJSON() });
      }
    };

    pc.ontrack = (ev) => {
      const [stream] = ev.streams;
      if (!stream) return;
      remoteStreamRef.current = stream;
      attachRemoteAnalyser(stream);
      if (!remoteAudioElRef.current) {
        const audioEl = new Audio();
        audioEl.autoplay = true;
        remoteAudioElRef.current = audioEl;
      }
      remoteAudioElRef.current.muted = muted;
      remoteAudioElRef.current.srcObject = stream;
      remoteAudioElRef.current.play().catch(() => {});
    };

    // Player 1 acts as the initiator when both players enter the playing match
    if (myPlayer === 1) {
      pc.onnegotiationneeded = async () => {
        try {
          const offer = await pc.createOffer({ offerToReceiveAudio: true });
          await pc.setLocalDescription(offer);
          sendSignalRef.current({ sdp: pc.localDescription ?? offer });
        } catch {
          // Ignore negotiation error
        }
      };
      // Trigger initial offer even before local audio track if mic is currently muted
      void (async () => {
        try {
          pc.addTransceiver('audio', { direction: 'sendrecv' });
          const offer = await pc.createOffer({ offerToReceiveAudio: true });
          await pc.setLocalDescription(offer);
          sendSignalRef.current({ sdp: pc.localDescription ?? offer });
        } catch {
          // Ignore offer error
        }
      })();
    }

    return () => {
      pc.close();
      if (pcRef.current === pc) pcRef.current = null;
    };
  }, [onlineActive, roomCode, roomStatus, myPlayer, attachRemoteAnalyser, muted]);

  // Apply mute state to remote WebRTC audio playback
  useEffect(() => {
    if (remoteAudioElRef.current) {
      remoteAudioElRef.current.muted = muted;
    }
  }, [muted]);

  // Consume incoming WebRTC SDP / ICE signals from peer
  useEffect(() => {
    if (!incomingRtcSignal) return;
    const pc = pcRef.current;
    onClearRtcSignal();
    if (!pc) return;

    const { sdp, candidate } = incomingRtcSignal.signal;
    void (async () => {
      try {
        if (sdp) {
          await pc.setRemoteDescription(new RTCSessionDescription(sdp));
          if (sdp.type === 'offer') {
            if (localStreamRef.current) {
              const senders = pc.getSenders();
              localStreamRef.current.getAudioTracks().forEach((track) => {
                if (!senders.some((s) => s.track === track)) {
                  pc.addTrack(track, localStreamRef.current!);
                }
              });
            }
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            sendSignalRef.current({ sdp: pc.localDescription ?? answer });
          }
        } else if (candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
      } catch {
        // Ignore stale ICE / SDP negotiation race
      }
    })();
  }, [incomingRtcSignal, onClearRtcSignal]);

  const clearOfflineAlert = useCallback(() => setOfflineAlert(null), []);

  return {
    isNetworkOnline,
    micEnabled,
    micPermission,
    isSpeaking,
    isRemoteSpeaking,
    offlineAlert,
    clearOfflineAlert,
    toggleMic,
    requestAndEnableMic,
  };
}
