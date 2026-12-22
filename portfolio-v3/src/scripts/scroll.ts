// Text that follows the scroll position. Plain JavaScript because CSS scroll timelines are missing in Firefox and in older Safari and Chromium builds.
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const show = (el: HTMLElement | null, o: number, y: number) => { if (!el) return; el.style.opacity = o.toFixed(3); el.style.transform = y ? `translateY(${y.toFixed(1)}px)` : 'none'; el.style.visibility = o <= .001 ? 'hidden' : 'visible'; };

export function startScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const foot = document.querySelector<HTMLElement>('.fade'), ids = document.querySelector<HTMLElement>('.tokenised'), words = [...document.querySelectorAll<HTMLElement>('.about .t')], marks = [...document.querySelectorAll<HTMLElement>('.hl')], tech = document.querySelector<HTMLElement>('.tech'), keys = tech ? [...tech.children] as HTMLElement[] : [];
  const update = () => {
    const vh = innerHeight, s = scrollY / vh, a = clamp(s / .45), i = clamp((s - .7) / .32), o = clamp((s - 1.78) / .24);
    show(foot, 1 - a, -40 * a); show(ids, i * (1 - o), 50 * (1 - i) - 50 * o);
    // The about paragraph is highlighted word by word as it rises through the window. Read every position first, then write.
    words.map(w => w.getBoundingClientRect()).forEach((r, k) => { words[k].style.backgroundSize = `${(clamp(((vh - r.top) / (vh + r.height) - .22) / .24) * 100).toFixed(1)}% 100%`; });
    marks.map(m => m.getBoundingClientRect()).forEach((r, k) => { marks[k].style.backgroundSize = `${(clamp((vh * .82 - r.top) / (vh * .3)) * 100).toFixed(1)}% 100%`; });
    // Tech badges fly in from the right, one after another. Measure the list, which never moves, not the badges.
    if (tech) { const t = clamp((vh * .92 - tech.getBoundingClientRect().top) / (vh * .5)), n = keys.length;
      keys.forEach((el, k) => { const u = clamp((t * (1 + (n - 1) * .3)) - k * .3), e = 1 - (1 - u) ** 3; el.style.opacity = clamp(u * 4).toFixed(3); el.style.transform = e === 1 ? 'none' : `perspective(900px) translate3d(${((1 - e) * 55).toFixed(1)}vw,${((1 - e) * -60).toFixed(1)}px,${((1 - e) * 260).toFixed(0)}px) rotateY(${((1 - e) * -75).toFixed(1)}deg) rotateZ(${((1 - e) * 14).toFixed(1)}deg)`; }); }
  };
  addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();
}
