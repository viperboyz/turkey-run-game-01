// Turkey Run — the farmer: a chaser with moods. He runs behind the turkey
// and closes in whenever the turkey stumbles; when the turkey hides in a
// haystack he stops, looks around, searches — and then charges back in.
// One job: the gap between hunter and hunted.

import { START_GAP_M, GAP_GROW_PER_S, GAP_LOSS_ON_HIT_M } from './config.js';

export class Farmer {
  constructor() {
    this.gapM = START_GAP_M; // metres behind the turkey
    this.state = 'chase'; // chase | search | charge
    this.stateT = 0;
    this.runPhase = 0;
    this.searchX = 0; // where he is sniffing while searching
    this.angry = 0; // 0..1, how close he is to catching the turkey
    this.stompT = 0;
  }

  get caught() {
    return this.gapM <= 0;
  }

  onHit() {
    this.gapM = Math.max(0, this.gapM - GAP_LOSS_ON_HIT_M);
    if (this.state === 'search') {
      this.state = 'charge';
      this.stateT = 0.6;
    }
  }

  onHide() {
    if (this.state === 'chase') {
      this.state = 'search';
      this.stateT = 2.2;
      this.searchX = 0;
    }
  }

  onHideEnd(gapBonusM) {
    this.gapM += gapBonusM;
    this.state = 'charge';
    this.stateT = 0.8;
  }

  update(dt, turkeyHiding, speedMps, sounds) {
    this.runPhase += dt * (this.state === 'search' ? 3 : 10);
    this.stompT -= dt;

    if (this.state === 'search') {
      this.stateT -= dt;
      this.searchX = Math.sin(this.stateT * 4) * 26;
      if (this.stateT <= 0) {
        this.state = 'charge';
        this.stateT = 0.8;
      }
      return;
    }

    if (this.state === 'charge') {
      this.stateT -= dt;
      this.gapM = Math.max(0, this.gapM - speedMps * 1.2 * dt);
      if (this.stateT <= 0) this.state = 'chase';
      if (this.gapM <= 2.5 && this.stompT <= 0) {
        sounds.farmerClose();
        this.stompT = 0.9;
      }
      return;
    }

    // chase: clean running slowly opens the gap; stumbling already cut it.
    if (!turkeyHiding) {
      this.gapM = Math.min(40, this.gapM + GAP_GROW_PER_S * dt);
    }
    this.angry = Math.max(0, Math.min(1, 1 - this.gapM / 26));
    if (this.gapM <= 4 && this.stompT <= 0) {
      sounds.farmerClose();
      this.stompT = 1.1;
    }
  }
}
