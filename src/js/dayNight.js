// === 10-MINUTE REAL-TIME DAY/NIGHT CYCLE & DYNAMIC AMBIENT LIGHTING ===
// 600,000 ms (10 real minutes) = 1 full in-game day:
//   00:00 - 00:30 (0.00 - 0.05): Dawn (Bình Minh)
//   00:30 - 05:00 (0.05 - 0.50): Day (Ban Ngày)
//   05:00 - 06:00 (0.50 - 0.60): Dusk (Hoàng Hôn)
//   06:00 - 09:30 (0.60 - 0.95): Night (Ban Đêm)
//   09:30 - 10:00 (0.95 - 1.00): Dawn (Bình Minh)

const DAY_CYCLE_MS = 10 * 60 * 1000; // 10 real minutes

class DayNightSystem {
  constructor() {
    // Start at bright early morning (00:45 into the 10-min cycle) so players start in clear daylight
    this.elapsedMs = 45 * 1000;
    this.lastTime = performance.now();
    this.lightCanvas = null;
    this.lightCtx = null;
  }

  update() {
    const now = performance.now();
    const dt = Math.min(250, Math.max(0, now - this.lastTime));
    this.lastTime = now;
    this.elapsedMs = (this.elapsedMs + dt) % DAY_CYCLE_MS;
  }

  get progress() {
    return this.elapsedMs / DAY_CYCLE_MS; // 0..1
  }

  getState() {
    // Always bright daylight per user request
    const totalSec = Math.floor(this.elapsedMs / 1000);
    const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const ss = String(totalSec % 60).padStart(2, '0');
    return {
      phase: 'day',
      nameVi: 'Ban Ngày',
      nameEn: 'Day',
      icon: '☀',
      timeStr: `${mm}:${ss}`,
      darkness: 0,
      tint: [0, 0, 0],
      shadowScale: 1.0,
      isNight: false,
      isDusk: false,
      isDawn: false,
      lampsLit: false
    };
  }

  // Always bright daylight: skip dark ambient overlay
  renderLighting() {
    return;
  }
}
