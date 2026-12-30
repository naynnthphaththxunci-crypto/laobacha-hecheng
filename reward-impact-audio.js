const clips = {
  coin: { url: new URL('./reward-impact-coin.wav', import.meta.url).href, volume: .29 },
  energy: { url: new URL('./reward-impact-energy.wav', import.meta.url).href, volume: .24 },
  gem: { url: new URL('./reward-impact-gem.wav', import.meta.url).href, volume: .23 },
  xp: { url: new URL('./reward-impact-xp.wav', import.meta.url).href, volume: .25 },
};
const impactRates = [.82, .90, .98, 1.07, 1.16, 1.26, 1.37];

export function createRewardImpacts() {
  const pools = new Map();

  function preload() {
    if (pools.size) return;
    for (const [kind, { url, volume }] of Object.entries(clips)) {
      const pool = Array.from({ length: 4 }, () => {
        const clip = new Audio();
        clip.preload = 'auto';
        clip.preservesPitch = false;
        clip.volume = volume;
        clip.src = url;
        return clip;
      });
      pools.set(kind, pool);
    }
  }

  function play(kind, index) {
    preload();
    const clip = pools.get(kind)?.find(item => item.paused || item.ended);
    if (!clip) return;
    clip.currentTime = 0;
    clip.playbackRate = impactRates[Math.min(index, impactRates.length - 1)];
    void clip.play().catch(() => {});
  }

  return { preload, play };
}
