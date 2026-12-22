const trackUrl = new URL('./tea-house-loop.wav', import.meta.url).href;

export function createBackgroundMusic() {
  let track;
  let receivedGesture = false;

  return function syncBackgroundMusic(active, gesture = false) {
    receivedGesture ||= gesture;
    if (!active || !receivedGesture) {
      if (track && !track.paused) track.pause();
      return;
    }
    if (!track) {
      track = new Audio(trackUrl);
      track.loop = true;
      track.volume = 0.32;
    }
    // A browser may require a new gesture after a tab interruption.
    if (track.paused) void track.play().catch(() => {});
  };
}
