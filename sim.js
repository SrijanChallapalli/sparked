// Game rules only: no drawing in here. Change the numbers in TUNE to rebalance the game.
export const TUNE = {
  cruise: 44, topSpeed: 92, minSpeed: 14,
  rivalGain: 0.04, rivalGainPerRound: 0.08, rivalPanic: 8,   // panic: he speeds up when you are close
  startGap: 95, loseGap: 250, escapeGap: 95,
  boostClean: 9, boostSloppy: 5, firstCrash: 0.25,
  warn: 0.55,                             // seconds before impact when time slows
  focusCost: 26, focusDodge: 9, focusClean: 14,
  surge: 4,                               // seconds of smashing through everything
  // Difficulty follows the rivals you catch, not the clock. Each stage adds ONE new thing, then lets it sink in.
  // keys: combo length. set: which keys. sec: seconds allowed per key. gapSec: seconds between obstacles. two: chance of two blocked lanes.
  // moves: attacks this rival knows. rest: seconds between them. duck: chance he swings at you between fight combos.
  stages: [
    { keys: 2, set: 'WASD', sec: 0.588, gapSec: 1.81, two: 0.15, speed: 43.5, fresh: '' },
    { keys: 3, set: 'WASD', sec: 0.538, gapSec: 1.57, two: 0.35, speed: 52.5, taxi: 0.18, moves: ['throw'], rest: 7, fresh: 'He throws things. Leave the red lane!' },
    { keys: 3, set: 'WASD', sec: 0.509, gapSec: 1.47, two: 0.45, speed: 55.0, taxi: 0.2, crates: true, moves: ['throw'], rest: 6, duck: 0.45, fresh: 'He swings back in fights. Dodge with \u2190 \u2192' },
    { keys: 4, set: 'WASD', sec: 0.499, gapSec: 1.45, two: 0.50, speed: 57.0, taxi: 0.22, crates: true, moves: ['oil', 'throw'], rest: 6, duck: 0.4, fresh: 'Oil slicks, and 4-key combos' },
    { keys: 4, set: 'WASD', sec: 0.48, gapSec: 1.45, two: 0.50, speed: 58.0, taxi: 0.2, crates: true, moves: ['throw', 'oil'], rest: 3.8, duck: 0.7, boss: true, fresh: 'Faster attacks and a tougher fight' },
    { keys: 4, set: 'WASDQE', sec: 0.48, gapSec: 1.39, two: 0.55, speed: 59.5, taxi: 0.25, crates: true, moves: ['spray', 'throw'], rest: 5.5, duck: 0.45, fresh: 'He has a drone. New keys: Q and E' },
    { keys: 5, set: 'WASDQE', sec: 0.451, gapSec: 1.35, two: 0.60, speed: 61.0, taxi: 0.25, crates: true, moves: ['spray', 'oil', 'throw'], rest: 5, duck: 0.5, fresh: 'Combos are now 5 keys' },
    { keys: 5, set: 'WASDQERF', sec: 0.442, gapSec: 1.29, two: 0.65, speed: 62.5, taxi: 0.28, crates: true, moves: ['wave', 'throw', 'oil'], rest: 5, duck: 0.5, fresh: 'Shockwaves. New keys: R and F' },
    { keys: 6, set: 'WASDQERF', sec: 0.413, gapSec: 1.23, two: 0.70, speed: 64.0, taxi: 0.30, crates: true, moves: ['wave', 'spray', 'throw', 'oil'], rest: 4.5, duck: 0.55, fresh: 'Combos are now 6 keys' },
    { keys: 6, set: 'WASDQERF', sec: 0.394, gapSec: 1.2, two: 0.72, speed: 65.5, taxi: 0.30, crates: true, moves: ['wave', 'spray', 'throw', 'oil'], rest: 3.2, duck: 0.8, boss: true, fresh: 'Everything at once' }],
  hearts: 3,                              // attacks and repeated crashes cost hearts. Catching him gives one back
  warnTime: 1.0,                          // how long an attack is telegraphed
  dodgeTime: 1.0,                         // how long you have to dodge a swing in a fight
  lastStageSpeed: 0.4, lastStageMax: 6,    // after the last stage, rivals keep getting a little faster, up to this much
  rivalTires: 35,                         // a rival stops speeding up after this many seconds, so skill can always win the chase
  fairStart: 2,                           // a new rival can't pull away until you have been offered this many combos
  breather: 5,                            // calm seconds at the start of each stage
  crashHeart: 2,                          // every second crash in a row costs a heart
  mercy: 2,                               // after this many crashes in a row, combos get one key shorter until you land one
  fight: { start: 45, perKey: 2, clean: 15, sloppy: 8, wrong: 4, miss: 24, drain: 1.5, drainPerRound: 0.5 },
  points: { combo: 25, clean: 50, near: 30, coin: 20, smash: 40, hit: 10, caught: 1000, evade: 40 },
};
export const DEPTH = { van: 5, barrier: 1, bins: 1.6, crates: 1.8, taxi: 4.6, wall: 3, wave: 1.4 };

