(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.direction .principles article').forEach(row => { row.tabIndex = 0; });
  const scenes = [
    { root: document.querySelector('.prep-main'), before: document.querySelector('.prep-screen'), after: document.querySelector('.prep-screen-next') },
    { root: document.querySelector('.review-phone'), before: document.querySelector('[data-node-id="1040:6693"] img'), after: document.querySelector('.review-phone-next') }
  ].map(scene => ({ ...scene, visible: false, timer: 0, version: 0 }));
  const showTarget = scene => {
    scene.root.classList.remove('screen-reset');
    scene.root.classList.add('screen-changed');
    scene.before.setAttribute('aria-hidden', 'true');
    scene.after.removeAttribute('aria-hidden');
  };
  const reset = scene => {
    clearTimeout(scene.timer);
    scene.version++;
    scene.root.classList.add('screen-reset');
    scene.root.classList.remove('screen-changed');
    scene.before.removeAttribute('aria-hidden');
    scene.after.setAttribute('aria-hidden', 'true');
  };
  const start = async scene => {
    reset(scene);
    if (reduced.matches) { showTarget(scene); return; }
    const version = scene.version;
    try { await scene.after.decode(); } catch { return; }
    if (!scene.visible || document.hidden || version !== scene.version) return;
    scene.root.classList.remove('screen-reset');
    scene.timer = setTimeout(() => {
      if (scene.visible && !document.hidden && version === scene.version) showTarget(scene);
    }, 2000);
  };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const scene = scenes.find(item => item.root === entry.target);
      // Start only when enough of the actual device artwork is in view.
      const visible = entry.isIntersecting && entry.intersectionRatio >= .35;
      if (visible === scene.visible) return;
      scene.visible = visible;
      if (visible) start(scene);
      else reset(scene);
    });
  }, { threshold: [0, .35] });
  scenes.forEach(scene => observer.observe(scene.root));
  document.addEventListener('visibilitychange', () => {
    scenes.forEach(scene => { if (document.hidden) reset(scene); else if (scene.visible) start(scene); });
  });
  reduced.addEventListener('change', () => scenes.forEach(scene => { if (scene.visible) start(scene); }));
})();
