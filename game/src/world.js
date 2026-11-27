// Turkey Run — the world: procedural farmyard, barn and kitchen; the
// obstacles, the pickups, the collisions and the score. One job: what the
// turkey runs through, and what happens when it meets it.

import {
  GROUND_Y, PX_PER_METER, ESCAPE_DISTANCE_M, STAGES,
  BASE_SPEED, MAX_SPEED, SPEED_PER_METER, SPRINT_MULT, SLOW_MULT,
  CORN_SCORE, FEATHER_SCORE, PIE_SCORE, ESCAPE_BONUS,
  HIDE_GAP_BONUS_M,
} from './config.js';
import { makeRng, range, pick, chance } from './random.js';

// Obstacle kinds: what they are, how big, how to beat them.
const KINDS = {
  fence: { w: 46, h: 74, beat: 'jump', score: 5 },
  haybale: { w: 62, h: 58, beat: 'jump', score: 5 },
  oven: { w: 76, h: 100, beat: 'jump', score: 15 },
  knifeSwing: { w: 60, h: 150, beat: 'jump', score: 15 },
  knifeFall: { w: 44, h: 130, beat: 'jump', score: 15 },
  pumpkin: { w: 54, h: 54, beat: 'jump', score: 10 },
};

export class World {
  constructor(seed = 12345) {
    this.rng = makeRng(seed);
    this.distanceM = 0;
    this.score = 0;
    this.corn = 0;
    this.feathers = 0;
    this.pies = 0;
    this.obstacles = []; // {kind, x, passed, hit, ...}
    this.pickups = []; // {kind, x, y, taken, bob}
    this.haystacks = []; // {x, w, used}
    this.particles = []; // {x, y, vx, vy, life, color, size}
    this.spawnT = 0.8;
    this.speed = BASE_SPEED;
    this.escaped = false;
    this.timeS = 0;
    this.bestCombo = 0;
    this.combo = 0;
  }

  stage() {
    const d = this.distanceM;
    return STAGES.find((s) => d >= s.fromM && d < s.toM) || STAGES[STAGES.length - 1];
  }

  stageIndex() {
    return STAGES.indexOf(this.stage());
  }

  currentSpeed(input, turkey) {
    let s = BASE_SPEED + this.distanceM * SPEED_PER_METER;
    s = Math.min(MAX_SPEED, s);
    if (input.rightHeld) s *= SPRINT_MULT;
    if (input.leftHeld) s *= SLOW_MULT;
    s *= turkey.speedMult;
    return s;
  }

