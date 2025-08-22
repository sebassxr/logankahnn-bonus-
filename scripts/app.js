/*
  scripts/app.js
  why: tiny UX helpers – year, external-link safety, a11y niceties
*/
(() => {
  // Year in footer
  const y = document.getElementById('y');
  if (y) y.textContent = new Date().getFullYear();

  // Ensure security headers for external links (target=_blank)
  document.querySelectorAll('a[target="_blank"]').forEach((a) => {
    const rel = (a.getAttribute('rel') || '').split(/\s+/).filter(Boolean);
    if (!rel.includes('noopener')) rel.push('noopener');
    if (!rel.includes('noreferrer')) rel.push('noreferrer');
    a.setAttribute('rel', rel.join(' '));
  });

  // Prefer reduced motion: expose a class for optional CSS hooks
  const reduce =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce && reduce.matches) document.documentElement.classList.add('reduced-motion');

  // Show focus styles only after keyboard navigation begins (a11y)
  function onFirstTab(e) {
    if (e.key === 'Tab') {
      document.documentElement.classList.add('kbd-nav');
      window.removeEventListener('keydown', onFirstTab);
    }
  }
  window.addEventListener('keydown', onFirstTab, { passive: true });

  // Smooth-scroll for same-page anchors (if present)
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    ev.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.setAttribute('tabindex', '-1'); // why: ensure focus for screen readers
    el.focus({ preventScroll: true });
  });
})();
