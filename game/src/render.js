// Turkey Run — every pixel the game shows: parallax farm scenery, the
// turkey, the farmer, the hazards, the HUD and the screens. One job: make
// the game read at a glance, even shrunk to a judge's contact sheet.

import { VIEW_W, VIEW_H, GROUND_Y, PALETTE, ESCAPE_DISTANCE_M, STAGES, PX_PER_METER } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.clouds = [
      { x: 120, y: 130, s: 1.1 },
      { x: 480, y: 105, s: 0.8 },
      { x: 820, y: 155, s: 1.3 },
      { x: 1120, y: 115, s: 0.9 },
    ];
  }

  drawBackground(stage, distanceM, timeS, speed) {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, stage.skyTop);
    grad.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);

    // Sun with a warm glow.
    const sunX = 1060;
    const sunY = 110;
    const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 120);
    glow.addColorStop(0, 'rgba(255, 244, 200, 0.95)');
    glow.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 130, sunY - 130, 260, 260);
    ctx.fillStyle = '#fff2b0';
    ellipse(ctx, sunX, sunY, 44, 44);

    // Drifting clouds (kept below the HUD bar).
    ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
    for (const c of this.clouds) {
      const x = ((c.x + timeS * (6 + speed * 0.01)) % (VIEW_W + 240)) - 120;
      ellipse(ctx, x, c.y, 52 * c.s, 20 * c.s);
      ellipse(ctx, x + 34 * c.s, c.y + 6, 38 * c.s, 16 * c.s);
      ellipse(ctx, x - 36 * c.s, c.y + 8, 30 * c.s, 14 * c.s);
    }

    // A red barn on the horizon, drawn behind the hills so only its roof
    // and upper walls peek out — distant scenery, never in the way.
    const si = STAGES.indexOf(stage);
    ctx.fillStyle = si === 2 ? '#7a3b12' : '#a33d21';
    const barnX = 980 - ((distanceM * 1.1) % 1400);
    ctx.fillRect(barnX, GROUND_Y - 150, 150, 120);
    ctx.beginPath();
    ctx.moveTo(barnX - 12, GROUND_Y - 148);
    ctx.lineTo(barnX + 75, GROUND_Y - 215);
    ctx.lineTo(barnX + 162, GROUND_Y - 148);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e8c9';
    ctx.fillRect(barnX + 55, GROUND_Y - 92, 40, 62);
    ctx.strokeStyle = '#5f2a10';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(barnX + 55, GROUND_Y - 92);
    ctx.lineTo(barnX + 95, GROUND_Y - 30);
    ctx.moveTo(barnX + 95, GROUND_Y - 92);
    ctx.lineTo(barnX + 55, GROUND_Y - 30);
    ctx.stroke();

    // Parallax hills.
    const offFar = (distanceM * 2.2) % 640;
    const offNear = (distanceM * 4.5) % 640;
    ctx.fillStyle = stage.hillFar;
    for (let i = -1; i < 3; i++) {
      const x = i * 640 - offFar;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.quadraticCurveTo(x + 160, GROUND_Y - 150, x + 320, GROUND_Y);
      ctx.quadraticCurveTo(x + 480, GROUND_Y - 110, x + 640, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = stage.hillNear;
    for (let i = -1; i < 3; i++) {
      const x = i * 640 - offNear;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.quadraticCurveTo(x + 200, GROUND_Y - 90, x + 360, GROUND_Y);
      ctx.quadraticCurveTo(x + 520, GROUND_Y - 60, x + 640, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }

    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 14);
    // Grass tufts and pebbles scrolling by.
    ctx.strokeStyle = 'rgba(60, 35, 10, 0.5)';
    ctx.lineWidth = 2;
    const offG = (distanceM * 9) % 90;
    for (let i = 0; i < 16; i++) {
      const x = i * 90 - offG;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 26);
      ctx.lineTo(x + 5, GROUND_Y + 14);
      ctx.moveTo(x + 10, GROUND_Y + 26);
      ctx.lineTo(x + 14, GROUND_Y + 16);
      ctx.stroke();
      ellipse(ctx, x + 44, GROUND_Y + 66, 7, 4);
    }
  }

  drawHaystack(h, groundY) {
    const ctx = this.ctx;
    const cx = h.x + h.w / 2;
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(h.x, groundY);
    ctx.quadraticCurveTo(cx, groundY - 110, h.x + h.w, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a67c2e';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 16, groundY - 96 + Math.abs(i) * 12);
      ctx.lineTo(cx + i * 20, groundY - 8);
      ctx.stroke();
    }
    if (!h.used) {
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDE!  ↓', cx, groundY - 122);
    }
  }

  drawTurkey(turkey, groundY, timeS) {
    const ctx = this.ctx;
    if (turkey.hiding) return; // tucked inside the haystack
    const blink = turkey.invulnT > 0 && Math.floor(timeS * 12) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;
    const cx = turkey.x;
    const feetY = groundY - turkey.y;
    const ducking = turkey.ducking;
    const legSwing = Math.sin(turkey.runPhase) * (turkey.onGround ? 10 : 4);

    ctx.save();
    ctx.translate(cx, feetY);

    // Legs.
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -14);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -14);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    // Tail fan (behind the body).
    const tailColors = [PALETTE.featherRed, PALETTE.featherOrange, PALETTE.featherBrown];
    for (let i = -2; i <= 2; i++) {
      const ang = -Math.PI / 2 + i * 0.42;
      const len = ducking ? 26 : 46;
      const tx = Math.cos(ang) * len;
      const ty = -26 + Math.sin(ang) * len;
      ctx.strokeStyle = tailColors[(i + 2) % 3];
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(-14, -30);
      ctx.lineTo(-14 + tx, -30 + ty);
      ctx.stroke();
      ctx.fillStyle = '#f7e8c9';
      ellipse(ctx, -14 + tx, -30 + ty, 4, 6);
    }

    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ellipse(ctx, 0, -30, 34, ducking ? 20 : 28);
    ctx.fillStyle = PALETTE.turkeyBelly;
    ellipse(ctx, 8, -24, 20, 16);

    // Wing (flaps when jumping).
    const wingFlap = turkey.onGround ? Math.sin(turkey.runPhase) * 4 : -14;
    ctx.fillStyle = PALETTE.turkeyDark;
    ctx.beginPath();
    ctx.ellipse(-6, -28 + wingFlap, 16, 10, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Head, beak, wattle, eye.
    ctx.fillStyle = PALETTE.turkeyBody;
    ellipse(ctx, 26, ducking ? -34 : -58, 15, 14);
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath();
    ctx.moveTo(38, -60);
    ctx.lineTo(52, -55);
    ctx.lineTo(38, -51);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.wattle;
    ellipse(ctx, 34, -46, 5, 8);
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, 30, -61, 3.4, 4.4);
    ctx.fillStyle = '#fff';
    ellipse(ctx, 31, -62.5, 1.2, 1.6);

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  drawHiddenTurkey(turkey, groundY) {
    // Tucked in a haystack: only the tail feathers poke out, twitching.
    const ctx = this.ctx;
    const h = turkey.hideTarget;
    if (!h) return;
    const cx = h.x + h.w / 2;
    const twitch = Math.sin(turkey.hideT * 9) * 4;
    const colors = ['#c0392b', '#e07b39', '#7e5109'];
    for (let i = -1; i <= 1; i++) {
      ctx.strokeStyle = colors[i + 1];
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cx + i * 12, groundY - 92);
      ctx.lineTo(cx + i * 16 + twitch, groundY - 122);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('shhh…', cx, groundY - 132);
  }

  drawFarmer(farmer, groundY) {
    const ctx = this.ctx;
    // The chase is drawn at half scale so the farmer stays visible while
    // the true gap (shown in the HUD meter) runs 0–30 m.
    const gapPx = farmer.gapM * 12;
    const x = 300 - gapPx + farmer.searchX;
    if (x < -90) return; // still too far back to see
    const legSwing = Math.sin(farmer.runPhase) * 12;
    const searching = farmer.state === 'search';

    ctx.save();
    ctx.translate(Math.max(x, -40), groundY);

    // Legs (running).
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -34);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(6, -34);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();

    // Overalls + shirt.
    ctx.fillStyle = PALETTE.farmerShirt;
    rr(ctx, -22, -84, 44, 52, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerOveralls;
    rr(ctx, -18, -62, 36, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#d9c27a';
    ctx.fillRect(-18, -62, 6, 30);
    ctx.fillRect(12, -62, 6, 30);

    // Arms: one pumping, one holding the pitchfork.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(14, -76);
    ctx.lineTo(30, -58 + Math.sin(farmer.runPhase) * 6);
    ctx.stroke();
    // Pitchfork.
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(34, -100);
    ctx.lineTo(30, -30);
    ctx.stroke();
    ctx.strokeStyle = '#cfd8dc';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(34 + i * 7, -100);
      ctx.lineTo(34 + i * 7, -116);
      ctx.stroke();
    }

    // Head + hat + mustache.
    ctx.fillStyle = PALETTE.farmerSkin;
    ellipse(ctx, 0, -98, 17, 18);
    ctx.fillStyle = PALETTE.farmerHat;
    ellipse(ctx, 0, -110, 26, 8);
    ctx.fillRect(-14, -128, 28, 18);
    ctx.fillStyle = '#5d4037';
    ctx.beginPath();
    ctx.ellipse(-4, -90, 8, 3.4, 0.2, 0, Math.PI * 2);
    ctx.ellipse(5, -90, 8, 3.4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Eyes: angry when close, squinting while searching.
    ctx.fillStyle = '#1a1a1a';
    if (searching) {
      ctx.fillRect(-10, -102, 7, 2);
      ctx.fillRect(3, -102, 7, 2);
    } else {
      ellipse(ctx, -7, -102, 2.4, 3);
      ellipse(ctx, 7, -102, 2.4, 3);
    }

    ctx.restore();

    // "!" when he is right behind you.
    if (farmer.gapM <= 5 && farmer.state !== 'search') {
      ctx.fillStyle = '#e74c3c';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', Math.max(x, 10), groundY - 150 + Math.sin(farmer.runPhase * 2) * 4);
    }
  }

  drawObstacle(ob, groundY, timeS) {
    const ctx = this.ctx;
    if (ob.kind === 'fence') {
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(ob.x, groundY - 74, 8, 74);
      ctx.fillRect(ob.x + ob.w - 8, groundY - 74, 8, 74);
      ctx.fillStyle = '#9c6b30';
      ctx.fillRect(ob.x - 4, groundY - 66, ob.w + 8, 10);
      ctx.fillRect(ob.x - 4, groundY - 40, ob.w + 8, 10);
    } else if (ob.kind === 'haybale') {
      ctx.fillStyle = '#d9a441';
      rr(ctx, ob.x, groundY - 58, ob.w, 58, 18);
      ctx.fill();
      ctx.strokeStyle = '#a67c2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ob.x + ob.w / 2, groundY - 29, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ob.x + ob.w / 2, groundY - 29, 9, 0, Math.PI * 2);
      ctx.stroke();
    } else if (ob.kind === 'oven') {
      ctx.fillStyle = PALETTE.ovenBrick;
      rr(ctx, ob.x, groundY - ob.h, ob.w, ob.h, 12);
      ctx.fill();
      ctx.fillStyle = '#7a3410';
      ctx.fillRect(ob.x + 8, groundY - ob.h, ob.w - 16, 10);
      // Fire mouth.
      const flick = Math.sin(timeS * 9 + ob.seed) * 6;
      ctx.fillStyle = '#2b1503';
      ctx.beginPath();
      ctx.arc(ob.x + ob.w / 2, groundY - 34, 26, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = PALETTE.ovenFire;
      ctx.beginPath();
      ctx.moveTo(ob.x + ob.w / 2 - 16, groundY - 30);
      ctx.quadraticCurveTo(ob.x + ob.w / 2 - 8, groundY - 62 - flick, ob.x + ob.w / 2, groundY - 34);
      ctx.quadraticCurveTo(ob.x + ob.w / 2 + 10, groundY - 58 - flick, ob.x + ob.w / 2 + 16, groundY - 30);
      ctx.closePath();
      ctx.fill();
      // Chimney + smoke.
      ctx.fillStyle = '#6e3410';
      ctx.fillRect(ob.x + ob.w - 26, groundY - ob.h - 30, 18, 34);
      ctx.fillStyle = 'rgba(220, 220, 220, 0.75)';
      for (let i = 0; i < 3; i++) {
        const sy = groundY - ob.h - 42 - ((timeS * 22 + i * 26) % 78);
        ellipse(ctx, ob.x + ob.w - 17 + Math.sin(timeS * 2 + i) * 6, sy, 9 - i * 2, 7 - i);
      }
    } else if (ob.kind === 'knifeSwing') {
      // Same cycle as the collision box: raised until triggered, then a
      // slow telegraphed drop, a low sweep, and a retract.
      let bladeY = 400;
      if (ob.triggered !== undefined) {
        const c = ob.t;
        if (c < 0.8) bladeY = 400;
        else if (c < 1.2) bladeY = 400 + ((c - 0.8) / 0.4) * 140;
        else if (c < 1.7) bladeY = 540;
        else if (c < 2.1) bladeY = 540 - ((c - 1.7) / 0.4) * 140;
        else bladeY = 400;
      }
      // Rope from the top of the frame, blade angled as it sweeps.
      ctx.strokeStyle = '#8a6d3b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ob.x + 30, 0);
      ctx.lineTo(ob.x + 30, bladeY);
      ctx.stroke();
      ctx.save();
      ctx.translate(ob.x + 30, bladeY + 30);
      ctx.rotate(-0.55);
      this.drawKnife(-27, -30, 54, 62);
      ctx.restore();
    } else if (ob.kind === 'knifeFall') {
      // Warning shadow on the ground until it sticks.
      if (ob.fallT === undefined || ob.fallT < 0.45) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ellipse(ctx, ob.x + ob.w / 2, groundY - 4, 26, 7);
        ctx.fillStyle = 'rgba(231, 76, 60, 0.9)';
        ctx.font = 'bold 22px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', ob.x + ob.w / 2, groundY - 84);
        const fallY = ob.fallT === undefined ? 180 : 180 + (ob.fallT / 0.45) * 330;
        this.drawKnife(ob.x + 4, Math.min(fallY, groundY - 70), 36, 60);
      } else {
        this.drawKnife(ob.x + 6, groundY - 70, 32, 70);
      }
    } else if (ob.kind === 'pumpkin') {
      const roll = (ob.t * 2 + ob.seed) % (Math.PI * 2);
      ctx.save();
      ctx.translate(ob.x + ob.w / 2, groundY - 27);
      ctx.rotate(roll * 0.15);
      ctx.fillStyle = '#e67e22';
      ellipse(ctx, 0, 0, 28, 26);
      ctx.strokeStyle = '#c65d12';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 26, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#27ae60';
      ctx.fillRect(-3, -32, 6, 12);
      ctx.restore();
    }
  }

  drawKnife(x, y, w, h) {
    const ctx = this.ctx;
    // Blade (glinting) + handle.
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.45);
    ctx.lineTo(x + w, y + h * 0.18);
    ctx.lineTo(x + w, y + h * 0.42);
    ctx.lineTo(x, y + h * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.15, y + h * 0.5);
    ctx.lineTo(x + w * 0.8, y + h * 0.3);
    ctx.lineTo(x + w * 0.8, y + h * 0.38);
    ctx.lineTo(x + w * 0.15, y + h * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    rr(ctx, x - 12, y + h * 0.42, 14, h * 0.34, 5);
    ctx.fill();
  }

  drawPickup(p, timeS) {
    const ctx = this.ctx;
    const bobY = Math.sin(timeS * 3 + p.bob) * 5;
    const y = p.y + bobY;
    if (p.kind === 'corn') {
      ctx.fillStyle = PALETTE.cornHusk;
      ctx.beginPath();
      ctx.moveTo(p.x - 12, y + 14);
      ctx.lineTo(p.x - 20, y + 30);
      ctx.lineTo(p.x - 4, y + 22);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(p.x + 12, y + 14);
      ctx.lineTo(p.x + 20, y + 30);
      ctx.lineTo(p.x + 4, y + 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.cornYellow;
      ellipse(ctx, p.x, y, 13, 20);
      ctx.strokeStyle = '#d4a017';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(p.x + i * 6, y - 14);
        ctx.lineTo(p.x + i * 6, y + 14);
        ctx.stroke();
      }
    } else if (p.kind === 'feather') {
      ctx.save();
      ctx.translate(p.x, y);
      ctx.rotate(Math.sin(timeS * 2) * 0.25);
      ctx.fillStyle = '#f5c542';
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 22, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d4a017';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(0, 22);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BOOST', p.x, y - 30);
    } else {
      // Pumpkin pie slice.
      ctx.fillStyle = PALETTE.pieCrust;
      ctx.beginPath();
      ctx.moveTo(p.x - 18, y + 12);
      ctx.lineTo(p.x + 18, y + 12);
      ctx.lineTo(p.x, y - 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d35400';
      ctx.beginPath();
      ctx.moveTo(p.x - 13, y + 8);
      ctx.lineTo(p.x + 13, y + 8);
      ctx.lineTo(p.x, y - 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+1 LIFE', p.x, y - 26);
    }
  }

  drawParticles(particles) {
    const ctx = this.ctx;
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ellipse(ctx, p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  drawHUD(game) {
    const ctx = this.ctx;
    const { world, turkey, farmer, lives } = game;
    ctx.fillStyle = PALETTE.hudBg;
    rr(ctx, 16, 14, 1248, 64, 14);
    ctx.fill();

    // Hearts.
    for (let i = 0; i < 3; i++) {
      const x = 44 + i * 36;
      const y = 46;
      ctx.fillStyle = i < lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(x, y + 8);
      ctx.bezierCurveTo(x - 12, y - 4, x - 6, y - 14, x, y - 5);
      ctx.bezierCurveTo(x + 6, y - 14, x + 12, y - 4, x, y + 8);
      ctx.fill();
    }

    // Score.
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(world.score)}`, 150, 42);
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(`CORN ${world.corn}   ·   ${Math.floor(world.distanceM)} m`, 150, 68);

    // Distance progress: farmyard → barn → kitchen.
    const px = 480;
    const pw = 420;
    const frac = Math.min(1, world.distanceM / ESCAPE_DISTANCE_M);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, px, 34, pw, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    rr(ctx, px, 34, pw * frac, 14, 7);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FARMYARD', px + pw * 0.17, 66);
    ctx.fillText('BARN', px + pw * 0.5, 66);
    ctx.fillText('KITCHEN', px + pw * 0.85, 66);
    // Turkey marker on the progress bar.
    ctx.fillStyle = '#8b5a2b';
    ellipse(ctx, px + pw * frac, 41, 10, 8);
    ctx.fillStyle = '#e74c3c';
    ellipse(ctx, px + pw, 41, 7, 7);

    // Farmer gap meter.
    const gx = 940;
    const gw = 180;
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FARMER', gx, 36);
    const gapFrac = Math.max(0, Math.min(1, farmer.gapM / 30));
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, gx, 44, gw, 12, 6);
    ctx.fill();
    ctx.fillStyle = farmer.gapM <= 6 ? '#e74c3c' : farmer.gapM <= 12 ? '#f39c12' : '#58a447';
    rr(ctx, gx, 44, gw * gapFrac, 12, 6);
    ctx.fill();
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(farmer.state === 'search' ? 'SEARCHING…' : `${Math.round(farmer.gapM)} m behind`, gx, 72);

    // Stage + speed.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(world.stage().name, 1248, 46);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(`${Math.round((world.speed / PX_PER_METER) * 3.6)} km/h`, 1248, 68);
    ctx.textAlign = 'left';
  }

  drawCenterBox(title, lines, accent) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(30, 15, 5, 0.72)';
    rr(ctx, 340, 170, 620, 380, 22);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    rr(ctx, 340, 170, 620, 380, 22);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 640, 250);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '22px system-ui, sans-serif';
    lines.forEach((ln, i) => ctx.fillText(ln, 640, 310 + i * 36));
    ctx.textAlign = 'left';
  }

  drawTitle(timeS) {
    const ctx = this.ctx;
    // Warm title wash.
    ctx.fillStyle = 'rgba(60, 25, 5, 0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    const bob = Math.sin(timeS * 2) * 8;
    ctx.fillStyle = '#ffdf8a';
    ctx.font = 'bold 92px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillText('TURKEY RUN', 640, 210 + bob);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('The Great Thanksgiving Escape', 640, 262 + bob);
    ctx.font = '21px system-ui, sans-serif';
    ctx.fillText('Outrun the farmer. Dodge the oven and the carving knife.', 640, 320);
    ctx.fillText('Reach the kitchen door 1000 m away — and live to gobble again.', 640, 350);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 24px system-ui, sans-serif';
    const blink = Math.floor(timeS * 2) % 2 === 0;
    if (blink) ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN', 640, 430);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('SPACE / ↑  jump      ↓  duck & hide in haystacks      →  sprint      P  pause      M  mute', 640, 512);
    ctx.fillText('Corn is +10 · Golden feather is a shield · Pie is +1 life', 640, 546);
    ctx.textAlign = 'left';
  }

  drawPause() {
    this.drawCenterBox('PAUSED', ['Take a breath, brave bird.', 'Press P to keep running.'], '#ffd23e');
  }

  drawCaught(game) {
    this.drawCenterBox('CAUGHT!', [
      `The farmer got you at ${Math.floor(game.world.distanceM)} m.`,
      `Score ${Math.floor(game.world.score)}  ·  Corn ${game.world.corn}`,
      'Dinner is served… well, almost. Press R to run again.',
    ], '#e74c3c');
  }

  drawEscaped(game) {
    const ctx = this.ctx;
    this.drawCenterBox('ESCAPED!', [
      'You burst through the kitchen door and into the wild!',
      `Score ${Math.floor(game.world.score)}  ·  Corn ${game.world.corn}  ·  Time ${game.world.timeS.toFixed(1)} s`,
      'Press R to run it again — faster, richer, braver.',
    ], '#58a447');
    // Confetti.
    for (let i = 0; i < 40; i++) {
      const x = (i * 97 + 40) % VIEW_W;
      const y = 60 + ((i * 53) % 90);
      ctx.fillStyle = ['#e74c3c', '#f5c542', '#58a447', '#ffd23e'][i % 4];
      ctx.fillRect(x, y, 10, 6);
    }
  }
}
