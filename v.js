// The site's only script (docs/21 §8): loops play while in view and never under reduced
// motion, and "Watch the tour" swaps the tour in for the hero shot when asked. Without it,
// loops keep their controls and the tour link opens the movie.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      for (const e of es) e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause();
    }, { threshold: 0.4 });
    for (const v of document.querySelectorAll('video[data-loop]')) {
      v.controls = false;
      io.observe(v);
    }
  }
  const link = document.querySelector('a[data-tour]');
  const tpl = document.getElementById('tour-tpl');
  link?.addEventListener('click', (e) => {
    const frame = document.querySelector('[data-tour-frame]');
    if (!tpl || !frame) return;
    e.preventDefault();
    const video = tpl.content.firstElementChild.cloneNode(true);
    frame.querySelector('picture')?.replaceWith(video);
    link.hidden = true;
    video.play().catch(() => {});
    video.focus();
  });
})();