export class Sim {
  constructor(rand = Math.random) {
    this.rand = rand;
    this.mode = 'run';          // run, slow, fight, caught, lost
    this.t = 0; this.roundT = 0; this.v = 30; this.gap = TUNE.startGap; this.focus = 100;
    this.round = 1; this.caught = 0; this.dist = 0; this.points = 0;
    this.lane = 1; this.rivalLane = 1; this.rivalJump = 0;
    this.rows = []; this.items = []; this.made = 0; this.itemId = 0; this.nextRow = 0; this.sinceWall = 0; this.sincePower = 0;
    this.miss = 0; this.streak = 0; this.best = 0;
    this.safe = 0; this.surge = 0; this.combo = null; this.fight = null; this.hold = 0; this.events = [];
    this.hearts = TUNE.hearts; this.coins = 0; this.offered = 0; this.attacks = []; this.rest = 3; this.lastMove = ''; this.attackId = 0; this.why = '';
  }
  emit(type, data = {}) { this.events.push({ type, ...data }); }
  drain() { const e = this.events; this.events = []; return e; }
  int(n) { return Math.floor(this.rand() * n); }
  get rivalZ() { return -(9 + this.gap * 0.5); }
  get mult() { return Math.min(8, 1 + Math.floor(this.streak / 3)); }
  get score() { return Math.floor(this.points + this.dist); }
  get rules() { const n = TUNE.stages.length; return TUNE.stages[(this.round <= n ? this.round : this.round % 5 === 0 ? n : n - 1) - 1]; }
  get boss() { return this.round % 5 === 0; }
  get rivalPace() { return this.rules.speed + Math.min(TUNE.lastStageMax, Math.max(0, this.round - TUNE.stages.length) * TUNE.lastStageSpeed); }
  get runKeys() { return Math.max(2, this.rules.keys - (this.miss >= TUNE.mercy ? 1 : 0)); }
  get calm() { return this.roundT < TUNE.breather; }
  add(n) { const got = n * this.mult; this.points += got; return got; }

  move(dir) {
    if (this.mode === 'fight' && this.fight.duck) return this.duck(dir);
    if (this.mode !== 'run') return;
    const to = this.lane + dir;
    if (to < 0 || to > 2) return;
    if (!this.surge && this.rows.some(r => !r.done && r.lanes[to] && Math.abs(r.z) < DEPTH[r.lanes[to]] / 2 + 1)) { this.emit('bump', { dir }); return; }
    const close = this.rows.find(r => !r.done && !r.near && r.lanes[this.lane] && !r.lanes[to] && r.z < -1 && -r.z < this.v * 0.95);
    this.lane = to; this.emit('lane', { dir });
    if (close && !this.surge) { close.near = true; this.focus = Math.min(100, this.focus + 6); this.emit('near', { got: this.add(TUNE.points.near) }); }
  }

