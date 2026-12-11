
(() => {
  const button = document.querySelector('.qv-play');
  const video = document.querySelector('.qv-video');
  const toolbar = document.querySelector('.qv-video-tools');
  const toggle = toolbar.querySelector('.qv-video-toggle');
  const progress = toolbar.querySelector('.qv-video-progress');
  const expand = toolbar.querySelector('.qv-video-fullscreen');
  const mobile = matchMedia('(max-width:820px)');
  const overviewScroll = document.querySelector('.qv-overview-scroll');
  const syncControls = () => {
    video.controls = !mobile.matches;
    if (overviewScroll) overviewScroll.tabIndex = mobile.matches ? 0 : -1;
    toolbar.hidden = video.hidden || !mobile.matches;
    expand.hidden = !(typeof video.webkitEnterFullscreen === 'function' ||
      (document.fullscreenEnabled && typeof video.requestFullscreen === 'function'));
  };
  const reset = () => {
    const restoreFocus = toolbar.contains(document.activeElement);
    video.pause();
    video.hidden = true;
    button.hidden = false;
    syncControls();
    if (restoreFocus) button.focus({preventScroll:true});
  };
  syncControls();
  mobile.addEventListener('change', syncControls);
  button.addEventListener('click', () => {
    button.hidden = true;
    video.hidden = false;
    video.muted = true;
    syncControls();
    if (mobile.matches) toggle.focus({preventScroll:true});
    video.play().catch(() => { if (!video.controls) reset(); });
  });
  const syncPosition = () => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;
    progress.disabled = false;
    progress.max = video.duration;
    progress.value = video.currentTime;
  };
  video.addEventListener('loadedmetadata', syncPosition);
  video.addEventListener('timeupdate', syncPosition);
  progress.addEventListener('input', () => { video.currentTime = progress.valueAsNumber; });
  video.addEventListener('play', () => { toggle.textContent = 'Pause'; });
  video.addEventListener('pause', () => { toggle.textContent = 'Play'; });
  toggle.addEventListener('click', () => {
    if (video.paused) video.play().catch(reset);
    else video.pause();
  });
  expand.addEventListener('click', () => {
    if (typeof video.webkitEnterFullscreen === 'function') {
      try { video.webkitEnterFullscreen(); } catch {}
    } else if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
  });
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && !video.hidden) reset();
  });
  video.addEventListener('webkitendfullscreen', reset);
  video.addEventListener('ended', () => {
    if (document.fullscreenElement === video) document.exitFullscreen().catch(reset);
    else reset();
  });
  for (const track of document.querySelectorAll('.qv-states,.qv-overview-scroll')) {
    track.addEventListener('keydown', (event) => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key) || track.scrollWidth <= track.clientWidth) return;
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const left = track.getBoundingClientRect().left;
      const end = track.scrollWidth - track.clientWidth;
      const stops = [...track.children].map(slide => {
        const margin = parseFloat(getComputedStyle(slide).scrollMarginLeft) || 0;
        return Math.max(0, Math.min(end, track.scrollLeft + slide.getBoundingClientRect().left - left - margin));
      });
      const target = direction > 0
        ? stops.find(offset => offset > track.scrollLeft + 1)
        : stops.reverse().find(offset => offset < track.scrollLeft - 1);
      if (target !== undefined) track.scrollTo({
        left: target,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      });
    });
  }
})();
