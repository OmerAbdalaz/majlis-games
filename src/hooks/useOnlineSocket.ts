import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ActiveOnlineRoom,
  GameId,
  OnlineRoomSummary,
  PlayerNum,
} from '../types/games';

const ONLINE_SERVER_URL = 'https://majlis-games-8j5c.onrender.com';

export type ConnectionState = 'connecting' | 'connected' | 'disconnected';

export interface OnlineTauntEvent {
  id: string;
  fromPlayer: PlayerNum;
  senderName: string;
  text: string;
}

export interface OnlineVoiceEvent {
  id: string;
  fromPlayer: PlayerNum;
  senderName: string;
  audio: string;
}

export interface OnlineRtcEvent {
  id: string;
  fromPlayer: PlayerNum;
  signal: {
    sdp?: RTCSessionDescriptionInit;
    candidate?: RTCIceCandidateInit;
  };
}

export function useOnlineSocket(enabled: boolean) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const [connState, setConnState] = useState<ConnectionState>('disconnected');
  const [publicRooms, setPublicRooms] = useState<OnlineRoomSummary[]>([]);
  const [activeRoom, setActiveRoom] = useState<ActiveOnlineRoom | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [incomingTaunt, setIncomingTaunt] = useState<OnlineTauntEvent | null>(null);
  const [incomingVoice, setIncomingVoice] = useState<OnlineVoiceEvent | null>(null);
  const [incomingRtcSignal, setIncomingRtcSignal] = useState<OnlineRtcEvent | null>(null);
  const [connectionAttempt, setConnectionAttempt] = useState(0);

  const send = useCallback((payload: Record<string, unknown>) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    const connect = () => {
      if (cancelled) return;
      setConnState('connecting');
      const url = new URL('/ws', ONLINE_SERVER_URL);
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        if (cancelled) {
          ws.close();
          return;
        }
        setConnState('connected');
        setErrorMsg(null);
        ws.send(JSON.stringify({ type: 'lobby:list' }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(String(event.data));
          if (data.type === 'lobby:update' && Array.isArray(data.rooms)) {
            setPublicRooms(data.rooms);
          } else if (data.type === 'room:state' && data.room) {
            setActiveRoom((prev) => {
              // Idempotent guard: ignore stale seq numbers
              if (prev && prev.code === data.room.code && data.room.seq < prev.seq) {
                return prev;
              }
              return data.room as ActiveOnlineRoom;
            });
            setErrorMsg(null);
          } else if (data.type === 'room:taunt' && typeof data.text === 'string') {
            setIncomingTaunt({
              id: String(data.id ?? Date.now()),
              fromPlayer: data.fromPlayer === 2 ? 2 : 1,
              senderName: String(data.senderName ?? 'لاعب'),
              text: data.text,
            });
          } else if (data.type === 'room:voice' && typeof data.audio === 'string') {
            setIncomingVoice({
              id: String(data.id ?? Date.now()),
              fromPlayer: data.fromPlayer === 2 ? 2 : 1,
              senderName: String(data.senderName ?? 'لاعب'),
              audio: data.audio,
            });
          } else if (data.type === 'room:rtc' && data.signal && typeof data.signal === 'object') {
            setIncomingRtcSignal({
              id: String(data.id ?? Date.now()),
              fromPlayer: data.fromPlayer === 2 ? 2 : 1,
              signal: data.signal as OnlineRtcEvent['signal'],
            });
          } else if (data.type === 'room:left') {
            setActiveRoom(null);
          } else if (data.type === 'room:opponent_left') {
            setActiveRoom(null);
            setErrorMsg('غادر صديقك الغرفة');
          } else if (data.type === 'room:error' && typeof data.message === 'string') {
            setErrorMsg(data.message);
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        if (cancelled) return;
        setConnState('disconnected');
        reconnectTimerRef.current = window.setTimeout(connect, 2500);
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    connect();

    return () => {
      cancelled = true;
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [enabled, connectionAttempt]);

  const retryConnection = useCallback(() => {
    if (reconnectTimerRef.current) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    wsRef.current?.close();
    wsRef.current = null;
    setConnectionAttempt((attempt) => attempt + 1);
  }, []);

  const createRoom = useCallback(
    (gameId: GameId, name: string, isPublic: boolean) => {
      setErrorMsg(null);
      send({ type: 'room:create', gameId, name, isPublic });
    },
    [send],
  );

  const joinRoom = useCallback(
    (code: string, name: string) => {
      setErrorMsg(null);
      send({ type: 'room:join', code: code.trim().toUpperCase(), name });
    },
    [send],
  );

  const pushState = useCallback(
    (nextState: unknown, nextTurn: PlayerNum, winner: PlayerNum | 'draw' | null) => {
      send({ type: 'game:push_state', state: nextState, nextTurn, winner });
    },
    [send],
  );

  const sendTaunt = useCallback(
    (text: string) => {
      send({ type: 'room:taunt', text });
    },
    [send],
  );

  const sendVoice = useCallback(
    (audioDataUrl: string) => {
      return send({ type: 'room:voice', audio: audioDataUrl });
    },
    [send],
  );

  const sendRtcSignal = useCallback(
    (signal: OnlineRtcEvent['signal']) => {
      return send({ type: 'room:rtc', signal });
    },
    [send],
  );

  const restartRoom = useCallback(() => {
    send({ type: 'game:restart' });
  }, [send]);

  const leaveRoom = useCallback(() => {
    send({ type: 'room:leave' });
    setActiveRoom(null);
  }, [send]);

  const refreshLobby = useCallback(() => {
    send({ type: 'lobby:list' });
  }, [send]);

  const clearError = useCallback(() => setErrorMsg(null), []);
  const clearTaunt = useCallback(() => setIncomingTaunt(null), []);
  const clearVoice = useCallback(() => setIncomingVoice(null), []);
  const clearRtcSignal = useCallback(() => setIncomingRtcSignal(null), []);

  return {
    connState,
    retryConnection,
    publicRooms,
    activeRoom,
    errorMsg,
    incomingTaunt,
    incomingVoice,
    incomingRtcSignal,
    createRoom,
    joinRoom,
    pushState,
    sendTaunt,
    sendVoice,
    sendRtcSignal,
    restartRoom,
    leaveRoom,
    refreshLobby,
    clearError,
    clearTaunt,
    clearVoice,
    clearRtcSignal,
  };
}
