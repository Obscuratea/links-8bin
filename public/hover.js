// The light under a hovered item follows the pointer.
addEventListener('pointermove', (e) => {
  const n = e.target.closest?.('.hov'); if (!n) return;
  const r = n.getBoundingClientRect();
  n.style.setProperty('--x', `${e.clientX - r.left}px`); n.style.setProperty('--y', `${e.clientY - r.top}px`);
}, { passive: true });
