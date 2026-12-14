// Genshin Impact 2D Pixel Wish Simulator - Pixel Canvas Banner & Meteor Animation

class BannerSceneRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    // Low virtual resolution for authentic 2D pixel art!
    this.vw = 192;
    this.vh = 108;
    this.canvas.width = this.vw;
    this.canvas.height = this.vh;
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.weaponArt = canvas.parentElement?.querySelector('.banner-weapon-art');

    this.scenes = new Map();
    this.setBanner(BANNERS[0]);
    this.tick = 0;
    this.stars = Array.from({ length: 42 }, () => ({
      x: Math.floor(Math.random() * this.vw),
      y: Math.floor(Math.random() * 64),
      phase: Math.random() * Math.PI * 2,
      speed: 0.03 + Math.random() * 0.05
    }));
    this.particles = Array.from({ length: 24 }, () => ({
      x: Math.random() * this.vw,
      y: Math.random() * this.vh,
      vx: -0.15 + Math.random() * 0.3,
      vy: -0.2 - Math.random() * 0.35,
      size: Math.random() < 0.7 ? 1 : 2,
      alpha: 0.4 + Math.random() * 0.6
    }));
  }

  setBanner(banner, selected = null) {
    if (this.weaponArt && this.banner !== banner) this.renderWeaponArt(banner);
    this.banner = banner;
    this.mainId = banner.featured5.includes(selected) ? selected : banner.featured5[0];
    const scale = suppliedPortraits.has(ITEMS[banner.featured5[0]]?.sprite) ? 3 : 1;
    if (this.canvas.width !== this.vw * scale) {
      this.canvas.width = this.vw * scale;
      this.canvas.height = this.vh * scale;
      this.ctx.setTransform(scale, 0, 0, scale, 0, 0);
      this.ctx.imageSmoothingEnabled = false;
    }
    const theme = banner.bgTheme;
    this.colors = this.getThemeColors(theme);
    if (!this.scenes.has(theme)) {
      const c = this.colors;
      const canvas = makePixelCanvas(this.vw, this.vh);
      drawPixelLandscape(canvas, {
        sky: [c.skyTop, this.lerpHex(c.skyTop, c.skyBot, 0.35), this.lerpHex(c.skyTop, c.skyBot, 0.75), c.skyBot],
        cloud: this.lerpHex(c.skyBot, c.glow, 0.32),
        light: '#f7dca7',
        far: c.hill1,
        near: c.hill2,
        water: this.lerpHex(c.hill2, c.skyBot, 0.4)
      });
      this.scenes.set(theme, canvas);
    }
    this.scenery = this.scenes.get(theme);
  }

  renderWeaponArt(banner) {
    this.weaponArt.classList.toggle('hidden', banner.type !== 'weapon');
    this.weaponArt.parentElement.classList.toggle('weapon-banner', banner.type === 'weapon');
    this.weaponArt.replaceChildren();
    if (banner.type !== 'weapon') return;

    for (const [featured, tier] of [[banner.featured5, 'primary'], [banner.featured4.slice(0, 3), 'secondary']]) {
      const row = document.createElement('div');
      row.className = `banner-weapon-row ${tier}`;
      for (const id of featured) {
        const item = ITEMS[id];
        if (!item) continue;
        const icon = document.createElement('img');
        icon.alt = '';
        icon.src = getSpriteDataUrl(item.sprite, 2, item);
        row.append(icon);
      }
      this.weaponArt.append(row);
    }
  }

  getThemeColors(theme) {
    const themes = {
      pyro:    { skyTop: '#1c0f1d', skyBot: '#471a26', hill1: '#2d121d', hill2: '#1a0a12', glow: '#ff6b4a' },
      hydro:   { skyTop: '#0b1830', skyBot: '#1b3f66', hill1: '#142a4d', hill2: '#0b1930', glow: '#4cc2ff' },
      electro: { skyTop: '#160d2b', skyBot: '#381e5c', hill1: '#241340', hill2: '#130924', glow: '#c47dff' },
      multiverse: { skyTop: '#16152c', skyBot: '#263b4b', hill1: '#252648', hill2: '#14182e', glow: '#b2f67a' },
      dendro:  { skyTop: '#0d1f18', skyBot: '#1d472b', hill1: '#14331f', hill2: '#0b1f13', glow: '#96e64a' },
      geo:     { skyTop: '#1f160d', skyBot: '#4a3217', hill1: '#2e200f', hill2: '#1a1208', glow: '#ffc64a' },
      anemo:   { skyTop: '#0d1b2e', skyBot: '#1b3d4f', hill1: '#122938', hill2: '#091721', glow: '#5cf2b8' }
    };
    return themes[theme] || themes.anemo;
  }

  render() {
    this.tick++;
    const ctx = this.ctx;
    const c = this.colors;

    ctx.drawImage(this.scenery, 0, 0);
    for (const star of this.stars) {
      if (Math.sin(this.tick * star.speed + star.phase) > 0.62) {
        pixelRect(ctx, '#f3dfbb', star.x, star.y, 1, 1);
      }
    }

    // Elemental floating pixel particles
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < 0) {
        p.y = this.vh - 4;
        p.x = Math.random() * this.vw;
      }
      if (p.x < 0) p.x = this.vw - 1;
      if (p.x >= this.vw) p.x = 0;

      ctx.fillStyle = c.glow;
      ctx.globalAlpha = p.alpha;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    if (this.banner.type === 'weapon') return;

    // Draw the featured characters into the pixel backdrop.
    const bob5 = Math.round(Math.sin(this.tick * 0.07) * 2);
    const bob4 = Math.round(Math.cos(this.tick * 0.08) * 1.5);

    if (this.banner.type === 'standard') {
      // Three iconic standard 5* characters
      ['diluc', 'keqing', 'mona'].forEach((id, i) => {
        const item = ITEMS[id];
        const spr = getSpriteCanvas(item.sprite, item);
        const yOff = i === 1 ? bob5 : bob4;
        ctx.drawImage(spr, 74 + i * 34, 46 + yOff, 25, 30);
      });
    } else {
      const multiverse = this.banner.pityGroup === 'multiverse';
      const heroX = multiverse ? 117 : 132;
      const mainId = this.mainId;
      const mainItem = ITEMS[mainId];
      if (mainItem) {
        // Pixel glow pedestal under hero
        ctx.fillStyle = c.glow;
        ctx.globalAlpha = 0.25;
        ctx.fillRect(heroX - 24, 84, 36, 4);
        ctx.globalAlpha = 1;
        const portrait = suppliedPortraits.get(mainItem.sprite);
        const spr = portrait?.naturalWidth ? portrait : getSpriteCanvas(mainItem.sprite, mainItem);
        if (portrait) {
          const height = 66;
          const width = height * spr.width / spr.height;
          ctx.drawImage(spr, heroX - width / 2, 14 + bob5, width, height);
        } else if (mainId === 'kakashi') {
          ctx.drawImage(spr, heroX - 22, 14 + bob5, 44, 66);
        } else {
          ctx.drawImage(spr, heroX - 26, 20 + bob5, 50, 60);
        }
      }
      const companions = multiverse
        ? this.banner.featured5.filter(id => id !== mainId).slice(0, 6) : this.banner.featured4.slice(0, 3);
      companions.forEach((id, i) => {
        const item = ITEMS[id];
        if (!item) return;
        const spr = getSpriteCanvas(item.sprite, item);
        const bob = i % 2 === 0 ? bob4 : -bob4;
        if (multiverse) {
          const width = 26 * spr.width / spr.height;
          ctx.drawImage(spr, [31, 53, 76, 151, 168, 185][i] - width / 2, 58 + bob, width, 26);
        } else {
          ctx.drawImage(spr, [51, 78, 161][i], 54 + bob, 25, 30);
        }
      });
    }
  }

  lerpHex(a, b, t) {
    const ah = parseInt(a.slice(1), 16);
    const bh = parseInt(b.slice(1), 16);
    const ar = (ah >> 16) & 0xff, ag = (ah >> 8) & 0xff, ab = ah & 0xff;
    const br = (bh >> 16) & 0xff, bg = (bh >> 8) & 0xff, bb = bh & 0xff;
    const rr = Math.round(ar + (br - ar) * t);
    const rg = Math.round(ag + (bg - ag) * t);
    const rb = Math.round(ab + (bb - ab) * t);
    return `rgb(${rr},${rg},${rb})`;
  }
}

