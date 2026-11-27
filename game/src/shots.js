// Turkey Run — deterministic staging for screenshots. `?shot=title|play|
// kitchen|end&seed=N` freezes the game in a posed, readable scene so the
// screenshots the entry hands in are real renders of the game's own code,
// taken at a moment the maker chose.

import { GROUND_Y } from './config.js';

function place(game, distanceM, obstacles, pickups, haystacks) {
  const { world, turkey, farmer } = game;
  world.distanceM = distanceM;
  world.obstacles = obstacles;
  world.pickups = pickups;
  world.haystacks = haystacks;
  world.score = Math.floor(distanceM * 1.7) + 120;
  world.corn = 6;
  world.timeS = distanceM / 38;
  turkey.y = 0;
  turkey.ducking = false;
  turkey.hiding = false;
  turkey.invulnT = 0;
  turkey.stumbleT = 0;
  turkey.runPhase = 1.2;
  farmer.state = 'chase';
  farmer.runPhase = 0.6;
}

export function stageShot(game, shot) {
  const { world, turkey, farmer } = game;
  game.shotMode = true;

  if (shot === 'title') {
    game.state = 'title';
    place(game, 0, [], [], [{ x: 640, w: 110, used: false }]);
    farmer.gapM = 20; // close enough to see him, far enough to be safe
    turkey.x = 300;
    return;
  }

  if (shot === 'play') {
    game.state = 'play';
    place(
      game,
      120,
      [
        { kind: 'fence', x: 470, w: 46, h: 74, passed: false, hit: false, t: 0, seed: 1 },
        { kind: 'oven', x: 940, w: 76, h: 100, passed: false, hit: false, t: 0, seed: 2 },
      ],
      [
        { kind: 'corn', x: 560, y: GROUND_Y - 150, taken: false, bob: 0 },
        { kind: 'corn', x: 606, y: GROUND_Y - 170, taken: false, bob: 1 },
        { kind: 'corn', x: 652, y: GROUND_Y - 150, taken: false, bob: 2 },
        { kind: 'feather', x: 760, y: GROUND_Y - 260, taken: false, bob: 0 },
      ],
      [{ x: 860, w: 110, used: false }],
    );
    farmer.gapM = 14;
    turkey.y = 70; // caught mid-jump over the fence
    turkey.vy = -320;
    turkey.onGround = false;
    return;
  }

  if (shot === 'kitchen') {
    game.state = 'play';
    place(
      game,
      780,
      [
        { kind: 'oven', x: 660, w: 76, h: 100, passed: false, hit: false, t: 0.4, seed: 3 },
        { kind: 'knifeSwing', x: 880, w: 60, h: 150, passed: false, hit: false, t: 1.4, triggered: true, seed: 4 },
        { kind: 'pumpkin', x: 1120, w: 54, h: 54, passed: false, hit: false, t: 0, seed: 5 },
      ],
      [
        { kind: 'corn', x: 760, y: GROUND_Y - 130, taken: false, bob: 0 },
        { kind: 'corn', x: 806, y: GROUND_Y - 130, taken: false, bob: 1 },
        { kind: 'pie', x: 1000, y: GROUND_Y - 110, taken: false, bob: 0 },
      ],
      [],
    );
    farmer.gapM = 7;
    turkey.ducking = true;
    turkey.duckT = 0.5;
    return;
  }

  // end: the escaped screen, confetti and all.
  game.state = 'escaped';
  place(game, 1000, [], [], []);
  world.score = 1840;
  world.corn = 23;
  world.timeS = 96.4;
  farmer.gapM = 30;
}
