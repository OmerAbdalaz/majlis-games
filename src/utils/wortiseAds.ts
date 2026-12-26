interface WortiseAdsBridge {
  showRewarded(requestId: string): void;
  requestPrivacyChoices(): void;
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

const REWARD_RESULT_EVENT = 'wortise:reward-result';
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
