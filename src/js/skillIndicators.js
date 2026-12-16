// Universal Attack Range Ring & 360° Skill Aiming Indicators for all characters.

function getSkillAimSpec(world, ch, slot) {
  if (!ch) return null;
  const elCol = (typeof ELEMENTS !== 'undefined' && ELEMENTS[ch.element]?.color) || '#8ef5ff';
  const atkRange = world.getCharacterAttackRange(ch);

  if (slot === 'attack') {
    const ranged = atkRange >= 90 || ch.id === 'frieren' || ch.id === 'kaguya';
    return {
      type: ranged ? 'range_arrow' : 'range',
      range: atkRange,
      color: ch.id === 'frieren' ? '#7de8ff' : ch.id === 'kaguya' ? '#d896ff' : ch.id === 'asuna' ? '#9cf6ff' : elCol
    };
  }

  const id = ch.id;
  const p = world.player;

  if (slot === 'charged') {
    if (id === 'frieren') return { type: 'self_aoe', range: 54, color: '#8ef5ff' };
    if (id === 'kaguya') return { type: 'line', range: 165, width: 20, color: '#e2e8f0' };
    if (id === 'aatrox') return { type: 'line', range: 145, width: 20, color: '#ff3b5c' };
    if (id === 'kirito') return { type: 'line', range: 135, width: 22, color: '#fb923c' };
    if (id === 'asuna') return { type: 'line', range: 86, width: 18, color: '#9cf6ff' };
    if (id === 'eren') {
      const titan = !!world.eren?.showTitan;
      return { type: 'line', range: titan ? 59 : 42, width: titan ? 42 : 30, color: '#bdefff' };
    }
    if (id === 'gojo') return { type: 'line', range: 54, width: 22, color: '#ff3b5c' };
    if (id === 'naruto') {
      const sage = !!world.naruto?.showSage;
      return { type: 'line', range: sage ? 132 : 72, width: sage ? 26 : 18, color: sage ? '#ffaa38' : '#7ae8ff' };
    }
    if (id === 'sasuke') {
      const sus = !!world.sasuke?.showSusanoo;
      return { type: 'line', range: sus ? 116 : 74, width: sus ? 28 : 18, color: '#9d7bff' };
    }
    if (id === 'kakashi') {
      const sus = !!world.kakashi?.showSusanoo;
      return { type: 'line', range: sus ? 112 : 72, width: sus ? 26 : 18, color: '#7ce2ff' };
    }
    if (id === 'sukuna') return { type: 'line', range: 96, width: 24, color: '#ff4252' };
    if (id === 'broly') {
      const sup = !!world.broly?.showSuper;
      return { type: 'line', range: sup ? 70 : 48, width: sup ? 30 : 22, color: '#6bff72' };
    }
    if (id === 'emilia') return { type: 'target_aoe', range: 24, radius: 26, color: '#a8ecff' };
    if (id === 'hutao') return { type: 'line', range: 64, width: 18, color: '#ff6e42' };
    if (id === 'furina') return { type: 'self_aoe', range: 42, color: p.furinaPneuma ? '#66c2ff' : '#ffebb0' };
    if (id === 'nahida') return { type: 'target_aoe', range: 96, radius: 34, color: '#96e64a' };
    if (id === 'aether' || id === 'lumine') return { type: 'cone', range: atkRange + 11, spread: 0.58, color: '#6ef2c4' };
    return { type: 'line', range: Math.max(46, atkRange + 12), width: 20, color: elCol };
  }

  if (slot === 'skillE') {
    if (id === 'frieren') return { type: 'cone', range: 155, spread: 0.24, color: '#c482ff' };
    if (id === 'kaguya') return { type: 'cone', range: 150, spread: 0.42, color: '#e9d5ff' };
    if (id === 'aatrox') return { type: 'line', range: 64, width: 26, color: '#ff4252' };
    if (id === 'kirito') return { type: 'line', range: 72, width: 26, color: '#38bdf8' };
    if (id === 'asuna') return { type: 'cone', range: 72, spread: 0.44, color: '#7ceeff' };
    if (id === 'eren') {
      const titan = !!world.eren?.showTitan;
      return { type: 'target_aoe', range: titan ? 56 : 38, radius: titan ? 26 : 17, color: '#a8e8ff' };
    }
    if (id === 'gojo') {
      const st = p.gojoEStage || 0;
      const sixEyes = world.getEquippedWeapon?.(ch)?.id === 'six_eyes';
      const wScale = sixEyes ? 1 : 0.7;
      return {
        type: 'line',
        range: st === 2 ? 205 : 175,
        width: Math.round((st === 2 ? 34 : 22) * wScale),
        color: st === 0 ? '#ff4252' : st === 1 ? '#4da6ff' : '#c05cff'
      };
    }
    if (id === 'naruto') {
      const sage = !!world.naruto?.showSage;
      return sage
        ? { type: 'line', range: 112, width: 24, color: '#ffaa38' }
        : { type: 'self_aoe', range: 110, color: '#ffbd50' };
    }
    if (id === 'sasuke') {
      const sus = !!world.sasuke?.showSusanoo;
      return { type: 'line', range: sus ? 152 : 130, width: 22, color: sus ? '#b278ff' : '#ff6b35' };
    }
    if (id === 'kakashi') {
      const sus = !!world.kakashi?.showSusanoo;
      return sus
        ? { type: 'twin_line', range: 154, width: 20, spreadAngle: 0.17, laneOffset: 7, color: '#7ce2ff' }
        : { type: 'line', range: 115, width: 22, color: '#7ce2ff' };
    }
    if (id === 'sukuna') return { type: 'line', range: 155, width: 24, color: '#ff6e2b' };
    if (id === 'broly') return { type: 'line', range: 148, width: 28, color: '#6bff72' };
    if (id === 'emilia') return { type: 'self_aoe', range: 44, color: '#9ee8ff' };
    if (id === 'aether' || id === 'lumine') return { type: 'cone', range: 76, spread: 0.56, color: '#6ef2c4' };
    if (id === 'nahida') return { type: 'self_aoe', range: 118, color: '#96e64a' };
    if (id === 'raiden') return { type: 'self_aoe', range: 66, color: '#b878ff' };
    if (id === 'hutao') return { type: 'self_aoe', range: 52, color: '#ff6640' };
    if (id === 'furina') return { type: 'self_aoe', range: 68, color: p.furinaPneuma ? '#ffe599' : '#5ec8ff' };
    return { type: 'self_aoe', range: 62, color: elCol };
  }

  if (slot === 'burstQ') {
    if (id === 'frieren') return { type: 'target_aoe', range: 78, radius: 66, color: '#ff963b' };
    if (id === 'kaguya') return { type: 'target_aoe', range: 86, radius: 74, color: '#ff6b9d' };
    if (id === 'aatrox') return { type: 'self_aoe', range: 96, color: '#ff1e3c' };
    if (id === 'kirito') return { type: 'target_aoe', range: 34, radius: 82, color: '#38bdf8' };
    if (id === 'asuna') return { type: 'target_aoe', range: 42, radius: 54, color: '#ffe27a' };
    if (id === 'eren') return { type: 'self_aoe', range: 82, color: '#ffe07a' };
    if (id === 'gojo') return { type: 'self_aoe', range: 115, color: '#8a7dff' };
    if (id === 'sukuna') return { type: 'self_aoe', range: 118, color: '#ff3b4a' };
    if (id === 'naruto') return { type: 'self_aoe', range: 72, color: '#ffbd50' };
    if (id === 'sasuke') return { type: 'self_aoe', range: 76, color: '#9d7bff' };
    if (id === 'kakashi') return { type: 'self_aoe', range: 76, color: '#7ce2ff' };
    if (id === 'broly') return { type: 'self_aoe', range: 86, color: '#6bff72' };
    if (id === 'aether' || id === 'lumine') return { type: 'line', range: 140, width: 38, color: '#6ef2c4' };
    if (id === 'raiden') return { type: 'cone', range: 88, spread: 0.65, color: '#b878ff' };
    if (id === 'hutao') return { type: 'self_aoe', range: 74, color: '#ff5c38' };
    if (id === 'nahida') return { type: 'self_aoe', range: 112, color: '#96e64a' };
    if (id === 'emilia') return { type: 'self_aoe', range: 65, color: '#a8ecff' };
    return { type: 'self_aoe', range: 80, color: elCol };
  }

  return null;
}