  key(k) {
    const c = this.combo;
    if (!c || (this.mode !== 'slow' && this.mode !== 'fight') || !this.rules.set.includes(k)) return;
    const F = TUNE.fight;
    if (k === c.keys[c.i]) {
      c.i++; this.emit('hit', { i: c.i, fight: !!this.fight });
      if (this.fight) { this.fight.bar += F.perKey; this.add(TUNE.points.hit); }
      if (c.i === c.keys.length) this.fight ? this.fightWin() : this.success();
    } else {
      c.i = 0; c.wrong++; c.left -= c.limit * 0.18; this.emit('wrong');
      if (this.fight) this.fight.bar -= F.wrong;
    }
  }
  makeCombo(n, limit, extra) {
    const keys = [], set = this.rules.set;
    while (keys.length < n) { const k = set[this.int(set.length)]; if (k !== keys[keys.length - 1]) keys.push(k); }
    return { keys, i: 0, wrong: 0, limit, left: limit, ...extra };
  }

  spawn() {
    const n = this.made++, lanes = [null, null, null], R = this.rules;
    const kinds = ['van', 'van', 'barrier', 'bins', ...(R.crates ? ['crates', 'crates'] : [])];
    const wall = n === 1 || (n > 2 && !this.calm && this.sinceWall >= 2 && this.rand() < 0.42) || this.sinceWall >= 4;
    const traffic = !wall && n > 3 && this.rand() < (R.taxi || 0);      // taxis drive towards you
    if (wall) { lanes.fill('wall'); this.sinceWall = 0; }
    else {
      this.sinceWall++;
      const pick = () => traffic ? 'taxi' : kinds[this.int(kinds.length)], free = this.int(3);
      if (n === 0) lanes[1] = 'van';
      else if (n > 2 && !this.calm && this.rand() < R.two) { for (let i = 0; i < 3; i++) if (i !== free) lanes[i] = pick(); }
      else lanes[free] = pick();
    }
    this.rows.push({ id: n, z: -190, lanes, wall, traffic, skin: this.int(3), done: false });
    const space = Math.max(this.v, TUNE.cruise) * (R.gapSec + (this.calm ? 0.25 : 0));
    this.nextRow += space;
    // Pickups: coins often sit right in front of an obstacle, so grabbing them is a risk.
    const put = (kind, lane, z) => this.items.push({ id: this.itemId++, kind, lane, z });
    this.sincePower++;
    if (this.hearts < TUNE.hearts && n > 3 && this.sincePower > 3 && this.rand() < 0.22) { put('heart', this.int(3), -190 - space * 0.5); this.sincePower = 0; }
    else if (n > 3 && this.sincePower > 5 && this.rand() < 0.4) { put(this.rand() < 0.6 ? 'coffee' : 'can', this.int(3), -190 - space * 0.5); this.sincePower = 0; }
    else if (n > 1 && this.rand() < 0.55) {
      const blocked = [0, 1, 2].filter(i => lanes[i]), risky = !wall && !traffic && this.rand() < 0.5;
      const lane = risky ? blocked[this.int(blocked.length)] : this.int(3), z = risky ? -190 + 9 : -190 - space * 0.3;
      for (let i = 0; i < 5; i++) put('coin', lane, risky ? z + i * 3.4 : z - i * 3.4);
    }
  }

