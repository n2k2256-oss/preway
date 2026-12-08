(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 801px)');
  const story = document.querySelector('.preview-story');
  const media = document.querySelector('.preview-media');
  const video = document.querySelector('.preview-video');
  const scene02Video = document.querySelector('.scene02-road video');
  const scene02Toggle = document.querySelector('.scene02-video-toggle');
  let scene02PausedByUser = false;
  const replay = document.querySelector('.preview-replay');
  const steps = [...document.querySelectorAll('.preview-step')];
  const progress = document.querySelector('.reading-progress');
  const process = document.querySelector('.process');
  const processSteps = [...process.querySelectorAll('.process-steps article')];
  const processPin = document.createElement('div');
  processPin.className = 'process-pin';
  while (process.firstChild) processPin.append(process.firstChild);
  process.append(processPin);
  process.id = 'service-process';
  process.classList.add('has-scroll-driven');
  const processBar = document.createElement('div');
  processBar.className = 'process-progress-status';
  processBar.setAttribute('role', 'progressbar');
  processBar.setAttribute('aria-label', '서비스 프로세스 진행 단계');
  processBar.setAttribute('aria-valuemin', '1');
  processBar.setAttribute('aria-valuemax', '4');
  processPin.append(processBar);
  processSteps.forEach(step => {
    if (!step.querySelector('.step-halo')) {
      const halo = document.createElement('img');
      halo.className = 'step-halo';
      halo.src = 'assets/4834d.svg';
      halo.alt = '';
      halo.width = halo.height = 30;
      step.append(halo);
    }
  });
  let processIndex = -1;
  function updateProcess() {
    const rect = process.getBoundingClientRect();
    let ratio;
    if (reduced.matches) ratio = 1;
    else if (desktop.matches) ratio = Math.max(0, Math.min(1, -rect.top / Math.max(1, (rect.height - innerHeight) * .85)));
    else ratio = Math.max(0, Math.min(1, (innerHeight * .8 - rect.top) / Math.max(1, rect.height * .85)));
    process.style.setProperty('--process-progress', ratio);
    const index = Math.min(3, Math.floor(ratio * 3 + .0001));
    if (index === processIndex) return;
    processIndex = index;
    processSteps.forEach((step, i) => {
      step.classList.toggle('is-complete', i < index);
      step.classList.toggle('is-current', i === index);
      if (i === index) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
      step.querySelector('img:not(.step-halo)').src = i <= index ? 'assets/048c8.svg' : 'assets/570d9.svg';
    });
    processBar.setAttribute('aria-valuenow', String(index + 1));
    processBar.setAttribute('aria-valuetext', `${index + 1}단계: ${processSteps[index].querySelector('h3').textContent}`);
  }
  let current = -1;
  let manualPreviewStep = false;
  let frame = 0;
  let inView = false;
  let pendingTime = null;
  // Keep the original design's coordinate system inside each device artwork.
  const resizeCanvas = canvas => {
    const width = canvas.parentElement.getBoundingClientRect().width;
    canvas.style.setProperty('--canvas-scale', width / Number(canvas.dataset.canvasWidth));
  };
  const canvasObserver = new ResizeObserver(entries => {
    for (const entry of entries) entry.target.querySelectorAll('[data-canvas-width]').forEach(resizeCanvas);
  });
  document.querySelectorAll('[data-canvas-width]').forEach(canvas => {
    resizeCanvas(canvas);
    canvasObserver.observe(canvas.parentElement);
  });
  // The three panels also work with keyboard focus and touch taps.
  const panels = [...document.querySelectorAll('.road-panel')];
  const activatePanel = target => panels.forEach(panel => {
    const active = panel === target;
    panel.classList.toggle('active', active);
    panel.setAttribute('aria-pressed', String(active));
  });
  panels.forEach(panel => {
    panel.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') activatePanel(panel); });
    panel.addEventListener('focus', () => activatePanel(panel));
    panel.addEventListener('click', () => activatePanel(panel));
  });
  function seekScene() {
    if (pendingTime === null || !Number.isFinite(video.duration)) return;
    video.currentTime = Math.min(pendingTime, Math.max(0, video.duration - .1));
    pendingTime = null;
  }
  video.addEventListener('loadedmetadata', seekScene);
  const play = () => { if (!document.hidden && inView && !reduced.matches && current === 2) video.play().catch(() => {}); };
  const syncScene02Toggle = () => {
    scene02Toggle.textContent = scene02Video.paused ? '영상 재생' : '일시정지';
    scene02Toggle.setAttribute('aria-label', scene02Video.paused ? '운전자 시점 영상 재생' : '운전자 시점 영상 일시정지');
    scene02Toggle.setAttribute('aria-pressed', String(!scene02Video.paused));
  };
  const playScene02 = () => {
    if (!document.hidden && inView && !reduced.matches && current === 1 && !scene02PausedByUser) scene02Video.play().catch(syncScene02Toggle);
  };
  scene02Video.addEventListener('play', syncScene02Toggle);
  scene02Video.addEventListener('pause', syncScene02Toggle);
  scene02Toggle.addEventListener('click', () => {
    if (scene02Video.paused) { scene02PausedByUser = false; scene02Video.play().catch(syncScene02Toggle); }
    else { scene02PausedByUser = true; scene02Video.pause(); }
  });
  syncScene02Toggle();
  function setStep(index) {
    if (index === current) return;
    current = index;
    steps.forEach((step, i) => {
      const active = i === index;
      step.classList.toggle('active', active);
      step.querySelector('button').setAttribute('aria-expanded', String(active));
      step.querySelector('.step-description').inert = !active;
    });
    media.classList.toggle('is-video', index === 2);
    media.classList.toggle('is-image02', index === 1);
    const image02 = media.querySelector('.preview-image02');
    image02.setAttribute('aria-hidden', String(index !== 1));
    image02.inert = index !== 1;
    media.querySelector('.preview-map').setAttribute('aria-hidden', String(index !== 0));
    video.setAttribute('aria-hidden', String(index !== 2));
    replay.hidden = index !== 2;
    video.pause();
    scene02Video.pause();
    if (index === 1) {
      scene02PausedByUser = false;
      scene02Video.currentTime = 0;
      playScene02();
    }
    if (index === 2) {
      pendingTime = index === 1 ? 0 : (Number.isFinite(video.duration) ? video.duration * .5 : 1.5);
      seekScene();
      play();
    }
  }
  const enhancementEnabled = () => desktop.matches && !reduced.matches;
  function configure() {
    story.classList.toggle('enhanced', enhancementEnabled());
    process.classList.toggle('process-pinned', enhancementEnabled());
    if (reduced.matches) { video.pause(); scene02Video.pause(); }
    else playScene02();
    schedule();
  }
  function update() {
    frame = 0;
    const total = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${total > 0 ? Math.min(1, scrollY / total) : 0})`;
    updateProcess();
    if (!enhancementEnabled()) return;
    const rect = story.getBoundingClientRect();
    const length = rect.height - innerHeight;
    if (rect.top <= innerHeight && rect.bottom >= 0 && length > 0) {
      const ratio = Math.min(.9999, Math.max(0, -rect.top / length));
      if (!manualPreviewStep) setStep(Math.floor(ratio * steps.length));
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  steps.forEach((step, index) => step.querySelector('button').addEventListener('click', () => {
    manualPreviewStep = true;
    setStep(index);
    if (enhancementEnabled()) {
      const start = scrollY + story.getBoundingClientRect().top;
      const range = story.getBoundingClientRect().height - innerHeight;
      // Immediate positioning prevents scroll handlers walking through other steps.
      window.scrollTo({ top: start + range * ((index + .15) / steps.length), behavior: 'instant' });
    }
  }));
  replay.addEventListener('click', () => {
    pendingTime = current === 2 && Number.isFinite(video.duration) ? video.duration * .5 : 0;
    seekScene();
    video.play().catch(() => {});
  });
  media.querySelectorAll('[data-preview-go]').forEach(button => {
    button.addEventListener('click', () => {
      steps[Number(button.dataset.previewGo)].querySelector('button').click();
    });
  });
  video.addEventListener('ended', () => { replay.textContent = '장면 다시 재생'; });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) { play(); playScene02(); }
    else { video.pause(); scene02Video.pause(); }
  }, { threshold: .25 }).observe(media);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { video.pause(); scene02Video.pause(); }
    else { play(); playScene02(); }
  });
  window.addEventListener('scroll', schedule, { passive: true });
  // Preserve a clicked step through accordion layout and browser scroll anchoring.
  // Resume scroll-driven changes as soon as the user intentionally scrolls again.
  const resumeScrollSteps = () => { manualPreviewStep = false; schedule(); };
  window.addEventListener('wheel', resumeScrollSteps, { passive: true });
  window.addEventListener('touchmove', resumeScrollSteps, { passive: true });
  document.addEventListener('keydown', event => {
    if (!event.target.closest('button') && ['PageDown','PageUp','ArrowDown','ArrowUp','Home','End',' '].includes(event.key)) resumeScrollSteps();
  });
  document.addEventListener('pointerdown', event => {
    if (!event.target.closest('.preview-media, .preview-steps')) manualPreviewStep = false;
  });
  window.addEventListener('resize', schedule, { passive: true });
  desktop.addEventListener('change', configure);
  reduced.addEventListener('change', configure);
  document.querySelector('.footer-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' }));
  // Count once on entry; percentages remain readable when animation is disabled.
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      counterObserver.unobserve(entry.target);
      const target = Number(entry.target.dataset.count);
      if (reduced.matches) return;
      const start = performance.now();
      const tick = now => {
        const p = Math.min(1, (now - start) / 1200);
        entry.target.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(1) + '%';
        if (p < 1 && !reduced.matches) requestAnimationFrame(tick);
        else entry.target.textContent = target.toFixed(1) + '%';
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: .5 });
  document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));
  if (!reduced.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-revealed'); observer.unobserve(entry.target); } });
    }, { threshold: .12 });
    document.querySelectorAll('.statistics article,.process-steps article,.prep-main,.prep-detail,.departure-screen,.review-tablet,.review-mobile>.design-art').forEach((el,i) => {
      el.dataset.reveal = '';
      el.style.setProperty('--reveal-delay', (i % 3) * 90 + 'ms');
      observer.observe(el);
    });
  }
  setStep(0);
  configure();
})();
