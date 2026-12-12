// Genshin Impact 2D Pixel Wish Simulator - 8-Bit Chiptune Web Audio Engine

class PixelAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playTone(freq, duration, type = 'square', gainVal = 0.08, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.playTone(660, 0.06, 'square', 0.05, 0);
    this.playTone(880, 0.05, 'square', 0.04, 0.03);
  }

  wishLaunch(maxRarity, isRadiance = false) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    // Rising pixel sweep
    const base = maxRarity === 5 ? 392 : maxRarity === 4 ? 330 : 262;
    const notes = isRadiance
      ? [392, 493.88, 587.33, 783.99, 987.77, 1174.66]
      : maxRarity === 5
      ? [392, 493.88, 587.33, 783.99, 987.77]
      : maxRarity === 4
      ? [329.63, 440, 523.25, 659.25]
      : [261.63, 329.63, 392];

    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.09, idx * 0.11);
      this.playTone(n * 2, 0.12, 'square', 0.03, idx * 0.11 + 0.03);
    });
  }

  reveal(rarity, isRadiance = false) {
    if (rarity === 5) {
      const seq = isRadiance ? [587.33, 739.99, 880, 1174.66, 1479.98] : [523.25, 659.25, 783.99, 1046.5];
      seq.forEach((f, i) => {
        this.playTone(f, 0.35, 'square', 0.07, i * 0.08);
        this.playTone(f * 0.5, 0.4, 'triangle', 0.08, i * 0.08);
      });
    } else if (rarity === 4) {
      [440, 554.37, 659.25].forEach((f, i) => {
        this.playTone(f, 0.2, 'square', 0.06, i * 0.07);
      });
    } else {
      this.playTone(440, 0.12, 'triangle', 0.05, 0);
    }
  }

  chest() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 0.18, 'square', 0.06, i * 0.06);
    });
  }
}

const pixelAudio = new PixelAudio();