  step(dt) {
    if (this.mode === 'lost') return 0;
    let w = dt;
    if (this.mode === 'slow') { w = dt * this.combo.scale; this.combo.left -= dt; }
    this.t += w; this.roundT += w;
    this.safe = Math.max(0, this.safe - w);
    if (this.mode === 'run') {
      if (this.surge > 0) { this.surge = Math.max(0, this.surge - dt); this.v += (TUNE.topSpeed - this.v) * Math.min(1, dt * 5); if (!this.surge) { this.safe = 0.7; this.emit('surgeEnd'); } }
      else { const over = this.v - TUNE.cruise; this.v += over > 0 ? -(1.4 + over * 0.045) * dt : Math.min(-over, 10 * dt); }
      this.focus = Math.min(100, this.focus + 1.5 * dt);
    }
    const move = this.v * w;
    this.dist += move;
    for (const i of this.items) i.z += move;
    this.items = this.items.filter(i => {
      if (this.mode !== 'fight' && this.mode !== 'caught' && i.lane === this.lane && Math.abs(i.z) < 1.8) { this.collect(i); return false; }
      return i.z < 10;
    });
    for (const r of this.rows) r.z += move + (r.traffic && !r.done ? 9 * w : 0);
    this.rows = this.rows.filter(r => r.z < 16);

    if (this.mode === 'fight') return this.stepFight(dt), w;
    if (this.mode === 'caught') { this.v *= Math.exp(-6 * dt); if ((this.hold -= dt) <= 0) this.nextRound(); return w; }

    this.nextRow -= move;
    if (this.nextRow <= 0) this.spawn();
    for (const r of this.rows) if (!r.passed && r.z > 2) { r.passed = true; if (!r.done) this.focus = Math.min(100, this.focus + TUNE.focusDodge); }
    this.steerRival(w); this.stepAttacks(w);
    if (this.mode === 'lost') return w;
    const near = Math.max(-1, Math.min(1, 1 - this.gap / 160));
    let pace = this.rivalPace + Math.min(this.roundT, TUNE.rivalTires) * (TUNE.rivalGain + Math.min(this.round - 1, 4) * TUNE.rivalGainPerRound) + near * TUNE.rivalPanic;
    if (this.offered < TUNE.fairStart) pace = Math.min(pace, this.v);
    this.gap += (pace - this.v) * w;

    if (this.mode === 'slow' && this.combo.left <= 0) this.crash();
    if (this.mode === 'run' && this.safe <= 0) for (const r of this.rows) {
      const kind = r.lanes[this.lane];
      if (r.done || !kind) continue;
      const dist = -r.z - DEPTH[kind] / 2 - 0.6;
      if (this.surge) { if (dist < 1.5 && dist > -DEPTH[kind]) { r.done = r.smashed = true; this.emit('smash', { row: r, got: this.add(TUNE.points.smash) }); } continue; }
      const speed = this.v + (r.traffic ? 9 : 0);
      if (dist > -DEPTH[kind] && dist < speed * TUNE.warn) { this.startCombo(r, Math.max(dist, 0.5), speed); break; }
    }
    if (this.mode === 'run' && this.gap <= 0) this.startFight();
    else if (this.gap >= TUNE.loseGap) { this.mode = 'lost'; this.combo = null; this.why = 'away'; this.emit('lost'); }
    return w;
  }

