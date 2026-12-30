const trackUrl = new URL('./tea-house-gentle-loop.wav', import.meta.url).href;
const trackVolume = 0.28;
const fadeInMs = 950;

export function createBackgroundMusic() {
  let track;
  let receivedGesture = false;
  let fadeFrame;

  return function syncBackgroundMusic(active, gesture = false) {
    receivedGesture ||= gesture;
    if (!active || !receivedGesture) {
      cancelAnimationFrame(fadeFrame);
      if (track && !track.paused) track.pause();
      return;
    }
    if (!track) {
      track = new Audio(trackUrl);
      track.loop = true;
    }
    // A browser may require a new gesture after a tab interruption.
    if (track.paused) {
      cancelAnimationFrame(fadeFrame);
      track.volume = 0;
      const startedAt = performance.now();
      const fadeIn = now => {
        if (track.paused) return;
        const progress = Math.max(0, Math.min(1, (now - startedAt) / fadeInMs));
        track.volume = trackVolume * progress;
        if (progress < 1) fadeFrame = requestAnimationFrame(fadeIn);
      };
      void track.play().catch(() => {});
      fadeFrame = requestAnimationFrame(fadeIn);
    }
  };
}
