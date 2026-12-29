// Load only the video for the current viewport; reduced motion stays poster-only.
export function startHeroSequence(root) {
  const video = root.querySelector('[data-hero-video]');
  const source = video.querySelector('source');
  const button = root.querySelector('[data-hero-pause]');
  const progress = root.querySelector('[data-hero-progress]');
  const step = root.querySelector('[data-hero-step]');
  const mobile = matchMedia('(max-width: 767px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ru = document.documentElement.lang === 'ru';
  let paused = false, epoch = 0, selected = '', stopped = false;
  const updateButton = () => {
    button.textContent = paused ? '▷' : 'Ⅱ';
    button.setAttribute('aria-label', paused ? (ru ? 'Воспроизвести видео' : 'Play video') : (ru ? 'Приостановить видео' : 'Pause video'));
    button.setAttribute('aria-pressed', String(paused));
  };
  const updateProgress = () => {
    const fraction = !selected || !Number.isFinite(video.duration) || video.duration <= 0
      ? 0 : Math.min(1, Math.max(0, video.currentTime / video.duration));
    step.classList.toggle('is-active', Boolean(selected));
    step.style.setProperty('--clip-progress', String(fraction));
    progress.setAttribute('aria-valuenow', String(Math.round(fraction * 100)));
    progress.setAttribute('aria-valuetext', selected ? `${Math.round(fraction * 100)}%` : (ru ? 'Постер' : 'Poster'));
  };
  const play = async () => {
    const currentEpoch = epoch;
    if (!selected || paused || document.hidden || stopped) return;
    try {
      await video.play();
      if (currentEpoch !== epoch || !selected || stopped) return;
      if (paused || document.hidden) { video.pause(); return; }
      video.classList.add('is-visible');
    } catch {
      if (currentEpoch !== epoch) return;
      paused = true;
      updateButton();
    }
  };
  const unload = () => {
    epoch++;
    selected = '';
    video.pause();
    video.classList.remove('is-visible');
    source.removeAttribute('src');
    video.preload = 'none';
    video.load();
    button.hidden = true;
    updateProgress();
  };
  const select = () => {
    if (stopped) return;
    if (reduced.matches) { unload(); return; }
    const next = mobile.matches ? video.dataset.mobileSrc : video.dataset.desktopSrc;
    if (next === selected) return;
    unload();
    selected = next;
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    // The controller starts playback after selection, preventing autoplay from
    // bypassing a manual pause or playing while the document is hidden.
    video.autoplay = !paused && !document.hidden;
    video.preload = 'auto';
    source.src = selected;
    video.load();
    button.hidden = false;
    updateButton();
    updateProgress();
    play();
  };
  const toggle = () => {
    paused = !paused;
    video.autoplay = !paused && !document.hidden;
    if (paused) video.pause();
    else play();
    updateButton();
  };
  const visibility = () => {
    video.autoplay = Boolean(selected) && !paused && !document.hidden;
    if (document.hidden) video.pause();
    else play();
  };
  const failed = () => {
    if (!selected) return;
    video.classList.remove('is-visible');
    paused = true;
    updateButton();
  };
  video.addEventListener('timeupdate', updateProgress);
  video.addEventListener('loadedmetadata', updateProgress);
  video.addEventListener('error', failed);
  button.addEventListener('click', toggle);
  document.addEventListener('visibilitychange', visibility);
  mobile.addEventListener('change', select);
  reduced.addEventListener('change', select);
  select();
  return {stop() {
    stopped = true;
    unload();
    mobile.removeEventListener('change', select);
    reduced.removeEventListener('change', select);
    document.removeEventListener('visibilitychange', visibility);
    button.removeEventListener('click', toggle);
    video.removeEventListener('timeupdate', updateProgress);
    video.removeEventListener('loadedmetadata', updateProgress);
    video.removeEventListener('error', failed);
  }};
}