  collect(i) {
    let got = 0;
    if (i.kind === 'coin') { got = this.add(TUNE.points.coin); this.coins++; }
    if (i.kind === 'heart') this.hearts = Math.min(TUNE.hearts, this.hearts + 1);
    if (i.kind === 'coffee') this.focus = 100;
    if (i.kind === 'can') { this.surge = TUNE.surge; }
    this.emit('pickup', { kind: i.kind, got });
  }
  // Rival attacks. Each one is announced first, and none starts while an obstacle is about to reach you.
  stepAttacks(w) {
    const moves = this.rules.moves;
    if (moves && !this.calm && this.mode === 'run' && (this.rest -= w) <= 0 && this.gap < 230 && !this.surge) {
      const pick = moves.filter(m => m !== this.lastMove || moves.length === 1), kind = pick[this.int(pick.length)];
      if (this.launch(kind)) { this.lastMove = kind; this.rest = this.rules.rest * (0.8 + this.rand() * 0.4); } else this.rest = 0.15;
    }
    for (const a of this.attacks) {
      const here = a.lane === this.lane;
      if (a.kind === 'throw') { a.t -= w; if (a.t <= 0) { a.over = true; here ? this.hurt(a) : this.evade(a); } }
      else if (a.kind === 'spray') { a.t -= w; if (a.t <= 0 && !a.live) { a.live = true; this.emit('spray', { a }); } if (a.live) { if (here && !a.hit && this.safe <= 0) { a.hit = true; this.hurt(a); } if (a.t < -1.5) { a.over = true; if (!a.hit) this.evade(a); } } }
      else if (a.kind === 'oil') { a.z += this.v * w; if (!a.hit && Math.abs(a.z) < 1.4 && a.lanes[this.lane]) { a.hit = true; this.hurt(a); } if (a.z > 3 && !a.passed) { a.passed = true; if (!a.hit) this.evade(a); } if (a.z > 14) a.over = true; }
    }
    this.attacks = this.attacks.filter(a => !a.over);
  }
  clear(from, to) { return !this.rows.some(r => !r.done && r.z > from && r.z < to); }
  launch(kind) {
    const id = this.attackId++;
    if (kind === 'throw' || kind === 'spray') {
      if (!this.clear(-this.v * (kind === 'throw' ? 1.7 : 1.3), 4)) return false;
      this.attacks.push({ id, kind, lane: this.lane, t: TUNE.warnTime, full: TUNE.warnTime });
    } else if (kind === 'oil') {
      const z = this.rivalZ; if (z > -40 || !this.clear(z - 30, z + 24)) return false;
      const open = this.int(3); this.attacks.push({ id, kind, z, lanes: [0, 1, 2].map(i => i !== open) });
    } else {
      const z = this.rivalZ; if (z > -45 || !this.clear(z - 34, z + 34)) return false;
      this.rows.push({ id: 'w' + id, z, lanes: ['wave', 'wave', 'wave'], wall: true, wave: true, traffic: true, skin: 0, done: false }); this.rows.sort((a, b) => b.z - a.z);
    }
    this.emit('attack', { kind }); return true;
  }
  evade(a) { this.focus = Math.min(100, this.focus + 5); this.emit('evade', { kind: a.kind, got: this.add(TUNE.points.evade) }); }
  hurt(a) {
    if (this.surge > 0 || (this.safe > 0 && a.kind !== 'swing')) return;
    this.hearts--; this.streak = 0; this.emit('hurt', { kind: a.kind });
    if (this.mode === 'run') { this.v = Math.max(TUNE.minSpeed, this.v * 0.8); this.safe = 0.9; }
    if (this.hearts <= 0) { this.mode = 'lost'; this.combo = null; this.why = 'hearts'; this.emit('lost'); }
  }
  duck(dir) {
    const f = this.fight, ok = f.duck.dir === dir; f.duck = null; f.rest = 0.45;
    if (ok) { f.bar += 7; this.emit('counter', { got: this.add(TUNE.points.evade) }); } else { this.emit('swung'); this.hurt({ kind: 'swing' }); }
  }
  steerRival(w) {
    this.rivalJump = Math.max(0, this.rivalJump - w);
    const z = this.rivalZ, r = this.rows.find(r => r.z < z + 3 && r.z > z - 26);
    if (!r) return;
    if (r.wave) return;
    if (r.wall) { if (r.z > z - 9 && !this.rivalJump) this.rivalJump = 0.8; }
    else if (r.lanes[this.rivalLane]) this.rivalLane = [0, 1, 2].filter(i => !r.lanes[i]).sort((a, b) => Math.abs(a - this.rivalLane) - Math.abs(b - this.rivalLane))[0];
  }

  startCombo(row, dist, speed) {
    this.offered++;
    const n = this.runKeys, focused = this.focus >= TUNE.focusCost;
    if (focused) this.focus -= TUNE.focusCost;
    let limit = 0.8 + n * this.rules.sec;
    if (row.id < 2) limit += 1.6;
    if (!focused) limit *= 0.62;
    this.combo = this.makeCombo(n, limit, { row, focused, scale: Math.min(1, dist / speed / limit * 0.92) });
    this.mode = 'slow'; this.emit('slow', { focused });
  }
  success() {
    const c = this.combo, clean = c.wrong === 0;
    this.mode = 'run'; c.row.done = true; this.combo = null;
    this.miss = 0; this.streak++; this.best = Math.max(this.best, this.streak);
    this.v = Math.min(TUNE.topSpeed, this.v + (clean ? TUNE.boostClean : TUNE.boostSloppy) + c.keys.length);
    if (clean) this.focus = Math.min(100, this.focus + TUNE.focusClean);
    this.safe = 0.8;
    this.emit('success', { clean, row: c.row, streak: this.streak, got: this.add(c.keys.length * TUNE.points.combo + (clean ? TUNE.points.clean : 0)) });
  }
  crash() {
    const row = this.combo.row;
    this.mode = 'run'; row.done = row.smashed = true; this.combo = null;
    this.miss++; this.streak = 0;
    this.v = Math.max(TUNE.minSpeed, this.v * (1 - Math.min(0.75, TUNE.firstCrash + 0.15 * (this.miss - 1)))); this.safe = 1.1;
    this.emit('crash', { miss: this.miss, row });
    if (!row.wave && this.miss % TUNE.crashHeart === 0) { this.safe = 0; this.hurt({ kind: 'crash' }); this.safe = 1.1; }
    if (row.wave) { this.safe = 0; this.hurt({ kind: 'wave' }); this.safe = 1.1; }
  }