  spawnObstacle(stage) {
    const r = this.rng;
    const roll = r();
    let kind;
    if (roll < stage.knives * 0.6) kind = pick(r, ['knifeSwing', 'knifeFall']);
    else if (roll < stage.knives) kind = 'knifeFall';
    else kind = pick(r, ['fence', 'fence', 'haybale', 'oven', 'pumpkin']);
    const x = 1280 + 80;
    const ob = { kind, x, ...KINDS[kind], passed: false, hit: false, t: 0, seed: r() * 10 };
    this.obstacles.push(ob);
    // Sometimes a haystack to hide in, a little ahead of trouble.
    if (chance(r, 0.22)) {
      this.haystacks.push({ x: x + range(r, 180, 320), w: 110, used: false });
    }
    // Corn trails arc over low obstacles; a feather rides high sometimes.
    const n = 2 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      this.pickups.push({
        kind: 'corn',
        x: x + 40 + i * 46,
        y: GROUND_Y - 120 - Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 70,
        taken: false,
        bob: r() * 6,
      });
    }
    if (chance(r, 0.16)) {
      this.pickups.push({ kind: 'feather', x: x + 260, y: GROUND_Y - 260, taken: false, bob: 0 });
    }
    if (chance(r, 0.07)) {
      this.pickups.push({ kind: 'pie', x: x + 120, y: GROUND_Y - 110, taken: false, bob: 0 });
    }
  }

  burst(x, y, color, n = 14, speed = 260) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.3 + Math.random() * 0.7);
      this.particles.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 120,
        life: 0.5 + Math.random() * 0.4,
        maxLife: 0.9,
        color,
        size: 3 + Math.random() * 5,
      });
    }
  }

  update(dt, input, turkey, farmer, sounds) {
    if (turkey.dead || turkey.escaped || this.escaped) return;
    this.timeS += dt;
    this.speed = this.currentSpeed(input, turkey);
    const scroll = this.speed * dt;
    this.distanceM += (scroll / PX_PER_METER) * (input.rightHeld ? 1.15 : 1);
    this.score += (scroll / PX_PER_METER) * 0.5;

    // Spawn rhythm follows the stage, but never crowd the road: a new
    // obstacle waits until the last one has travelled 420 px, so the
    // player always gets one clean jump at a time.
    const stage = this.stage();
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      const last = this.obstacles[this.obstacles.length - 1];
      if (!last || last.x < 940) {
        this.spawnObstacle(stage);
        this.spawnT = range(this.rng, stage.spawnEveryS[0], stage.spawnEveryS[1]);
      }
    }

    // Move everything left with the world.
    for (const ob of this.obstacles) {
      ob.x -= scroll;
      ob.t += dt;
      // A falling knife starts its drop once it is close enough to read.
      if (ob.kind === 'knifeFall' && ob.fallT === undefined && ob.x < 760) ob.fallT = 0;
      if (ob.fallT !== undefined) ob.fallT += dt;
      // A swinging knife starts its sweep ~1.15 s before it reaches the
      // turkey, so the drop is always telegraphed by position, never random.
      if (ob.kind === 'knifeSwing' && ob.triggered === undefined && ob.x < this.speed * 1.15) {
        ob.triggered = true;
        ob.t = 0;
      }
    }
    for (const p of this.pickups) p.x -= scroll;
    for (const h of this.haystacks) h.x -= scroll;
    this.obstacles = this.obstacles.filter((o) => o.x > -220);
    this.pickups = this.pickups.filter((p) => p.x > -60);
    this.haystacks = this.haystacks.filter((h) => h.x + h.w > -40);

    // Hiding: press Down beside a fresh haystack to tuck in.
    if (input.duckHeld && turkey.onGround && !turkey.hiding) {
      const near = this.haystacks.find(
        (h) => !h.used && Math.abs(turkey.x - (h.x + h.w / 2)) < 90,
      );
      if (near) {
        near.used = true;
        if (turkey.tryHide(near, sounds)) farmer.onHide();
      }
    }
    // The hide just ended (turkey.update cleared it): the farmer was fooled.
    if (!turkey.hiding && this._wasHiding) {
      farmer.onHideEnd(HIDE_GAP_BONUS_M);
    }
    this._wasHiding = turkey.hiding;

    // Particles.
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 900 * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    // Collisions.
    const box = turkey.box(GROUND_Y);
    for (const ob of this.obstacles) {
      if (ob.hit || ob.passed) continue;
      const obBox = this.obstacleBox(ob);
      if (this.overlap(box, obBox)) {
        if (turkey.invulnT > 0) continue;
        ob.hit = true;
        this.combo = 0;
        turkey.stumble();
        farmer.onHit();
        sounds.hit();
        this.burst(box.x + box.w / 2, box.y + 10, '#e74c3c', 18, 300);
        return { event: 'hit' };
      }
      if (!ob.passed && ob.x + ob.w < box.x) {
        ob.passed = true;
        this.combo += 1;
        this.bestCombo = Math.max(this.bestCombo, this.combo);
        this.score += KINDS[ob.kind].score + Math.min(20, this.combo);
      }
    }
    for (const p of this.pickups) {
      if (p.taken) continue;
      const dx = p.x - (box.x + box.w / 2);
      const dy = p.y - (box.y + box.h / 2);
      if (dx * dx + dy * dy < 48 * 48) {
        p.taken = true;
        if (p.kind === 'corn') {
          this.corn += 1;
          this.score += CORN_SCORE;
          sounds.pickup();
          this.burst(p.x, p.y, '#f7dc6f', 8, 140);
        } else if (p.kind === 'feather') {
          this.feathers += 1;
          this.score += FEATHER_SCORE;
          turkey.invulnT = Math.max(turkey.invulnT, 2.5);
          sounds.feather();
          this.burst(p.x, p.y, '#f5c542', 14, 200);
        } else {
          this.pies += 1;
          this.score += PIE_SCORE;
          sounds.pickup();
          this.burst(p.x, p.y, '#e8b04b', 12, 180);
        }
      }
    }
    this.pickups = this.pickups.filter((p) => !p.taken);

    // Escape: the kitchen door at 1000 m.
    if (this.distanceM >= ESCAPE_DISTANCE_M) {
      this.escaped = true;
      this.score += ESCAPE_BONUS;
      turkey.escaped = true;
      sounds.escaped();
      this.burst(turkey.x, GROUND_Y - 120, '#f5c542', 40, 420);
      return { event: 'escaped' };
    }
    return null;
  }

  obstacleBox(ob) {
    const groundTop = GROUND_Y;
    if (ob.kind === 'knifeSwing') {
      // A blade on a rope that sweeps down on a rhythm, started by
      // proximity: up high it is safe to run under — and to jump under;
      // down low it must be jumped. The danger is only ever the low
      // sweep, never the raised blade, and the drop is telegraphed.
      if (ob.triggered === undefined) {
        return { x: ob.x + 8, y: 200, w: 44, h: 40 }; // still approaching
      }
      const c = ob.t;
      if (c < 0.8 || c >= 2.1) {
        return { x: ob.x + 8, y: 200, w: 44, h: 40 }; // raised: harmless
      }
      let bladeY;
      if (c < 1.2) bladeY = 400 + ((c - 0.8) / 0.4) * 140; // dropping
      else if (c < 1.7) bladeY = 540; // down: jump it
      else bladeY = 540 - ((c - 1.7) / 0.4) * 140; // retracting
      return { x: ob.x + 8, y: bladeY, w: 44, h: 60 };
    }
    if (ob.kind === 'knifeFall') {
      // The blade drops and sticks in the ground once it is close enough
      // to read: a shadow warns where it lands, then it is jumped like a
      // fence. It never hits while it is falling — that would be unfair.
      if (ob.fallT === undefined || ob.fallT < 0.45) {
        return { x: ob.x + 6, y: groundTop - 340, w: ob.w - 12, h: 40 };
      }
      return { x: ob.x + 6, y: groundTop - 70, w: ob.w - 12, h: 70 };
    }
    return { x: ob.x, y: groundTop - ob.h, w: ob.w, h: ob.h };
  }

  overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
}
