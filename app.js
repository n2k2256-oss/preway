(() => {
  'use strict';
  const inlineVideo = document.querySelector('.solution-video');
  const toggle = document.querySelector('.video-toggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Figma 837:5406 stays visible for 2 seconds, then fades into the brand hero.
  const root = document.documentElement;
  let introTimer;
  const finishIntro = () => {
    clearTimeout(introTimer);
    root.classList.remove('hero-intro');
  };
  if (root.classList.contains('hero-intro')) {
    const heroImages = [...document.querySelectorAll('.hero img')];
    Promise.all(heroImages.map(image => image.decode ? image.decode().catch(() => {}) : Promise.resolve()))
      .then(() => {
        if (!root.classList.contains('hero-intro')) return;
        if (reducedMotion.matches) finishIntro();
        else requestAnimationFrame(() => requestAnimationFrame(() => {
          if (root.classList.contains('hero-intro')) introTimer = setTimeout(finishIntro, 2000);
        }));
      });
    // A broken or stalled image must never leave the brand title hidden.
    const safetyTimer = setTimeout(finishIntro, 8000);
    window.addEventListener('pagehide', () => { clearTimeout(safetyTimer); finishIntro(); }, { once: true });
  }
  reducedMotion.addEventListener('change', event => { if (event.matches) finishIntro(); });
  // Progressive enhancement: content stays visible without JS or motion support.
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const revealTargets = [...document.querySelectorAll([
      '.section-label', '.section-title', '.section-copy', '.overview-copy',
      '.spots article', '.wants-grid article', '.core-need', '.solution-media',
      '.principles article', '.font-korean', '.font-english', '.palette',
      '.interface-heading > h3', '.interface-heading > p', '.interface-media',
      '.cta > *'
    ].join(','))];
    const revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    document.querySelectorAll('.page > section').forEach(section => {
      const targets = revealTargets.filter(target => section.contains(target));
      targets.forEach((target, index) => {
        target.dataset.reveal = '';
        target.style.setProperty('--reveal-delay', `${(index % 3) * 85}ms`);
        if (target.getBoundingClientRect().bottom <= 0) target.classList.add('is-revealed');
        else revealObserver.observe(target);
      });
    });
    document.addEventListener('focusin', event => {
      const target = event.target.closest('[data-reveal]');
      if (target) { target.classList.add('is-revealed'); revealObserver.unobserve(target); }
    });
    reducedMotion.addEventListener('change', event => {
      if (!event.matches) return;
      revealObserver.disconnect();
      revealTargets.forEach(target => target.classList.add('is-revealed'));
    });
  }
  let manuallyPaused = false;
  const syncButton = () => {
    toggle.textContent = inlineVideo.paused ? '재생' : '일시정지';
    toggle.setAttribute('aria-label', `미리보기 ${inlineVideo.paused ? '재생' : '일시정지'}`);
    toggle.setAttribute('aria-pressed', String(!inlineVideo.paused));
    toggle.toggleAttribute('data-paused', inlineVideo.paused);
  };
  const playInline = () => inlineVideo.play().catch(syncButton);
  inlineVideo.addEventListener('play', syncButton);
  inlineVideo.addEventListener('pause', syncButton);
  toggle.addEventListener('click', () => {
    if (inlineVideo.paused) { manuallyPaused = false; playInline(); }
    else { manuallyPaused = true; inlineVideo.pause(); }
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !reducedMotion.matches && !manuallyPaused && !document.hidden) playInline();
      else inlineVideo.pause();
    }, { threshold: 0.35 }).observe(inlineVideo);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) inlineVideo.pause(); });
  syncButton();
  const dialog = document.querySelector('.demo-dialog');
  const demoVideo = dialog.querySelector('video');
  const openButton = document.querySelector('[data-open-demo]');
  openButton.addEventListener('click', () => {
    inlineVideo.pause();
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    demoVideo.currentTime = 0;
    demoVideo.play().catch(() => {});
  });
  dialog.querySelector('.close-demo').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => { demoVideo.pause(); document.body.style.overflow = ''; openButton.focus(); });
})();
