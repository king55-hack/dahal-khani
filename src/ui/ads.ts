// Google AdSense. Auto ads stay off in the AdSense account, so nothing covers the cards.
import { loadAdminKey } from './feedback';

const SRC = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2296886982792117';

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
}