function drawSkillAimIndicators(ctx, world) {
  const p = world.player;
  const ch = world.getActiveChar();
  if (!ch) return;

  // Priority: active held/hovered skill preview > brief post-cast skill flash > normal attack range ring
  let activeSlot = world.skillAimHold?.slot || world.skillHoverSlot || null;
  let alpha = 1;
  if (!activeSlot && world.skillFlash && world.skillFlash.timer > 0) {
    activeSlot = world.skillFlash.slot;
    alpha = Math.min(1, world.skillFlash.timer / 14);
  }

  // 1. Normal attack range circle (shown whenever attacking or hovering attack button)
  const showAttackRing = activeSlot === 'attack' || (world.attackRangeTimer || 0) > 0;
  if (showAttackRing && activeSlot !== 'charged' && activeSlot !== 'skillE' && activeSlot !== 'burstQ') {
    const spec = getSkillAimSpec(world, ch, 'attack');
    if (spec) {
      const ringAlpha = activeSlot === 'attack' ? 0.92 : Math.min(0.75, (world.attackRangeTimer / 18) * 0.75);
      drawAttackRangeRing(ctx, p.x, p.y, spec, world.getAimAxis(), world.tick, ringAlpha);
    }
  }

  // 2. Skill range circle + directional aim bar / cone / target AoE
  if (activeSlot && activeSlot !== 'attack') {
    const spec = getSkillAimSpec(world, ch, activeSlot);
    if (!spec) return;
    const axis = world.getAimAxis();
    const angle = Math.atan2(axis.y, axis.x);
    drawSkillIndicatorShape(ctx, p.x, p.y, spec, angle, world.tick, alpha, !!world.skillAimHold);
  }
}

