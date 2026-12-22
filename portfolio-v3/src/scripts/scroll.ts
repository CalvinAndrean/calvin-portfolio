// Text that follows the scroll position. Plain JavaScript because CSS scroll timelines are missing in Firefox and in older Safari and Chromium builds.
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const show = (el: HTMLElement | null, o: number, y: number) => { if (!el) return; el.style.opacity = o.toFixed(3); el.style.transform = y ? `translateY(${y.toFixed(1)}px)` : 'none'; el.style.visibility = o <= .001 ? 'hidden' : 'visible'; };

export function startScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const foot = document.querySelector<HTMLElement>('.fade'), ids = document.querySelector<HTMLElement>('.tokenised'), words = [...document.querySelectorAll<HTMLElement>('.about .t')];
  const update = () => {
    const vh = innerHeight, s = scrollY / vh, a = clamp(s / .45), i = clamp((s - .7) / .32), o = clamp((s - 1.78) / .24);
    show(foot, 1 - a, -40 * a); show(ids, i * (1 - o), 50 * (1 - i) - 50 * o);
    // The about paragraph is highlighted word by word as it rises through the window. Read every position first, then write.
    words.map(w => w.getBoundingClientRect()).forEach((r, k) => { words[k].style.backgroundSize = `${(clamp(((vh - r.top) / (vh + r.height) - .22) / .24) * 100).toFixed(1)}% 100%`; });
  };
  addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();
}
