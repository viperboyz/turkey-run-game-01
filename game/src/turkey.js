// Turkey Run — the turkey: running, jumping, ducking, hiding and
// stumbling. One job: the player's body and how it answers the controls.

import {
  GRAVITY, JUMP_VELOCITY, JUMP_HOLD_BOOST, JUMP_HOLD_TIME,
  DUCK_TIME, STUMBLE_TIME, INVULN_TIME, HIDE_TIME,
} from './config.js';

export class Turkey {
  constructor() {
    this.x = 300; // fixed screen position; the world scrolls past
    this.y = 0; // feet height above the ground (0 = on the ground)
    this.vy = 0;
    this.w = 74; // body width on screen
    this.h = 62; // body height standing
    this.duckH = 38;
    this.onGround = true;
    this.jumping = false;
    this.jumpHoldT = 0;
    this.ducking = false;
    this.duckT = 0;
    this.hiding = false;
    this.hideT = 0;
    this.hideTarget = null; // haystack the turkey is tucked into
    this.stumbleT = 0;
    this.invulnT = 0;
    this.runPhase = 0; // leg animation clock
    this.dead = false;
    this.escaped = false;
  }

  get height() {
    return this.ducking || this.hiding ? this.duckH : this.h;
  }

  get speedMult() {
    // A stumble never slows the world: the farmer closing in is the
    // penalty, and jump timing stays honest right after a hit.
    return 1;
  }

  tryJump(sounds) {
    if (this.hiding || this.dead) return false;
    if (!this.onGround) return false;
    this.vy = JUMP_VELOCITY;
    this.jumping = true;
    this.jumpHoldT = JUMP_HOLD_TIME;
    this.onGround = false;
    this.ducking = false;
    sounds.jump();
    return true;
  }

  tryDuck(sounds) {
    if (this.hiding || this.dead || !this.onGround) return false;
    if (!this.ducking) sounds.duck();
    this.ducking = true;
    this.duckT = DUCK_TIME;
    return true;
  }

  tryHide(haystack, sounds) {
    if (this.dead || this.hiding || !this.onGround) return false;
    this.hiding = true;
    this.hideT = HIDE_TIME;
    this.hideTarget = haystack;
    this.ducking = false;
    sounds.hide();
    return true;
  }

  stumble() {
    this.stumbleT = STUMBLE_TIME;
    this.invulnT = INVULN_TIME;
    this.hiding = false;
    this.hideTarget = null;
  }

  update(dt, input, sounds) {
    if (this.dead || this.escaped) return;
    if (this.hideT > 0) {
      this.hideT -= dt;
      if (this.hideT <= 0) {
        this.hiding = false;
        this.hideTarget = null;
      }
    }
    if (this.stumbleT > 0) this.stumbleT -= dt;
    if (this.invulnT > 0) this.invulnT -= dt;

    if (!this.hiding) {
      if (input.jumpPressed) this.tryJump(sounds);
      if (input.duckHeld) this.tryDuck(sounds);
    }

    if (this.duckT > 0) {
      this.duckT -= dt;
      if (this.duckT <= 0) this.ducking = false;
    }

    // Variable jump height: holding jump keeps rising a little longer.
    if (this.jumping && input.jumpHeld && this.jumpHoldT > 0 && this.vy < 0) {
      this.vy += JUMP_HOLD_BOOST * dt;
      this.jumpHoldT -= dt;
    } else {
      this.jumping = false;
    }

    if (!this.onGround || this.vy !== 0) {
      this.vy += GRAVITY * dt;
      this.y += -this.vy * dt; // y is height above ground; vy negative = up
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.onGround = true;
        this.jumping = false;
      }
    }

    this.runPhase += dt * (this.onGround && !this.hiding ? 11 : 2);
  }

  // Axis-aligned box of the turkey in screen space (feet at groundY - y).
  box(groundY) {
    const top = groundY - this.y - this.height;
    return { x: this.x - this.w / 2, y: top, w: this.w, h: this.height };
  }
}