function drawAttackRangeRing(ctx, x, y, spec, axis, tick, alpha) {
  const r = spec.range;
  const col = spec.color || '#8ef5ff';
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;

  // Soft translucent range fill
  const grad = ctx.createRadialGradient(0, 0, Math.max(4, r * 0.65), 0, 0, r);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(1, 'rgba(142, 245, 255, 0.14)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Crisp outer range circle
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 4]);
  ctx.lineDashOffset = -tick * 0.25;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Subtle solid inner border
  ctx.globalAlpha = alpha * 0.35;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, r - 1.5, 0, Math.PI * 2);
  ctx.stroke();

  // Small directional aim tick on the ring edge
  const angle = Math.atan2(axis.y, axis.x);
  ctx.globalAlpha = alpha * 0.9;
  ctx.rotate(angle);
  if (spec.type === 'range_arrow') {
    // Subtle slim directional guide line for ranged normal attacks
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(r - 4, 0);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(r + 4, 0);
  ctx.lineTo(r - 3, -3.5);
  ctx.lineTo(r - 3, 3.5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawSkillIndicatorShape(ctx, x, y, spec, angle, tick, alpha, isHeld) {
  const col = spec.color || '#8ef5ff';
  const pulse = 0.85 + 0.15 * Math.sin(tick * 0.18);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;

  // Draw outer skill range circle for directional / long-range target_aoe skills
  // (skip duplicate ring for self_aoe, and skip tiny inner ring when target_aoe radius >= range)
  const showOuterRing = spec.type !== 'self_aoe' && !(spec.type === 'target_aoe' && (spec.radius || 44) >= spec.range);
  if (showOuterRing) {
    ctx.save();
    ctx.globalAlpha = alpha * (isHeld ? 0.55 : 0.4);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = -tick * 0.35;
    ctx.beginPath();
    ctx.arc(0, 0, spec.range, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  if (spec.type === 'line') {
    const len = spec.range;
    const tipBase = Math.max(8, len - 10);
    const hw = (spec.width || 20) * 0.5;
    ctx.save();
    ctx.rotate(angle);
    // Gradient directional bar fill
    const grad = ctx.createLinearGradient(0, 0, len, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0.06)');
    grad.addColorStop(0.7, 'rgba(142, 245, 255, 0.24)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.36)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(6, -hw);
    ctx.lineTo(tipBase, -hw);
    ctx.lineTo(len, 0);
    ctx.lineTo(tipBase, hw);
    ctx.lineTo(6, hw);
    ctx.closePath();
    ctx.fill();

    // Glowing side rails + arrowhead outline
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Center dashed trajectory line
    ctx.globalAlpha = alpha * 0.75;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.setLineDash([5, 4]);
    ctx.lineDashOffset = -tick * 0.9;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(len - 6, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    // Animated forward chevrons inside the direction bar
    const chevOffset = (tick * 1.4) % 22;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    for (let cx = 14 + chevOffset; cx < len - 14; cx += 22) {
      ctx.globalAlpha = alpha * 0.65 * pulse;
      ctx.beginPath();
      ctx.moveTo(cx - 4, -hw * 0.45);
      ctx.lineTo(cx + 2, 0);
      ctx.lineTo(cx - 4, hw * 0.45);
      ctx.stroke();
    }
    ctx.restore();
  } else if (spec.type === 'twin_line') {
    const len = spec.range;
    const tipBase = Math.max(8, len - 10);
    const hw = (spec.width || 20) * 0.5;
    const sp = spec.spreadAngle || 0.17;
    const lane = spec.laneOffset || 7;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(angle);
      ctx.translate(0, side * lane);
      ctx.rotate(side * sp);
      const grad = ctx.createLinearGradient(0, 0, len, 0);
      grad.addColorStop(0, 'rgba(255,255,255,0.06)');
      grad.addColorStop(0.7, 'rgba(124, 226, 255, 0.24)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.36)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(6, -hw);
      ctx.lineTo(tipBase, -hw);
      ctx.lineTo(len, 0);
      ctx.lineTo(tipBase, hw);
      ctx.lineTo(6, hw);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = col;
      ctx.lineWidth = 1.7;
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.8;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.1;
      ctx.setLineDash([5, 4]);
      ctx.lineDashOffset = -tick * 0.9;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(len - 6, 0);
      ctx.stroke();
      ctx.setLineDash([]);

      const chevOffset = (tick * 1.4) % 24;
      ctx.lineWidth = 1.4;
      for (let cx = 14 + chevOffset; cx < len - 14; cx += 24) {
        ctx.globalAlpha = alpha * 0.65 * pulse;
        ctx.beginPath();
        ctx.moveTo(cx - 4, -hw * 0.45);
        ctx.lineTo(cx + 2, 0);
        ctx.lineTo(cx - 4, hw * 0.45);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (spec.type === 'cone') {
    const len = spec.range;
    const spread = spec.spread || 0.48;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(142, 245, 255, 0.2)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, len, -spread, spread);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // Center aim line + animated forward chevrons + crisp arrowhead
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.lineDashOffset = -tick * 0.85;
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(len - 4, 0);
    ctx.stroke();
    ctx.setLineDash([]);
    const chevOff = (tick * 1.3) % 20;
    for (let cx = 16 + chevOff; cx < len - 12; cx += 20) {
      ctx.globalAlpha = alpha * 0.72 * pulse;
      ctx.beginPath();
      ctx.moveTo(cx - 4, -5);
      ctx.lineTo(cx + 2, 0);
      ctx.lineTo(cx - 4, 5);
      ctx.stroke();
    }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(len + 5, 0);
    ctx.lineTo(len - 5, -4.5);
    ctx.lineTo(len - 5, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (spec.type === 'target_aoe') {
    const tx = Math.cos(angle) * spec.range;
    const ty = Math.sin(angle) * spec.range;
    const tr = spec.radius || 44;
    // Connecting directional line from player to AoE target
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.lineDashOffset = -tick * 0.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);

    // Target AoE impact circle
    ctx.save();
    ctx.translate(tx, ty);
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, tr);
    grad.addColorStop(0, 'rgba(255,255,255,0.22)');
    grad.addColorStop(1, 'rgba(255,180,90,0.08)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, tr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Rotating crosshair ticks
    ctx.rotate(tick * 0.04);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (tr - 5), Math.sin(a) * (tr - 5));
      ctx.lineTo(Math.cos(a) * (tr + 3), Math.sin(a) * (tr + 3));
      ctx.stroke();
    }
    ctx.restore();
  } else if (spec.type === 'self_aoe') {
    const r = spec.range;
    const grad = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r);
    grad.addColorStop(0, 'rgba(255,255,255,0.05)');
    grad.addColorStop(1, 'rgba(142,245,255,0.18)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.rotate(tick * 0.03);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r - 5), Math.sin(a) * (r - 5));
      ctx.lineTo(Math.cos(a) * (r + 3), Math.sin(a) * (r + 3));
      ctx.stroke();
    }
  }

  ctx.restore();
}
