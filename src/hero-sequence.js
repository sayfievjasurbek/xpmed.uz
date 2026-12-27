// Two video buffers crossfade over a permanent poster. Only desktop visitors
// with motion enabled receive sources; only the current and next shot load.
export function startHeroSequence(root) {
  const videos = [...root.querySelectorAll('[data-hero-video]')];
  const button = root.querySelector('[data-hero-pause]');
  const clips = JSON.parse(root.querySelector('[data-hero-clips]').textContent);
  const motion = matchMedia('(min-width: 769px) and (prefers-reduced-motion: no-preference)');
  const fadeMs = 1200;
  const progress = root.querySelector('[data-hero-progress]');
  const steps = [...root.querySelectorAll('[data-hero-step]')];
  let active = 0, shot = 0, transitioning = false, paused = false, epoch = 0, timer;
  const labels = document.documentElement.lang === 'ru'
    ? ['Приостановить видео', 'Воспроизвести видео'] : ['Pause video', 'Play video'];
  const updateProgress = () => {
    if (!progress) return;
    const video = videos[active];
    const duration = Math.max(.1, (video.duration || clips[shot].duration) - fadeMs / 1000);
    const fraction = motion.matches ? Math.min(1, Math.max(0, video.currentTime / duration)) : 0;
    steps.forEach((step, index) => {
      step.classList.toggle('is-active', motion.matches && index === shot);
      step.classList.toggle('is-complete', motion.matches && index < shot);
      step.style.setProperty('--clip-progress', index === shot ? String(fraction) : '0');
    });
    progress.setAttribute('aria-valuenow', String(Math.round(fraction * 100)));
    progress.setAttribute('aria-valuetext', motion.matches ? (shot + 1) + '/' + clips.length + ' · ' + Math.round(fraction * 100) + '%' : (document.documentElement.lang === 'ru' ? 'Постер' : 'Poster'));
  };
  const updateButton = () => {
    button.textContent = paused ? '▷' : 'Ⅱ';
    button.setAttribute('aria-label', labels[Number(paused)]);
    button.setAttribute('aria-pressed', String(paused));
  };
  const loadShot = (buffer, index) => {
    const video = videos[buffer], source = video.querySelector('source');
    video.autoplay = false; // Only the controller starts the prepared buffer.
    source.src = clips[index].src;
    video.muted = true;
    video.preload = 'auto';
    video.load();
  };
  const stop = () => {
    epoch++;
    clearTimeout(timer);
    transitioning = false;
    button.hidden = true;
    steps.forEach(step => { step.classList.remove('is-active', 'is-complete'); step.style.setProperty('--clip-progress','0'); });
    for (const video of videos) {
      video.pause();
      video.classList.remove('is-visible');
      video.querySelector('source').removeAttribute('src');
      video.preload = 'none';
      video.load();
    }
  };
  const advance = async () => {
    if (transitioning || paused || !motion.matches || document.hidden) return;
    transitioning = true;
    const currentEpoch = epoch, old = active, next = 1 - active;
    try {
      videos[next].currentTime = 0;
      await videos[next].play();
      if (epoch !== currentEpoch || !motion.matches) return;
      // The old frame stays opaque underneath the incoming shot, avoiding a
      // dark dip in the middle of the dissolve.
      videos[old].style.zIndex = '-3';
      videos[next].style.zIndex = '-2';
      void videos[next].offsetWidth;
      videos[next].classList.add('is-visible');
      active = next;
      shot = (shot + 1) % clips.length;
      updateProgress();
      timer = setTimeout(() => {
        videos[old].pause();
        videos[old].classList.remove('is-visible');
        loadShot(old, (shot + 1) % clips.length);
        transitioning = false;
      }, fadeMs);
      if (paused || document.hidden) videos[next].pause();
    } catch {
      transitioning = false;
      // A failed next clip leaves the current frame visible. The next ended
      // or timeupdate event may retry once media becomes available.
    }
  };
  const start = async () => {
    stop();
    if (!motion.matches) { updateProgress(); return; }
    active = 0; shot = 0; paused = false;
    const currentEpoch = epoch;
    loadShot(0, 0);
    loadShot(1, 1 % clips.length);
    videos[0].style.zIndex = '-2'; videos[1].style.zIndex = '-3';
    try {
      await videos[0].play();
      if (epoch !== currentEpoch || !motion.matches) return;
      videos[0].classList.add('is-visible');
      button.hidden = false;
      updateButton();
      updateProgress();
    } catch { button.hidden = false; paused = true; updateButton(); }
  };
  videos.forEach((video, buffer) => {
    video.addEventListener('timeupdate', () => {
      if (buffer === active) updateProgress();
      if (buffer === active && video.duration - video.currentTime <= fadeMs / 1000) advance();
    });
    video.addEventListener('ended', () => { if (buffer === active) advance(); });
  });
  button.addEventListener('click', () => {
    paused = !paused;
    if (paused) videos.forEach(video => video.pause());
    else videos[active].play().catch(() => { paused = true; updateButton(); });
    updateButton();
  });
  document.addEventListener('visibilitychange', () => {
    if (!motion.matches) return;
    if (document.hidden) videos.forEach(video => video.pause());
    else if (!paused) videos[active].play().catch(() => {});
  });
  motion.addEventListener('change', start);
  start();
  return {stop};
}
