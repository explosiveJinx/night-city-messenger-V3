// Responsive helpers (no dependencies).
//
// 1. Keeps --app-h / --app-top in sync with the *visible* viewport, so the
//    on-screen keyboard and collapsing browser bars on phones can never hide
//    the composer or the SEND button.
// 2. Lets the message box grow with the text on small screens.

const root = document.documentElement;
const vv = window.visualViewport;

function syncViewport() {
  // When the user pinch-zooms, ignore the visual viewport so the app doesn't shrink.
  const zoomed = vv && vv.scale > 1.01;
  const h = vv && !zoomed ? vv.height : window.innerHeight;
  const top = vv && !zoomed ? vv.offsetTop : 0;
  root.style.setProperty('--app-h', Math.round(h) + 'px');
  root.style.setProperty('--app-top', Math.round(top) + 'px');
}
syncViewport();
window.addEventListener('resize', syncViewport);
window.addEventListener('orientationchange', () => setTimeout(syncViewport, 250));
if (vv) { vv.addEventListener('resize', syncViewport); vv.addEventListener('scroll', syncViewport); }

// Must match the single-pane breakpoint in css/style.css
export const compact = window.matchMedia('(max-width:860px), (max-height:500px) and (pointer:coarse)');

/** Grow a textarea to fit its content (compact layout only; desktop keeps its resize handle). */
export function fit(ta) {
  if (!ta) return;
  ta.style.height = '';
  if (!compact.matches) return;
  ta.style.height = Math.min(ta.scrollHeight + 2, Math.round((vv ? vv.height : window.innerHeight) * 0.3)) + 'px';
}
document.addEventListener('input', (e) => { if (e.target.matches?.('.comp textarea')) fit(e.target); });
compact.addEventListener?.('change', () => document.querySelectorAll('.comp textarea').forEach(fit));

// Drop the "(Ctrl+Enter to send)" hint from placeholders in the compact layout
// (it's meaningless on touch screens and doesn't fit in a small box).
function tidyPlaceholders() {
  document.querySelectorAll('.comp textarea').forEach((ta) => {
    const full = ta.dataset.ph ?? (ta.dataset.ph = ta.getAttribute('placeholder') || '');
    ta.setAttribute('placeholder', compact.matches ? full.replace(/\s*\(Ctrl\+Enter to send\)/, '') : full);
  });
}
new MutationObserver(tidyPlaceholders).observe(document.body || document.documentElement, { childList: true, subtree: true });
compact.addEventListener?.('change', tidyPlaceholders);
