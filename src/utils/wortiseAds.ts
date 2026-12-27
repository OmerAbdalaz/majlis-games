interface WortiseAdsBridge {
  showRewarded(requestId: string): void;
  requestPrivacyChoices(): void;
  setBannerVisible?(visible: boolean): boolean;
  showInterstitial?(requestId: string): boolean;
}

declare global {
  interface Window {
    WortiseAds?: WortiseAdsBridge;
  }
}

interface WortiseRewardResult {
  requestId: string;
  rewarded: boolean;
}

interface WortiseInterstitialResult {
  requestId: string;
  shown: boolean;
}

const REWARD_RESULT_EVENT = 'wortise:reward-result';
const INTERSTITIAL_RESULT_EVENT = 'wortise:interstitial-result';
let requestSequence = 0;

export function showWortiseRewardedAd(): Promise<boolean> | null {
  const bridge = typeof window === 'undefined' ? undefined : window.WortiseAds;
  if (!bridge) return null;

  const requestId = `reward-${Date.now()}-${requestSequence++}`;
  return new Promise<boolean>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      window.removeEventListener(REWARD_RESULT_EVENT, handleResult);
      reject(new Error('Timed out waiting for the native rewarded ad.'));
    }, 120_000);

    const handleResult = (event: Event) => {
      const result = (event as CustomEvent<WortiseRewardResult>).detail;
      if (result?.requestId !== requestId) return;
      window.clearTimeout(timeout);
      window.removeEventListener(REWARD_RESULT_EVENT, handleResult);
      resolve(result.rewarded);
    };

    window.addEventListener(REWARD_RESULT_EVENT, handleResult);
    try {
      bridge.showRewarded(requestId);
    } catch (error) {
      window.clearTimeout(timeout);
      window.removeEventListener(REWARD_RESULT_EVENT, handleResult);
      reject(error);
    }
  });
}

export function requestWortisePrivacyChoices(): boolean {
  const bridge = typeof window === 'undefined' ? undefined : window.WortiseAds;
  if (!bridge) return false;
  bridge.requestPrivacyChoices();
  return true;
}

export function setWortiseBannerVisible(visible: boolean): boolean {
  const bridge = typeof window === 'undefined' ? undefined : window.WortiseAds;
  if (!bridge?.setBannerVisible) return false;
  return bridge.setBannerVisible(visible);
}

export function showWortiseInterstitialAd(): Promise<boolean> | null {
  const bridge = typeof window === 'undefined' ? undefined : window.WortiseAds;
  if (!bridge?.showInterstitial) return null;

  const requestId = `interstitial-${Date.now()}-${requestSequence++}`;
  return new Promise<boolean>((resolve) => {
    const cleanup = () => {
      window.clearTimeout(timeout);
      window.removeEventListener(INTERSTITIAL_RESULT_EVENT, handleResult);
    };
    const handleResult = (event: Event) => {
      const result = (event as CustomEvent<WortiseInterstitialResult>).detail;
      if (result?.requestId !== requestId) return;
      cleanup();
      resolve(result.shown);
    };
    const timeout = window.setTimeout(() => {
      window.removeEventListener(INTERSTITIAL_RESULT_EVENT, handleResult);
      resolve(false);
    }, 120_000);

    window.addEventListener(INTERSTITIAL_RESULT_EVENT, handleResult);
    try {
      if (!bridge.showInterstitial!(requestId)) {
        cleanup();
        resolve(false);
      }
    } catch (error) {
      cleanup();
      console.error('Unable to request a Wortise interstitial ad', error);
      resolve(false);
    }
  });
}
