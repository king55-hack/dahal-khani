// Google AdSense. Auto ads stay off in the AdSense account, so nothing covers the cards.
import { loadAdminKey } from './feedback';

const CLIENT = 'ca-pub-2296886982792117';
const RESULT_SLOT = '5197839281'; // ad unit "dahal-round-end"
const SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`;

let enabled = false;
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
  document.head.append(script);
  enabled = true;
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
  const w = window as unknown as { adsbygoogle?: object[] };
  (w.adsbygoogle ||= []).push({});
}
