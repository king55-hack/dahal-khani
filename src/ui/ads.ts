// Google AdSense. Auto ads stay off in the AdSense account, so nothing covers the cards.
import { loadAdminKey } from './feedback';

const CLIENT = 'ca-pub-2296886982792117';
const RESULT_SLOT = '5197839281'; // ad unit "dahal-round-end"
const SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`;

let enabled = false;
type AdsWindow = Window & { adsbygoogle?: object[] };
/** Both banner and reward requests go through Google's queue; it works before the script has arrived. */
const push = (o: object) => ((window as AdsWindow).adsbygoogle ||= []).push(o);
let resultAd: HTMLElement | null = null;

/**
 * Loads the ad script, except on the creator's own device: third-party scripts
 * can read this page's storage (where the admin key is), and clicking your own
 * ads can get an AdSense account closed.
 */
export function loadAds() {
  if (!import.meta.env.PROD || loadAdminKey() || new URLSearchParams(location.search).has('admin')) return;
  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = SRC;
  script.dataset.adFrequencyHint = '30s';
  // on a developer's machine Google serves test ads
  if (location.hostname === 'localhost') script.dataset.adbreakTest = 'on';
  document.head.append(script);
  enabled = true;
  push({ preloadAdBreaks: 'on' });
}

/**
 * A banner along the top while the round result is on screen, away from the
 * buttons. The game redraws #app all the time, so the ad lives outside it (and
 * outside the zoomed body: an ad must not be scaled). One ad per result screen.
 */
export function showResultAd(visible: boolean) {
  if (!enabled || visible === !!resultAd) return;
  if (!visible) {
    resultAd?.remove();
    resultAd = null;
    return;
  }
  resultAd = document.createElement('div');
  resultAd.className = 'result-ad';
  const slot = document.createElement('ins');
  slot.className = 'adsbygoogle';
  slot.dataset.adClient = CLIENT;
  slot.dataset.adSlot = RESULT_SLOT;
  resultAd.append(slot);
  document.documentElement.append(resultAd);
  push({});
}

export interface RewardEvents {
  /** an ad is ready: show the button, and call show() from its click */
  offer: (show: () => void) => void;
  /** watched to the end: give the reward */
  viewed: () => void;
  /** the ad took over the screen / left it again (for muting the game) */
  playing: (on: boolean) => void;
  /** the player is done with this offer, watched or skipped */
  closed: () => void;
}

/**
 * Ask Google for a rewarded ad (H5 Games Ads). Coins may only be given through
 * this: rewarding people for the ordinary banner gets an account closed. When
 * Google has no ad, offer() is never called and no button appears.
 */
export function requestReward(name: string, on: RewardEvents) {
  if (!enabled) return;
  let shown = false;
  push({
    type: 'reward',
    name,
    beforeReward: (showAdFn: () => void) =>
      on.offer(() => {
        shown = true;
        showAdFn();
      }),
    beforeAd: () => on.playing(true),
    afterAd: () => on.playing(false),
    adViewed: () => on.viewed(),
    adDismissed: () => {},
    adBreakDone: () => shown && on.closed(),
  });
}
