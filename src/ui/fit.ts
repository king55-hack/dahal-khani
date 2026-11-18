// Fit the game to the screen. The layout is drawn for a phone-sized window; on a big monitor everything would be tiny.
// So the whole page is zoomed (CSS `zoom`) by a factor chosen from the window size: 1 on phones, up to 2.6 on a 4K monitor.
// A phone, or any small window, gets exactly the layout it had before.
let fit = 1;

/** The zoom for a window of this size. */
export function fitFor(w: number, h: number): number {
  const z = h > w ? w / 560 : Math.min(w / 900, h / 620); // upright window: keep ~560 px of width; wide window: ~900 x 620
  const max = h > w ? 2 : 2.6;
  return Math.round(Math.min(max, Math.max(1, z)) * 100) / 100;
}

export function applyFit() {
  fit = fitFor(innerWidth, innerHeight);
  document.documentElement.style.setProperty('--fit', String(fit));
}

/** The current zoom. Positions read from the page (getBoundingClientRect) are screen pixels; divide by this to place things. */
export const getFit = () => fit;

applyFit();
window.addEventListener('resize', applyFit);
window.addEventListener('orientationchange', applyFit);
