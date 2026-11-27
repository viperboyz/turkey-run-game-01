// Turkey Run: The Great Thanksgiving Escape — tuning and constants.
// One clear job: every number the game balances on lives here, so tuning
// never hides inside gameplay code.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600; // top of the ground strip

export const GRAVITY = 2600; // px / s^2
export const JUMP_VELOCITY = -1200; // px / s (hold to jump higher)
export const JUMP_HOLD_BOOST = -620; // extra upward velocity while held, first 0.18 s
export const JUMP_HOLD_TIME = 0.18;
export const DUCK_TIME = 0.55; // seconds of slide when ducking

export const BASE_SPEED = 340; // px / s at the start line
export const MAX_SPEED = 640; // px / s at full sprint in the kitchen
export const SPRINT_MULT = 1.22; // holding Right/D
export const SLOW_MULT = 0.62; // holding Left/A
export const SPEED_PER_METER = 0.16; // speed grows with distance
export const STUMBLE_SLOW = 0.45; // speed multiplier right after a hit
export const STUMBLE_TIME = 0.9;

export const PX_PER_METER = 24; // world scroll: 24 px of ground = 1 m of escape
export const ESCAPE_DISTANCE_M = 1000; // reach the kitchen door at 1000 m
export const START_GAP_M = 26; // the farmer starts 26 m behind the turkey
export const GAP_GROW_PER_S = 1.2; // clean running slowly opens the gap
export const GAP_LOSS_ON_HIT_M = 13; // a stumble lets the farmer close in
export const GAP_LOSS_PER_S_WHILE_HIDDEN = 0; // hiding freezes the chase
export const HIDE_TIME = 2.2; // seconds the farmer searches past a haystack
export const HIDE_GAP_BONUS_M = 9; // gap the turkey gains by hiding well

export const START_LIVES = 3;
export const INVULN_TIME = 1.25; // seconds of flashing safety after a hit
export const CORN_SCORE = 10;
export const FEATHER_SCORE = 25;
export const PIE_SCORE = 50;
export const ESCAPE_BONUS = 500;

// Stages of the run: the farmyard, the barn, then the kitchen. Each stage
// changes the palette, the scenery and how thick the trouble gets.
export const STAGES = [
  {
    name: 'FARMYARD',
    fromM: 0,
    toM: 300,
    skyTop: '#ffd9a0',
    skyBottom: '#ff9d5c',
    hillFar: '#e07840',
    hillNear: '#b85c2e',
    ground: '#8a5a2b',
    groundTop: '#c98a4b',
    spawnEveryS: [1.15, 0.85], // seconds between obstacles (min, max)
    knives: 0.2, // share of obstacles that are knives
  },
  {
    name: 'BARN',
    fromM: 300,
    toM: 650,
    skyTop: '#f0a35e',
    skyBottom: '#c65d21',
    hillFar: '#a34d22',
    hillNear: '#7d3a1a',
    ground: '#6e4520',
    groundTop: '#a06a35',
    spawnEveryS: [0.95, 0.7],
    knives: 0.35,
  },
  {
    name: 'KITCHEN',
    fromM: 650,
    toM: 1000,
    skyTop: '#ffc46b',
    skyBottom: '#e2701d',
    hillFar: '#a34d22',
    hillNear: '#6e3410',
    ground: '#4a2c12',
    groundTop: '#7d4a1e',
    spawnEveryS: [0.8, 0.55],
    knives: 0.5,
  },
];

export const PALETTE = {
  turkeyBody: '#8b5a2b',
  turkeyDark: '#6b421e',
  turkeyBelly: '#d9a05b',
  featherOrange: '#e07b39',
  featherRed: '#c0392b',
  featherBrown: '#7e5109',
  beak: '#f39c12',
  wattle: '#e74c3c',
  farmerShirt: '#c0392b',
  farmerOveralls: '#2e5fa3',
  farmerSkin: '#f1c27d',
  farmerHat: '#d9c27a',
  knifeBlade: '#dfe6e9',
  knifeHandle: '#4a2c14',
  ovenBrick: '#9c4a1f',
  ovenFire: '#ff9f1c',
  cornYellow: '#f7dc6f',
  cornHusk: '#58a447',
  pieCrust: '#e8b04b',
  hudBg: 'rgba(40, 20, 8, 0.55)',
  hudText: '#fff3d6',
};
