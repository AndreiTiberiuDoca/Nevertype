(() => {
  const panel = document.querySelector('.cd-panel');
  if (!panel) return;
  const canvas = panel.querySelector('.cd-canvas');
  const button = panel.querySelector('.cd-toggle');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused = reduced.matches;
  let visible = !('IntersectionObserver' in window);
  function update() {
    const paused = userPaused || reduced.matches || !visible || document.hidden;
    panel.classList.toggle('cd-paused', paused);
    panel.classList.toggle('cd-reduced', reduced.matches);
    if (paused) canvas.pauseAnimations?.(); else canvas.unpauseAnimations?.();
    button.setAttribute('aria-pressed', String(userPaused));
    button.disabled = reduced.matches;
    const label = reduced.matches ? 'Animație redusă' : userPaused ? 'Pornește animația' : 'Oprește animația';
    button.setAttribute('aria-label', label + ' circuitelor');
    button.querySelector('.cd-control-text').textContent = label;
    button.querySelector('.cd-control-icon').textContent = userPaused || reduced.matches ? '▷' : 'Ⅱ';
  }
  button.addEventListener('click', () => { userPaused = !userPaused; update(); });
  reduced.addEventListener('change', () => { userPaused = reduced.matches; update(); });
  document.addEventListener('visibilitychange', update);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; update(); }, { threshold: .1 });
    observer.observe(panel);
  }
  update();
})();