  // The fight: combos fill the bar, misses drain it. Full means caught, empty means he breaks free.
  startFight() {
    this.gap = 0; this.mode = 'fight'; this.rivalJump = 0; this.surge = 0; this.rows = []; this.items = []; this.attacks = [];
    this.fight = { bar: TUNE.fight.start - (this.boss ? 12 : 0), rest: 1.1, duck: null, swings: 0 }; this.emit('fight');
  }
  stepFight(dt) {
    const f = this.fight, F = TUNE.fight;
    if (f.duck) {
      if ((f.duck.left -= dt) <= 0) { f.duck = null; f.rest = 0.45; this.emit('swung'); this.hurt({ kind: 'swing' }); if (this.mode === 'lost') return; }
    } else if (this.combo) {
      this.combo.left -= dt; f.bar -= (F.drain + (this.round - 1) * F.drainPerRound) * dt;
      if (this.combo.left <= 0) { this.combo = null; f.rest = 0.75; f.bar -= F.miss; this.streak = 0; this.emit('punched'); }
    } else if ((f.rest -= dt) <= 0 && f.landed && this.rand() < (this.rules.duck || 0)) {
      f.landed = false; const left = Math.max(0.7, TUNE.dodgeTime - this.round * 0.02); f.duck = { dir: this.rand() < 0.5 ? -1 : 1, left, full: left }; this.emit('duck', { dir: f.duck.dir });
    } else if (f.rest <= 0) {
      f.landed = false;
      const n = Math.min(7, Math.max(3, this.rules.keys + (this.round > 1 ? 1 : 0)));
      this.combo = this.makeCombo(n, 0.6 + n * Math.max(0.3, 0.5 - (this.round - 1) * 0.02), {}); this.emit('round');
    }
    if (f.bar >= 100) {
      this.combo = this.fight = null; this.mode = 'caught'; this.hold = 3.3; this.caught++; this.hearts = Math.min(TUNE.hearts, this.hearts + 1);
      this.emit('caught', { got: this.add((TUNE.points.caught + (this.round - 1) * 250) * (this.boss ? 2 : 1)) });
    } else if (f.bar <= 0) {
      this.combo = this.fight = null; this.mode = 'run'; this.gap = TUNE.escapeGap; this.rest = 3; this.v *= 0.8; this.safe = 1.2; this.nextRow = 0; this.roundT *= 0.5;
      this.emit('escaped');
    }
  }
  fightWin() {
    const c = this.combo, clean = c.wrong === 0;
    this.fight.bar += clean ? TUNE.fight.clean : TUNE.fight.sloppy; this.fight.rest = 0.5; this.fight.landed = true; this.combo = null;
    this.streak++; this.best = Math.max(this.best, this.streak);
    this.emit('blow', { clean, got: this.add(c.keys.length * TUNE.points.combo + (clean ? TUNE.points.clean : 0)) });
  }
  nextRound() {
    this.round++; this.roundT = 0; this.offered = 0; this.mode = 'run'; this.gap = TUNE.startGap; this.focus = 100; this.miss = 0; this.nextRow = 0; this.safe = 0.5;
    this.v = 46; this.rest = 1.5; this.attacks = []; this.emit('next', { round: this.round, boss: this.boss, fresh: this.round <= TUNE.stages.length ? this.rules.fresh : 'Even faster' });
  }
}