class WishMeteorAnimation {
  constructor(canvas) {
    this.canvas = canvas;
    this.vw = 240;
    this.vh = 135;
    this.canvas.width = this.vw;
    this.canvas.height = this.vh;
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.rafId = null;
    this.onComplete = null;
  }

  play(maxRarity, isRadiance, count, onComplete) {
    this.stop();
    this.onComplete = onComplete;
    const startTime = performance.now();
    const duration = 2300; // 2.3s crisp pixel meteor arc

    const stars = Array.from({ length: 70 }, () => ({
      x: Math.floor(Math.random() * this.vw),
      y: Math.floor(Math.random() * this.vh),
      size: Math.random() < 0.85 ? 1 : 2,
      phase: Math.random() * 6.28
    }));

    // Trail colors by rarity
    const colors = isRadiance
      ? { core: '#ffffff', inner: '#ff9ce6', outer: '#ffd452', flash: '#ff85d0' }
      : maxRarity === 5
      ? { core: '#ffffff', inner: '#ffe570', outer: '#ff9d2e', flash: '#ffd740' }
      : maxRarity === 4
      ? { core: '#ffffff', inner: '#d49eff', outer: '#8442f5', flash: '#c47dff' }
      : { core: '#ffffff', inner: '#8ce0ff', outer: '#3282e8', flash: '#66c2ff' };

    const trail = [];
    const burstParticles = [];
    let burstSpawned = false;

    const frame = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const ctx = this.ctx;

      // Deep space pixel sky
      ctx.fillStyle = '#070914';
      ctx.fillRect(0, 0, this.vw, this.vh);

      // Twinkling stars
      for (const s of stars) {
        const b = Math.sin(elapsed * 0.008 + s.phase);
        ctx.fillStyle = b > 0.3 ? '#ffffff' : '#4a5a8a';
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }

      // Meteor flight phase (0.0 -> 0.72)
      if (t < 0.72) {
        const mt = t / 0.72;
        const ease = mt * mt * (3 - 2 * mt);
        const mx = Math.floor(-12 + ease * (this.vw * 0.75));
        const my = Math.floor(14 + Math.pow(ease, 1.3) * (this.vh * 0.56));

        trail.push({ x: mx, y: my, life: 1.0 });
        if (count === 10) {
          // Extra twin mini-meteors for 10-pull feel!
          trail.push({ x: mx - 14, y: my - 8, life: 0.75 });
          trail.push({ x: mx - 24, y: my + 5, life: 0.65 });
        }

        // Draw pixelated comet tail
        for (let i = trail.length - 1; i >= 0; i--) {
          const p = trail[i];
          p.life -= 0.045;
          if (p.life <= 0) {
            trail.splice(i, 1);
            continue;
          }
          const sz = Math.max(1, Math.floor(p.life * 6));
          ctx.fillStyle = p.life > 0.6 ? colors.inner : colors.outer;
          ctx.globalAlpha = p.life * 0.85;
          ctx.fillRect(p.x - Math.floor(sz / 2), p.y - Math.floor(sz / 2), sz, sz);
        }
        ctx.globalAlpha = 1;

        // Draw pixel star head
        ctx.fillStyle = colors.outer;
        ctx.fillRect(mx - 5, my - 5, 10, 10);
        ctx.fillStyle = colors.inner;
        ctx.fillRect(mx - 3, my - 3, 6, 6);
        ctx.fillStyle = colors.core;
        ctx.fillRect(mx - 1, my - 1, 3, 3);
        // Cross flare
        ctx.fillRect(mx - 8, my, 16, 1);
        ctx.fillRect(mx, my - 8, 1, 16);
      } else {
        // Impact & Pixel Nova Burst phase (0.72 -> 1.0)
        const bt = (t - 0.72) / 0.28;
        const cx = Math.floor(this.vw * 0.75 - 12);
        const cy = Math.floor(14 + this.vh * 0.56);

        if (!burstSpawned) {
          burstSpawned = true;
          for (let i = 0; i < 48; i++) {
            const ang = (Math.PI * 2 * i) / 48 + Math.random() * 0.2;
            const spd = 1.2 + Math.random() * 3.5;
            burstParticles.push({
              x: cx, y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              c: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? colors.inner : colors.outer,
              sz: Math.random() < 0.5 ? 2 : 3
            });
          }
        }

        for (const bp of burstParticles) {
          bp.x += bp.vx;
          bp.y += bp.vy;
          ctx.fillStyle = bp.c;
          ctx.fillRect(Math.floor(bp.x), Math.floor(bp.y), bp.sz, bp.sz);
        }

        // Expanding pixel flash
        ctx.fillStyle = colors.flash;
        ctx.globalAlpha = Math.min(1, bt * 1.4);
        ctx.fillRect(0, 0, this.vw, this.vh);
        ctx.globalAlpha = Math.max(0, (bt - 0.35) * 1.55);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, this.vw, this.vh);
        ctx.globalAlpha = 1;
      }

      if (t < 1) {
        this.rafId = requestAnimationFrame(frame);
      } else {
        this.rafId = null;
        if (this.onComplete) this.onComplete();
      }
    };

    this.rafId = requestAnimationFrame(frame);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
