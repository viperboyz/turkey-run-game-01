// Turkey Run — the game loop and state machine. One job: wire input,
// turkey, farmer, world and renderer together, and own the states:
// title → play → (paused) → caught | escaped.

import { VIEW_W, VIEW_H, GROUND_Y, START_LIVES, PX_PER_METER } from './config.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { stageShot } from './shots.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.input = new Input(canvas);
    this.sounds = new SoundBank();
    this.state = 'title'; // title | play | paused | caught | escaped
    this.shotMode = false;
    this.timeS = 0;
    this.lives = START_LIVES;
    this.resetRun();
  }

  resetRun(seed = 20261128) {
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World(seed);
    this.lives = START_LIVES;
    this.state = 'play';
  }

  startFromTitle() {
    this.sounds.unlock();
    this.sounds.gobble();
    this.resetRun();
  }

  update(dt) {
    const { input, turkey, farmer, world, sounds } = this;

    if (input.mutePressed) {
      const muted = sounds.toggleMute();
      void muted;
    }
    if (input.restartPressed && (this.state === 'caught' || this.state === 'escaped')) {
      this.startFromTitle();
      return;
    }
    if (input.pausePressed && this.state === 'play') {
      this.state = 'paused';
      return;
    }
    if (input.pausePressed && this.state === 'paused') {
      this.state = 'play';
      return;
    }

    if (this.state === 'title') {
      this.timeS += dt;
      if (input.jumpPressed || input.pointerPressed) this.startFromTitle();
      return;
    }
    if (this.state === 'paused') return;
    if (this.state === 'caught' || this.state === 'escaped') {
      this.timeS += dt;
      if (input.jumpPressed || input.pointerPressed) this.startFromTitle();
      return;
    }

    // play
    this.timeS += dt;
    turkey.update(dt, input, sounds);
    farmer.update(dt, turkey.hiding, world.speed / PX_PER_METER, sounds);
    const event = world.update(dt, input, turkey, farmer, sounds);

    if (event && event.event === 'hit') {
      this.lives -= 1;
      if (this.lives <= 0) {
        turkey.dead = true;
        this.state = 'caught';
        sounds.caught();
      }
    }
    if (farmer.caught && !turkey.hiding) {
      turkey.dead = true;
      this.state = 'caught';
      sounds.caught();
    }
    if (event && event.event === 'escaped') {
      this.state = 'escaped';
    }
  }

  render() {
    const { ctx } = this.renderer;
    const { world, turkey, farmer } = this;
    const stage = world.stage();
    this.renderer.drawBackground(stage, world.distanceM, this.timeS, world.speed);

    // Haystacks sit behind the turkey.
    for (const h of world.haystacks) this.renderer.drawHaystack(h, GROUND_Y);
    for (const ob of world.obstacles) this.renderer.drawObstacle(ob, GROUND_Y, this.timeS);
    for (const p of world.pickups) {
      if (!p.taken) this.renderer.drawPickup(p, this.timeS);
    }
    this.renderer.drawParticles(world.particles);

    // The farmer runs behind; the turkey in front.
    this.renderer.drawFarmer(farmer, GROUND_Y);
    if (turkey.hiding && turkey.hideTarget) {
      this.renderer.drawHiddenTurkey(turkey, GROUND_Y);
    } else {
      this.renderer.drawTurkey(turkey, GROUND_Y, this.timeS);
    }

    // The kitchen door at the end of the run.
    if (world.distanceM > 880 && this.state === 'play') {
      const doorX = 1240 - (1000 - world.distanceM) * PX_PER_METER;
      ctx.fillStyle = '#5f3a1c';
      ctx.fillRect(doorX, GROUND_Y - 190, 90, 190);
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EXIT →', doorX + 45, GROUND_Y - 200);
      ctx.textAlign = 'left';
    }

    if (this.state === 'play' || this.state === 'paused') this.renderer.drawHUD(this);
    if (this.state === 'title') this.renderer.drawTitle(this.timeS);
    if (this.state === 'paused') this.renderer.drawPause();
    if (this.state === 'caught') this.renderer.drawCaught(this);
    if (this.state === 'escaped') this.renderer.drawEscaped(this);
  }

  frame(dt) {
    if (!this.shotMode) this.update(dt);
    else this.timeS += dt; // frozen pose, living background
    this.render();
    this.input.endFrame();
  }
}

// Boot: the canvas is 1280x720, the game reads ?shot= for screenshots.
const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const game = new Game(canvas);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) stageShot(game, shot);

let last = performance.now();
function loop(now) {
  const dt = Math.min(1 / 30, Math.max(0, (now - last) / 1000));
  last = now;
  game.frame(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
