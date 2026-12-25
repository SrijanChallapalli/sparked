// Everything you see. Real 3D, drawn very small, snapped to a fixed palette, then scaled up into chunky pixels.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
THREE.ColorManagement.enabled = false;

export { THREE };
export const PALETTE = ['#1d1530', '#332750', '#433366', '#54407a', '#6b5a96', '#3b2a5c', '#6b3a6e', '#8a3f5c', '#a84f5f', '#b0506a', '#c9665f', '#e2795a', '#f2a65a', '#ffd166', '#ffe9a8', '#fff6df', '#3f3a56', '#57506e', '#8a7f98', '#1fb5a5', '#127a7c', '#ff8427', '#d9434e', '#c98d52', '#8fd14f', '#4f8f3a', '#ee6ca8', '#a8447c', '#8a4fe0', '#5b2fa8', '#3f8fe8', '#2a5fae', '#8f2436'];
// City looks: the scene is always built in PALETTE colours, then these swap the city's colours for others.
const CITY = ['#332750', '#433366', '#54407a', '#6b5a96', '#3b2a5c', '#6b3a6e', '#8a3f5c', '#a84f5f', '#b0506a', '#c9665f', '#e2795a', '#f2a65a', '#3f3a56', '#57506e', '#8a7f98'];
const LOOKS = [
  { name: 'Sunset', wet: 0, to: CITY },
  { name: 'Midnight', wet: 0.22, to: ['#101a3a', '#16244e', '#1e3163', '#2f4b86', '#0c1230', '#1a2352', '#243a78', '#2c4a8c', '#2b3f86', '#3a62a8', '#4a78b8', '#6fa6d6', '#1c2138', '#2d3454', '#56628a'] },
  { name: 'Downpour', rain: true, wet: 0.42, to: ['#1d2f3a', '#264050', '#32556a', '#4d7588', '#22343f', '#35525c', '#4d6b6e', '#5f7f7d', '#5c7d80', '#7b9a94', '#93afa5', '#b4c9b8', '#2b363e', '#43535c', '#7f9298'] },
  { name: 'Early morning', wet: 0, to: ['#4a3f7a', '#5d5293', '#7668ad', '#9484c4', '#6f8fd0', '#8aa6dc', '#d98aa0', '#e79a9f', '#eab0b0', '#f3b9a4', '#f7cba8', '#fde0b0', '#5a5474', '#756e90', '#b3a8bd'] }];
const vec = c => { const k = new THREE.Color(c); return new THREE.Vector3(k.r, k.g, k.b); };
const lookColors = l => PALETTE.map(c => { const i = CITY.indexOf(c); return vec(i < 0 ? c : l.to[i]); });
// Rivals: every one has a different outfit, extras and ride. The fifth and tenth are bosses.
export const RIVALS = [
  { nick: 'Brent', suit: '#8fd14f', dark: '#4f8f3a', extra: 'cap', ride: 'scooter' },
  { nick: 'the skater', suit: '#d9434e', dark: '#8f2436', extra: 'mohawk', ride: 'board' },
  { nick: 'the courier', suit: '#ffd166', dark: '#c98d52', extra: 'pack', ride: 'cargo', wide: 1.15 },
  { nick: 'the accountant', suit: '#fff6df', dark: '#c98d52', extra: 'bowler', ride: 'hover' },
  { nick: 'the Vice President', suit: '#8a4fe0', dark: '#5b2fa8', extra: 'cape', ride: 'bike', size: 1.25 },
  { nick: 'the pilot', suit: '#ee6ca8', dark: '#a8447c', extra: 'headset', ride: 'hover' },
  { nick: 'the security guard', suit: '#3f8fe8', dark: '#2a5fae', extra: 'badge', ride: 'segway', wide: 1.1 },
  { nick: 'the intern', suit: '#ff8427', dark: '#8f2436', extra: 'cap', ride: 'board', size: 0.88 },
  { nick: 'the lawyer', suit: '#c98d52', dark: '#332750', extra: 'bowler', ride: 'segway' },
  { nick: 'the Chairman', suit: '#d9434e', dark: '#8f2436', extra: 'crown', ride: 'bike', size: 1.3 }];
export const rivalFor = n => RIVALS[(n - 1) % RIVALS.length];
// Suits you can buy with coins: [name, price, main, shade, trim, gloves and band]
export const SUITS = [
  ['Day one', 0, '#1fb5a5', '#127a7c', '#ff8427', '#fff6df'], ['Overtime', 60, '#3f8fe8', '#2a5fae', '#ffd166', '#fff6df'], ['Bubblegum', 120, '#ee6ca8', '#a8447c', '#1fb5a5', '#fff6df'],
  ['Night shift', 200, '#8a4fe0', '#5b2fa8', '#8fd14f', '#fff6df'], ['Clean sheet', 320, '#fff6df', '#8a7f98', '#d9434e', '#ffd166'], ['Golden handshake', 500, '#ffd166', '#c98d52', '#8a4fe0', '#fff6df']];
const FOG = '#c9665f', INK = '#1d1530', LANE = 3.5;
const mats = new Map();
const mat = (c, back) => { const k = c + !!back; if (!mats.has(k)) mats.set(k, new THREE.MeshBasicMaterial({ color: c, side: back ? THREE.BackSide : THREE.FrontSide })); return mats.get(k); };
// A box with its own colour per side: top, left/right, front. Optional outline. Colours live in the shape, so each box is one draw.
const PAINT = new THREE.MeshBasicMaterial({ vertexColors: true }), PAINT_BACK = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
export function box(w, h, d, top, side, front, line, thick = 0.07) {
  const g = new THREE.BoxGeometry(w, h, d), col = new Float32Array(72), k = new THREE.Color();
  [side, side, top, side, front, front].forEach((c, f) => { k.set(c); for (let i = 0; i < 4; i++) k.toArray(col, (f * 4 + i) * 3); });
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.clearGroups();
  const m = new THREE.Mesh(g, PAINT);
  if (line) m.add(new THREE.Mesh(new THREE.BoxGeometry(w + thick * 2, h + thick * 2, d + thick * 2), mat(line, true)));
  return m;
}
// Melt everything plain-coloured under `root` into two meshes (fills and outlines). Groups are joints, so they are left alone.
export function bake(root) {
  const sets = [[], []], gone = [];
  const walk = (o, M) => { for (const c of o.children) { if (!c.isMesh) continue; c.updateMatrix(); const W = M.clone().multiply(c.matrix), m = c.material; if (!Array.isArray(m) && !m.map) { sets[m.side === THREE.BackSide ? 1 : 0].push([c, W]); gone.push([o, c]); walk(c, W); } } };
  walk(root, new THREE.Matrix4()); gone.forEach(([o, c]) => o.remove(c));
  sets.forEach((list, back) => {
    if (!list.length) return; const pos = [], col = [], p = new THREE.Vector3();
    for (const [m, W] of list) { const g = m.geometry, P = g.attributes.position, C = g.attributes.color, ix = g.index, k = m.material.color; for (let i = 0; i < ix.count; i++) { const j = ix.getX(i); p.fromBufferAttribute(P, j).applyMatrix4(W); pos.push(p.x, p.y, p.z); C ? col.push(C.getX(j), C.getY(j), C.getZ(j)) : col.push(k.r, k.g, k.b); } g.dispose(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); root.add(new THREE.Mesh(g, back ? PAINT_BACK : PAINT));
  });
  return root;
}
export const at = (o, x, y, z) => (o.position.set(x, y, z), o);
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };

export function person(c) {
  const g = new THREE.Group(), body = at(new THREE.Group(), 0, 1.3, 0); g.add(body);
  const P = (w, h, d, a, b) => box(w, h, d, a, b, a, c.flat ? null : INK, 0.05);
  body.add(at(P(0.86, 0.95, 0.46, c.suit, c.dark), 0, 0.56, 0), at(P(0.8, 0.16, 0.5, c.trim, c.trim), 0, 0.06, 0));
  const head = at(new THREE.Group(), 0, 1.38, -0.05); body.add(head);
  head.add(P(0.56, 0.58, 0.54, c.face || c.suit, c.face || c.dark), at(box(0.6, 0.17, 0.58, c.band, c.band, c.band), 0, 0.04, 0));
  if (!c.flat) {
    for (const k of [-1, 1]) head.add(at(box(0.17, 0.09, 0.05, c.eye, c.eye, c.eye), k * 0.13, 0.05, -0.3));
    head.add(at(box(0.4, 0.17, 0.05, c.skin, c.skin, c.skin), 0, -0.17, -0.27));
    if (c.tie) body.add(at(box(0.62, 0.2, 0.56, c.tie, c.tie, c.tie, INK, 0.04), 0, 1.02, 0), at(box(0.2, 0.5, 0.05, c.tie, c.tie, c.tie, INK, 0.03), 0, 0.7, -0.25));
  }
  const limb = (x, y, len, w, a, b, end, endW) => {
    const up = at(new THREE.Group(), x, y, 0), low = at(new THREE.Group(), 0, -len, 0); body.add(up); up.add(low);
    up.add(at(P(w, len, w, a, b), 0, -len / 2, 0)); low.add(at(P(w * 0.94, len * 0.6, w * 0.94, a, b), 0, -len * 0.3, 0), at(P(endW, len * 0.55, endW * 1.15, end, c.shade), 0, -len * 0.78, -0.03));
    return [up, low];
  };
  g.arms = [limb(-0.56, 0.92, 0.42, 0.27, c.suit, c.dark, c.glove, 0.31), limb(0.56, 0.92, 0.42, 0.27, c.suit, c.dark, c.glove, 0.31)];
  g.legs = [-0.23, 0.23].map(x => limb(x, 0, 0.62, 0.35, c.legs || c.suit, c.legs || c.dark, c.legs ? INK : c.glove, 0.41));
  g.traverse(o => o.isGroup && bake(o)); g.body = body; g.head = head; return g;
}
export function run(p, t, lean = 0.34) {
  p.body.rotation.x = -lean; p.body.position.y = 1.3 + Math.abs(Math.sin(t)) * 0.16;
  [0, 1].forEach(i => {
    const s = Math.sin(t + i * Math.PI);
    p.legs[i][0].rotation.x = lean + s * 1.05; p.legs[i][1].rotation.x = -Math.max(0.15, 1.1 - s * 1.0);
    p.arms[i][0].rotation.x = lean - s * 1.0; p.arms[i][1].rotation.x = 1.45; p.arms[i][0].rotation.z = i ? 0.16 : -0.16;
  });
}

function windows(wall, lit, dark, seed) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = wall; x.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 16; i++) { x.fillStyle = hash(i * 3.3 + seed) < 0.62 ? lit : dark; x.fillRect((i % 4) * 16 + 4, (i >> 2) * 16 + 3, 9, 10); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.anisotropy = 4;
  return new THREE.MeshBasicMaterial({ map: t });
}
function skyTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d');
  const bands = ['#3b2a5c', '#3b2a5c', '#6b3a6e', '#8a3f5c', '#b0506a', '#c9665f', '#e2795a', '#f2a65a'];
  bands.forEach((b, i) => { x.fillStyle = b; x.fillRect(0, i * 17, 512, 17); if (i) for (let k = 0; k < 512; k += 2) { x.fillRect(k, i * 17 - 1, 1, 1); if (k % 4 === 0) x.fillRect(k + 1, i * 17 - 3, 1, 1); } });
  x.fillStyle = '#f2a65a'; x.fillRect(0, 136, 512, 24);
  for (let i = 0; i < 26; i++) { const cx = hash(i) * 512 | 0, cy = 26 + hash(i + 7) * 84 | 0, w = 18 + hash(i + 3) * 46 | 0; x.fillStyle = cy > 86 ? '#ffd166' : cy > 58 ? '#e2795a' : '#8a3f5c'; x.fillRect(cx, cy, w, 2); x.fillRect(cx + 5, cy - 2, w * 0.6 | 0, 2); x.fillRect(cx - 7, cy + 2, w * 0.8 | 0, 1); }
  x.fillStyle = '#ffd166'; x.beginPath(); x.arc(256, 98, 34, 0, 7); x.fill(); x.fillStyle = '#ffe9a8'; x.beginPath(); x.arc(256, 98, 28, 0, 7); x.fill();
  x.fillStyle = '#6b3a6e'; for (let i = 0, k = 0; k < 512; i++) { const w = 8 + hash(i) * 16 | 0, h = (Math.abs(k - 256) < 46 ? 6 + hash(i + 50) * 20 : 18 + hash(i + 50) * 46) | 0; x.fillRect(k, 137 - h, w, h + 23); k += w; }
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; return t;
}

const canvasMat = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return new THREE.MeshBasicMaterial({ map: t }); };
const R = (x, c, ...b) => { x.fillStyle = c; x.fillRect(...b); };
// Shop fronts: a lit window, a door, something in the window and a sign.
const shop = n => canvasMat(96, 40, x => {
  const [sign, glow] = [['#6b3a6e', '#c9665f'], ['#433366', '#e2795a'], ['#8a3f5c', '#e2795a'], ['#54407a', '#a84f5f'], ['#6b3a6e', '#e2795a']][n];
  R(x, '#332750', 0, 0, 96, 40); R(x, sign, 0, 0, 96, 9); R(x, INK, 0, 9, 96, 1);
  for (let i = 0, k = 8 + n * 5; i < 6 + n % 3; i++, k += 6) { R(x, '#c9665f', k, 2, 4, 5); R(x, sign, k + 1 + i % 2, 3 + i % 3, 2, 1); }
  for (const [a, w] of [[4, 32], [58, 34]]) { R(x, INK, a - 1, 13, w + 2, 22); R(x, glow, a, 14, w, 20); R(x, '#f2a65a', a + 3, 16, 2, 12); for (let i = 0; i < 4; i++) R(x, ['#8a3f5c', '#54407a', '#6b3a6e'][(i + n) % 3], a + 4 + i * 7, 34 - 4 - (i * 5 + n) % 7, 5, 4 + (i * 5 + n) % 7); }
  R(x, INK, 41, 12, 13, 28); R(x, '#8a7f98', 42, 13, 11, 27); R(x, glow, 44, 15, 7, 13); 
});
const awning = (a, b) => canvasMat(64, 8, x => { for (let i = 0; i < 8; i++) R(x, i % 2 ? a : b, i * 8, 0, 8, 8); });
const FONT = { A: '75755', B: '65656', C: '74447', D: '65556', E: '74647', F: '74644', G: '74557', H: '55755', I: '72227', K: '55655', L: '44447', N: '57755', O: '75557', R: '75655', S: '74717', T: '72222', U: '55557', V: '55552', W: '55775', Y: '55222' };
const board = (word, bg, fg) => canvasMat(64, 24, x => { R(x, INK, 0, 0, 64, 24); R(x, bg, 2, 2, 60, 20); const w = word.length * 8 - 2; [...word].forEach((l, i) => [...(FONT[l] || '00000')].forEach((row, y) => { for (let b = 0; b < 3; b++) if (row & (4 >> b)) R(x, fg, (64 - w >> 1) + i * 8 + b * 2, 7 + y * 2, 2, 2); })); });

// Vault moves. Each poses the hero for one jump: u runs 0 to 1, c is the moment (0 to 1) the obstacle passes under him.
// Return { y: height, x/spin/z: body rotation, drop: how far the hips sink }. arm(i, forward, bend, out) and leg(i, forward, bend, out) set the limbs.
const TAU = Math.PI * 2, clamp = k => Math.max(0, Math.min(1, k)), smooth = k => (k = clamp(k), k * k * (3 - 2 * k)), bump = k => Math.sin(clamp(k) * Math.PI);
const arc = (u, h) => h * Math.sin(Math.PI * Math.pow(u, 0.62)), turn = u => smooth(u / 0.9);
const tuck = (arm, leg, k = 1) => [0, 1].forEach(i => { leg(i, 0.5 + 1.6 * k, -0.3 - 1.8 * k); arm(i, 0.4 + 0.9 * k, 0.3 + 0.7 * k, 0.1); });
export const MOVES = {
  frontflip: { name: 'Front flip', go: (u, c, d, arm, leg) => { tuck(arm, leg, bump(u * 1.05)); return { y: arc(u, 4.7), x: -TAU * turn(u) }; } },
  backflip: { name: 'Backflip', go: (u, c, d, arm, leg) => { const k = bump(u); [0, 1].forEach(i => { arm(i, 0.3 + 2.4 * (1 - k), 0.2, 0.2); leg(i, 0.3 + 1.2 * k, -0.2 - 1.3 * k); }); return { y: arc(u, 5), x: TAU * turn(u) }; } },
  corkscrew: { name: 'Corkscrew', go: (u, c, d, arm, leg) => { [0, 1].forEach(i => { arm(i, 0.9, 1.9, -0.1); leg(i, 0.1 + i * 0.25, -0.35 - i * 0.3); }); return { y: arc(u, 5.2), x: -TAU * turn(u), spin: TAU * d * turn(u) }; } },
  barrel: { name: 'Barrel roll', go: (u, c, d, arm, leg) => { const k = bump(u * 1.02); [0, 1].forEach(i => { arm(i, 2.9 * k, 0.1, 0.06); leg(i, -0.1, -0.12); }); return { y: arc(u, 4.1), x: -1.35 * smooth(k * 1.6), spin: TAU * d * turn(u) * 2 }; } },
  cartwheel: { name: 'Cartwheel', go: (u, c, d, arm, leg) => { const k = smooth(bump(u) * 1.5); [0, 1].forEach(i => { const s = i ? 1 : -1; arm(i, 0.1, 0.05, s * 2.5 * k); leg(i, 0, -0.05, s * 0.75 * k); }); return { y: arc(u, 4.3), z: -TAU * d * turn(u), x: 0.2 * k }; } },
  superman: { name: 'Superhero dive', go: (u, c, d, arm, leg) => { const k = smooth(u / 0.18) * (1 - smooth((u - 0.68) / 0.12)), q = smooth((u - 0.66) / 0.3); [0, 1].forEach(i => { arm(i, i ? 3 * k + 0.9 * (1 - k) : 0.2 + 0.9 * (1 - k), 0.05 + 1.2 * (1 - k)); leg(i, -0.12 - i * 0.1 + 2 * bump(q), -0.1 - 1.9 * bump(q) - i * 0.25 * k); }); return { y: arc(u, 3.9), x: -1.15 * k - TAU * q * (q < 1 ? 1 : 0), z: 0.4 * d * k }; } },
  double: { name: 'Double flip', go: (u, c, d, arm, leg) => { tuck(arm, leg, smooth(bump(u) * 1.7)); return { y: arc(u, 6.2), x: -TAU * 2 * turn(u) }; } },
  split: { name: 'Split leap', go: (u, c, d, arm, leg) => { const k = smooth(bump(u) * 1.4), a = d > 0 ? 1 : 0; leg(a, 1.55 * k, -0.08); leg(1 - a, -1.25 * k, -0.2 * k); arm(a, 0.2, 0.1, (a ? 1 : -1) * 1.5 * k); arm(1 - a, 1.6 * k, 0.1); return { y: arc(u, 4.4), x: 0.18 * k, spin: 0.25 * d * k }; } },
  kong: { name: 'Kong vault', go: (u, c, d, arm, leg) => { const k = bump(clamp(u / Math.max(0.3, c * 2 + 0.12))), q = smooth(bump(u) * 1.3); [0, 1].forEach(i => { arm(i, 1.5 * k + 0.2, 0.1, (i ? 1 : -1) * 0.18); leg(i, 2.1 * q, -2.2 * q, (i ? 1 : -1) * 0.12); }); return { y: arc(u, 3.3), x: -1.0 * k + 0.45 * smooth((u - 0.5) * 2) * q }; } },
  stomp: { name: 'Roof stomp', go: (u, c, d, arm, leg) => {        // one foot on the roof, then launch off it
    const up = u < c, q = clamp((u - c) / (1 - c)), y = up ? 2.75 * Math.sin(clamp(u / c) * Math.PI / 2) : 2.75 * (1 - q) + Math.sin(q * Math.PI) * 2.9;
    if (up) { leg(1, 1.5 - u / c, -1.7 + 1.5 * u / c); leg(0, 0.2, -1.5); } else { leg(1, -0.9 + q, -0.2); leg(0, 1.6 * bump(q + 0.2), -1.5 * bump(q + 0.2)); }
    arm(0, up ? 1.8 : 2.7 - q * 2, 0.4, -0.3); arm(1, up ? -0.8 : 2.7 - q * 2, 0.4, 0.3); return { y, spin: up ? 0 : TAU * d * smooth(q / 0.85) }; } },
  slide: { name: 'Slide under', go: (u, c, d, arm, leg) => {
    const k = smooth(u / 0.13) * (1 - smooth((u - c - 0.16) / 0.2)); leg(0, 1.55 * k, -0.05); leg(1, 1.5 * k, -0.35 * k); arm(0, -0.7 * k, 0.2, -0.5 * k); arm(1, -0.5 * k, 0.2, 0.5 * k); return { y: 0, x: 1.38 * k, drop: 0.98 * k, low: k }; } },
  // Sloppy ones: he makes it, but it isn't pretty
  hurdle: { go: (u, c, d, arm, leg) => { const k = bump(u); leg(1, 1.5 * k, -0.5); leg(0, -0.5 * k, -1.7 * k); arm(0, 1.7 * k, 0.5); arm(1, -0.8 * k, 0.8); return { y: arc(u, 4), x: -0.35 * k, z: 0.2 * d * k }; } },
  flail: { go: (u, c, d, arm, leg) => { const t = u * 26; [0, 1].forEach(i => { arm(i, 1.6 + Math.sin(t + i * 2.4) * 1.5, 0.3, (i ? 1 : -1) * 0.7); leg(i, Math.sin(t * 0.8 + i * Math.PI) * 1.0, -0.6); }); return { y: arc(u, 4.3), x: 0.35 * bump(u), z: Math.sin(u * 9) * 0.3 * d }; } },
  tumble: { go: (u, c, d, arm, leg) => { [0, 1].forEach(i => { arm(i, 2.2, 0.3, (i ? 1 : -1) * 0.9 * bump(u)); leg(i, 0.9 - i * 1.2, -0.7 - i * 0.6); }); return { y: arc(u, 4), x: -0.5 * bump(u), z: bump(u) * 1.35 * d, spin: 0.6 * d * bump(u) }; } },
};
const CLEAN = ['frontflip', 'backflip', 'corkscrew', 'barrel', 'cartwheel', 'superman', 'split'], SLOPPY = ['hurdle', 'flail', 'tumble'];

// Camera shots behind the main menu: [from, to] drift, where to look on wide and tall screens, and where the rival rides.
const SHOT_TIME = 7;
const SHOTS = [
  { from: [1.2, 0.9, -5.4], to: [0.2, 1.7, -6.4], look: [1.75, 1.75, 0], tall: [0, -0.1, 0], rival: -40 },
  { from: [6.4, 1.5, 0.6], to: [6.9, 2.4, -1.4], look: [0, 2, 2.5], tall: [0, 0, -1.4], rival: -3.4 },
  { from: [-2.6, 0.8, 5.2], to: [-1.4, 3.4, 7], look: [-2.4, 2.4, -6], tall: [0, -0.4, -4], rival: -15, scarf: 0.32 }];
export class View {
  constructor(canvas, calm) {
    this.canvas = canvas; this.calm = calm;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(1);
    const s = this.scene = new THREE.Scene(); s.fog = new THREE.Fog(FOG, 70, 205); s.background = new THREE.Color('#3b2a5c');
    this.cam = new THREE.PerspectiveCamera(60, 1.7, 0.1, 400);
    const sky = this.sky = new THREE.Mesh(new THREE.PlaneGeometry(512, 160), new THREE.MeshBasicMaterial({ map: skyTexture(), fog: false, depthWrite: false })); at(sky, 0, 56, -260); sky.renderOrder = -1; s.add(sky);

  }
  async build(step) {
    const s = this.scene;
    await step(0.15, 'Paving the street');
    const flat = (w, x, y, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 520), mat(c)); m.rotation.x = -Math.PI / 2; s.add(at(m, x, y, 0)); };
    flat(80, 0, -0.02, '#6b3a6e'); flat(11.6, 0, 0, '#3f3a56');
    for (const k of [-1, 1]) { s.add(at(box(3.2, 0.24, 520, '#8a7f98', '#332750', '#8a7f98'), k * 7.4, 0.12, 0)); flat(0.18, k * 5.45, 0.02, '#ffe9a8'); }
    const strip = (n, gap, make) => { const g = new THREE.Group(); for (let i = -n; i < n; i++) make(g, i * gap); g.gap = gap; s.add(bake(g)); return g; };
    this.strips = [strip(28, 9, (g, z) => { for (const k of [-1, 1]) g.add(at(box(0.22, 0.03, 3.4, '#fff6df', '#fff6df', '#fff6df'), k * LANE / 2, 0.02, z)); }), strip(17, 15, (g, z) => g.add(at(box(11.5, 0.02, 0.5, '#57506e', '#57506e', '#57506e'), 0, 0, z)))];
    this.lamps = []; for (let i = 0; i < 10; i++) { const g = new THREE.Group(), k = i % 2 ? 1 : -1; g.add(at(box(0.18, 6, 0.18, INK, INK, INK), 0, 3, 0), at(box(1.8, 0.16, 0.2, INK, INK, INK), -k * 0.8, 6, 0), at(box(0.7, 0.2, 0.4, '#ffe9a8', '#ffe9a8', '#ffe9a8'), -k * 1.5, 5.85, 0)); s.add(at(bake(g), k * 6.5, 0, -i * 22)); this.lamps.push(g); }

    await step(0.3, 'Raising the skyline');
    const shops = [0, 1, 2, 3, 4].map(shop), awn = [awning('#8a3f5c', '#a84f5f'), awning('#54407a', '#6b5a96'), awning('#6b3a6e', '#8a3f5c'), awning('#433366', '#54407a')];
    const signs = [board('COFFEE', '#54407a', '#f2a65a'), board('SELL', '#8a3f5c', '#f2a65a'), board('HOLD', '#6b3a6e', '#e2795a'), board('BUY', '#54407a', '#c9665f'), board('NOODLES', '#8a3f5c', '#f2a65a'), board('LATE', '#332750', '#e2795a')];
    this.blocks = [[], []];
    const looks = [
      [['#433366', '#ffd166', '#6b5a96'], ['#332750', '#ffd166', '#54407a'], ['#54407a', '#ffe9a8', '#332750'], ['#3b2a5c', '#f2a65a', '#54407a']],
      [['#8a3f5c', '#ffe9a8', '#6b3a6e'], ['#a84f5f', '#ffe9a8', '#6b3a6e'], ['#c9665f', '#ffe9a8', '#8a3f5c'], ['#6b3a6e', '#ffd166', '#332750']]];
    looks.forEach((set, side) => { const wm = set.map((l, i) => windows(...l, i * 7 + side * 31)); let z = 10;
      for (let i = 0; i < 18; i++) {
        const w = 12, h = 13 + hash(i + side * 40) * 30, d = 9 + hash(i * 2 + side * 9) * 9, geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv;
        for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const n = f * 4 + v; uv.setXY(n, uv.getX(n) * Math.round((f < 2 ? d : w) / 2.6) / 4, uv.getY(n) * Math.round(h / 2.8) / 4); }
        const k = i % 4, wallM = wm[k], roof = mat(INK), m = new THREE.Mesh(geo, [wallM, wallM, roof, roof, wallM, wallM]);
        m.add(at(box(w + 0.5, 0.5, d + 0.4, INK, INK, INK), 0, h / 2, 0)
        );
        const inX = side ? -1 : 1, face = (w2, h2, mt) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w2, h2), mt); p.rotation.y = inX * Math.PI / 2; return p; }, sd = d * 0.92, q = i + side * 2;
        m.add(at(face(sd, 3.7, shops[q % 5]), inX * (w / 2 + 0.06), -h / 2 + 1.95, 0));
        const aw = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, sd), awn[q % 4]); aw.rotation.z = -inX * 0.35; m.add(at(aw, inX * (w / 2 + 0.7), -h / 2 + 3.9, 0));
        if (i % 3 === 0) m.add(at(box(0.2, 2.2, 5.4, INK, INK, INK), inX * (w / 2 - 0.5), h / 2 + 2, 0), at(face(5, 1.9, signs[q % 6]), inX * (w / 2 - 0.37), h / 2 + 2, 0));
        else if (i % 3 === 1) { const t = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.2, 8), mat('#6b3a6e')), k2 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1, 8), mat(INK)); m.add(at(t, inX * 3, h / 2 + 2, 0), at(k2, inX * 3, h / 2 + 3.6, 0), at(box(1.6, 1, 1.6, INK, INK, INK), inX * 3, h / 2 + 0.5, 0)); }
        if (i % 4 === 2) { const v2 = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.6), signs[(q + 3) % 6]); const v3 = v2.clone(); v3.rotation.y = Math.PI; v2.rotation.z = v3.rotation.z = 0; m.add(at(v2, inX * (w / 2 + 1.6), -h / 2 + 7.4, d * 0.3), at(v3, inX * (w / 2 + 1.6), -h / 2 + 7.4, d * 0.3 - 0.05)); }
        for (const e of [-1, 1]) m.add(at(box(0.2, h, 0.2, INK, INK, INK), side ? -w / 2 : w / 2, 0, e * d / 2));
        bake(m); z -= d / 2; at(m, (side ? 1 : -1) * (9 + w / 2), h / 2, z); z -= d / 2 + (i % 5 === 4 ? 9 : 0.6);
        m.d = d; m.gap = i % 5 === 4 ? 9 : 0.6; s.add(m); this.blocks[side].push(m);
      } });

    // Street life: trees, hydrants and office workers who throw their arms up as you pass.
    this.props = Array.from({ length: 26 }, (_, i) => {
      const g = new THREE.Group(), k = i % 2 ? 1 : -1, n = i % 13;
      if (n % 3 === 0) g.add(at(box(1, 0.6, 1, '#6b3a6e', INK, '#54407a'), 0, 0.3, 0), at(box(0.22, 1.6, 0.22, '#8a3f5c', '#8a3f5c', '#8a3f5c'), 0, 1.2, 0), at(box(1.5, 1.3, 1.5, '#4f8f3a', '#4f8f3a', '#4f8f3a'), 0, 2.5, 0), at(box(1, 0.7, 1, '#4f8f3a', '#4f8f3a', '#4f8f3a'), 0.1, 3.4, 0));
      else if (n % 5 === 0) g.add(at(box(0.4, 0.9, 0.4, '#a84f5f', '#8a3f5c', '#a84f5f'), 0, 0.45, 0), at(box(0.7, 0.24, 0.26, '#a84f5f', '#a84f5f', '#a84f5f'), 0, 0.6, 0));
      else {
        const shirt = ['#8a7f98', '#c9665f', '#6b5a96', '#a84f5f'][i % 4]; g.add(at(box(0.55, 0.95, 0.35, '#332750', '#332750', '#332750'), 0, 0.5, 0), at(box(0.72, 0.85, 0.42, shirt, shirt, shirt), 0, 1.4, 0), at(box(0.14, 0.6, 0.46, '#8a3f5c', '#8a3f5c', '#8a3f5c'), 0, 1.45, 0), at(box(0.44, 0.46, 0.44, INK, '#c98d52', '#c98d52'), 0, 2.08, 0));
        g.arms = [-1, 1].map(e => { const a = at(new THREE.Group(), e * 0.46, 1.75, 0); a.add(at(box(0.2, 0.8, 0.22, shirt, shirt, shirt), 0, -0.35, 0)); g.add(a); return a; });
      }
      bake(g); (g.arms || []).forEach(bake); s.add(at(g, k * (7.1 + hash(i) * 1.2), 0.24, -i * 9.4)); return g;
    });
    await step(0.55, 'Waking the hero');
    this.setSuit(0); this.trail = [];
    await step(0.7, 'Fuelling the scooters');
    this.stars = [0, 1, 2].map(() => { const m = box(0.24, 0.24, 0.24, '#ffe9a8', '#ffd166', '#ffd166', INK, 0.05); m.visible = false; s.add(m); return m; });
    this.rivals = RIVALS.map(c => {
      const v = person({ suit: c.suit, dark: c.dark, trim: INK, band: INK, glove: '#332750', shade: INK, eye: '#fff6df', skin: '#c98d52' }), solid = (w, h, d, k, x, y, z, line = INK) => at(box(w, h, d, k, k, k, line, 0.05), x, y, z);
      v.visible = false; s.add(v); v.ride = new THREE.Group(); v.add(v.ride); v.body.rotation.order = 'YXZ'; const H = new THREE.Group(), B = new THREE.Group(), D = v.ride; v.head.add(H); v.body.add(B);
      if (c.extra === 'cap') H.add(solid(0.64, 0.16, 0.62, INK, 0, 0.33, 0), solid(0.5, 0.08, 0.36, INK, 0, 0.27, -0.45));
      if (c.extra === 'mohawk') for (let i = 0; i < 4; i++) H.add(solid(0.14, 0.42 - Math.abs(i - 1.2) * 0.08, 0.16, '#ffd166', 0, 0.45, -0.24 + i * 0.16));
      if (c.extra === 'bowler') H.add(solid(0.9, 0.08, 0.88, INK, 0, 0.3, 0), solid(0.58, 0.34, 0.56, INK, 0, 0.5, 0), at(box(0.6, 0.08, 0.58, '#d9434e', '#d9434e', '#d9434e'), 0, 0.38, 0));
      if (c.extra === 'headset') H.add(solid(0.72, 0.12, 0.2, INK, 0, 0.32, 0), solid(0.14, 0.32, 0.3, '#ffd166', -0.35, 0.05, 0), solid(0.14, 0.32, 0.3, '#ffd166', 0.35, 0.05, 0));
      if (c.extra === 'badge') { H.add(solid(0.72, 0.2, 0.68, '#2a5fae', 0, 0.36, 0), solid(0.52, 0.06, 0.3, INK, 0, 0.26, -0.44)); B.add(solid(0.2, 0.24, 0.06, '#ffd166', -0.22, 0.8, -0.27)); }
      if (c.extra === 'pack') B.add(solid(1.15, 1.2, 0.7, '#d9434e', 0, 0.75, 0.62), at(box(1.17, 0.18, 0.72, '#fff6df', '#fff6df', '#fff6df'), 0, 0.8, 0.62));
      if (c.extra === 'cape') { B.add(solid(1.1, 1.7, 0.1, '#5b2fa8', 0, 0.2, 0.34), solid(0.42, 0.24, 0.6, '#ffd166', -0.6, 1.02, 0), solid(0.42, 0.24, 0.6, '#ffd166', 0.6, 1.02, 0)); for (const e of [-1, 1]) H.add(solid(0.12, 0.42, 0.14, '#ffd166', e * 0.3, 0.45, 0)); }
      if (c.extra === 'crown') { H.add(solid(0.66, 0.16, 0.64, '#ffd166', 0, 0.36, 0)); for (const x of [-0.25, 0, 0.25]) H.add(solid(0.12, 0.26, 0.12, '#ffd166', x, 0.52, -0.22), solid(0.12, 0.26, 0.12, '#ffd166', x, 0.52, 0.22)); B.add(solid(1.2, 1.7, 0.1, '#8f2436', 0, 0.2, 0.34), solid(1.24, 0.24, 0.62, '#fff6df', 0, 0.98, 0)); }
      const wheel = (x, z, q = 0.5) => D.add(solid(0.22, q, q, INK, x, q / 2, z));
      if (c.ride === 'scooter') { D.add(at(box(0.6, 0.18, 2.3, '#fff6df', '#8a7f98', '#d9434e', INK), 0, 0.42, 0), solid(0.16, 1.4, 0.16, INK, 0, 1.1, -1.05), solid(1.1, 0.14, 0.14, INK, 0, 1.8, -1)); wheel(0, 0.95); wheel(0, -0.95); }
      if (c.ride === 'board') { D.add(at(box(0.7, 0.14, 2.2, '#ffd166', '#c98d52', '#c98d52', INK), 0, 0.42, 0)); for (const z of [-0.7, 0.7]) { wheel(-0.25, z, 0.3); wheel(0.25, z, 0.3); } }
      if (c.ride === 'cargo') { D.add(solid(0.24, 0.24, 2.4, '#3f8fe8', 0, 0.7, 0), at(box(1.5, 1, 1.1, '#c98d52', '#c98d52', '#ffd166', INK), 0, 0.95, -1.5), solid(1.1, 0.14, 0.14, INK, 0, 1.75, -0.9)); wheel(0, 1.05, 0.9); wheel(-0.6, -1.5, 0.6); wheel(0.6, -1.5, 0.6); }
      if (c.ride === 'hover') D.add(at(box(1.3, 0.2, 2, '#8a7f98', '#54407a', '#8a7f98', INK), 0, 0.42, 0), at(box(0.9, 0.12, 1.5, '#ffd166', '#ffd166', '#ffd166'), 0, 0.22, 0));
      if (c.ride === 'segway') { D.add(solid(1, 0.2, 0.7, '#8a7f98', 0, 0.42, 0), solid(0.14, 1.5, 0.14, INK, 0, 1.15, -0.55), solid(0.9, 0.12, 0.12, INK, 0, 1.9, -0.55)); wheel(-0.65, 0, 0.9); wheel(0.65, 0, 0.9); }
      if (c.ride === 'bike') { D.add(at(box(0.8, 0.6, 2.6, INK, '#332750', INK, INK), 0, 0.85, 0), solid(0.84, 0.3, 1, c.suit, 0, 1.1, -0.6), solid(1.4, 0.14, 0.14, INK, 0, 1.75, -1.1), solid(0.4, 0.36, 0.2, '#ffd166', 0, 1.25, -1.45), solid(0.24, 0.24, 1.2, '#8a7f98', -0.55, 0.6, 0.9), solid(0.24, 0.24, 1.2, '#8a7f98', 0.55, 0.6, 0.9)); wheel(0, 1.35, 1); wheel(0, -1.35, 1); }
      [H, B, D].forEach(bake); v.spark = at(this.makeSpark(), 0, 0.72, c.extra === 'pack' ? 1.2 : 0.55); v.body.add(v.spark); v.size = c.size || 1; v.wide = c.wide || 1; return v;
    });
    this.rival = this.rivals[0]; this.loot = this.makeSpark(); this.loot.visible = false; s.add(this.loot);
    this.rain = Array.from({ length: 150 }, (_, i) => { const m = box(0.04, 1.5, 0.04, '#fff6df', '#8a7f98', '#8a7f98'); at(m, (hash(i) - 0.5) * 26, hash(i + 3) * 14, -hash(i + 6) * 34 + 4); m.rotation.x = 0.5; m.visible = false; s.add(m); return m; });
    // Landmarks: long pieces of scenery that replace a stretch of the city.
    const L = this.landmarks = {}, group = (name, len, hides, make) => { const g = new THREE.Group(); make(g, len); g.children.filter(c => c.isGroup).forEach(bake); bake(g); g.len = len; g.hides = hides; g.visible = false; s.add(g); L[name] = g; }, B = (g, w, h, d, top, sideC, fr, x, y, z, line) => g.add(at(box(w, h, d, top, sideC, fr, line), x, y, z));
    group('tunnel', 190, true, (g, n) => {
      for (const k of [-1, 1]) { B(g, 1, 10, n, '#332750', '#433366', '#54407a', k * 9.6, 5, 0); B(g, 0.1, 0.5, n, '#8a7f98', '#8a7f98', '#8a7f98', k * 9.05, 1.6, 0); }
      B(g, 21, 1, n, INK, '#332750', '#54407a', 0, 10.4, 0); B(g, 25, 3, 1.4, '#6b5a96', '#54407a', '#6b5a96', 0, 11.4, n / 2, INK); for (const k of [-1, 1]) B(g, 3, 11, 1.4, '#6b5a96', '#54407a', '#6b5a96', k * 11, 5.5, n / 2, INK);
      for (let z = -n / 2 + 6; z < n / 2; z += 12) { for (const k of [-1, 1]) B(g, 0.3, 10, 0.8, INK, INK, INK, k * 9, 5, z); B(g, 1.6, 0.16, 5, '#f2a65a', '#f2a65a', '#f2a65a', 0, 9.8, z + 6); }
    });
    group('bridge', 230, true, (g, n) => {
      for (const k of [-1, 1]) {
        const water = new THREE.Mesh(new THREE.PlaneGeometry(90, n), mat('#54407a')); water.rotation.x = -Math.PI / 2; g.add(at(water, k * 54, 0.01, 0)); for (let i = 0; i < 40; i++) B(g, 3 + hash(i) * 6, 0.02, 0.35, '#6b5a96', '#6b5a96', '#6b5a96', k * (13 + hash(i + 4) * 50), 0.04, (hash(i + 8) - 0.5) * n);
        B(g, 0.3, 0.2, n, '#8a7f98', '#6b5a96', '#8a7f98', k * 9.1, 1.5, 0); for (let z = -n / 2; z <= n / 2; z += 5) B(g, 0.2, 1.4, 0.2, INK, INK, INK, k * 9.1, 0.7, z);
        for (const t of [-n / 4, n / 4]) { B(g, 1.4, 24, 1.8, '#a84f5f', '#8a3f5c', '#a84f5f', k * 10.2, 12, t, INK); }
        for (let i = 0; i < 46; i++) { const z = -n / 2 + i * 5 + 2.5, d = Math.min(Math.abs(z - n / 4), Math.abs(z + n / 4)), y = 3 + Math.pow(1 - Math.min(1, d / (n / 4)), 2) * 20; B(g, 0.3, 0.3, 5.6, '#a84f5f', '#a84f5f', '#a84f5f', k * 10.2, y, z); if (y > 4) B(g, 0.1, y - 1.5, 0.1, '#8a3f5c', '#8a3f5c', '#8a3f5c', k * 10.2, 1.5 + (y - 1.5) / 2, z); }
      }
      for (const t of [-n / 4, n / 4]) for (const y of [13, 21]) B(g, 20, 1.2, 1.2, '#a84f5f', '#8a3f5c', '#a84f5f', 0, y, t, INK);
    });
    group('market', 170, false, (g, n) => {
      for (let i = 0, z = -n / 2; z < n / 2; z += 11, i++) {
        B(g, 18, 0.08, 0.08, INK, INK, INK, 0, 8.6, z); for (let x = -8; x <= 8; x += 1.6) B(g, 0.8, 0.8, 0.06, '#c9665f', '#c9665f', ['#c9665f', '#6b5a96', '#e2795a'][(x * 5 + i * 3 + 90 | 0) % 3], x, 8.15, z);
        const k = i % 2 ? 1 : -1, c = ['#a84f5f', '#6b5a96'][i >> 1 & 1]; B(g, 1.6, 1, 4.4, '#c98d52', '#8a3f5c', '#8a3f5c', k * 7.7, 0.75, z, INK); B(g, 2.2, 0.2, 5, c, INK, c, k * 7.7, 3.1, z, INK); for (const e of [-2.2, 2.2]) B(g, 0.14, 3, 0.14, INK, INK, INK, k * 6.9, 1.6, z + e);
        for (let q = 0; q < 8; q++) B(g, 0.42, 0.42, 0.42, '#e2795a', '#c9665f', '#e2795a', k * (7.2 + (q % 2) * 0.6), 1.42, z - 1.8 + q * 0.5);
      }
    });
    // Attack pieces
    this.marks = [0, 1, 2].map(() => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) g.add(at(box(3, 0.04, 1.1, '#d9434e', '#d9434e', '#d9434e'), 0, 0.06, 1 - i * 2.2)); g.add(at(box(0.16, 0.05, 11, '#fff6df', '#fff6df', '#fff6df'), -1.55, 0.06, -3.4), at(box(0.16, 0.05, 11, '#fff6df', '#fff6df', '#fff6df'), 1.55, 0.06, -3.4)); bake(g); g.visible = false; s.add(g); return g; });
    this.case = box(0.95, 0.7, 0.3, '#c98d52', '#8a3f5c', '#c98d52', '#fff6df', 0.08); this.case.visible = false; s.add(this.case);
    this.drone = new THREE.Group(); this.drone.add(box(1.1, 0.5, 1.1, '#8a7f98', '#54407a', '#8a7f98', INK), at(box(0.3, 0.3, 0.1, '#d9434e', '#d9434e', '#d9434e'), 0, 0, 0.58), at(box(0.5, 0.5, 0.5, '#ffd166', '#c98d52', '#ffd166', INK), 0, -0.5, 0)); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.drone.add(at(box(0.9, 0.08, 0.9, INK, INK, INK), x * 0.85, 0.3, z * 0.85)); bake(this.drone); this.drone.visible = false; s.add(this.drone);
    this.jet = box(1.15, 5.2, 1.15, '#ffd166', '#ffd166', '#ffd166', '#c98d52', 0.12); this.jet.visible = false; s.add(this.jet);
    // K.O. scenes
    const F = this.ends = { stand: new THREE.Group(), bin: new THREE.Group(), sign: new THREE.Group(), star: new THREE.Group() }, st = F.stand;
    B(st, 2, 1.1, 5, '#c98d52', '#c98d52', '#8a3f5c', 0, 0.55, 0, INK); B(st, 2.6, 0.24, 5.8, '#d9434e', '#d9434e', '#fff6df', 0, 3.6, 0, INK); for (const e of [-1, 1]) { B(st, 0.4, 0.26, 5.82, '#fff6df', '#fff6df', '#fff6df', e * 0.7, 3.6, 0); B(st, 0.16, 3.4, 0.16, INK, INK, INK, 0.9, 1.7, e * 2.5); } for (let i = 0; i < 24; i++) B(st, 0.4, 0.4, 0.4, ['#ff8427', '#d9434e', '#8fd14f'][i % 3], ['#ff8427', '#d9434e', '#8fd14f'][i % 3], ['#ff8427', '#d9434e', '#8fd14f'][i % 3], -0.6 + (i % 3) * 0.6, 1.35, -2.1 + (i / 3 | 0) * 0.6, INK);
    B(F.bin, 3, 2, 4.4, INK, '#4f8f3a', '#4f8f3a', 0, 1.1, 0, INK); B(F.bin, 3.04, 0.2, 4.44, '#8fd14f', '#8fd14f', '#8fd14f', 0, 1.6, 0); const lid = F.lid = at(new THREE.Group(), -1.5, 2.2, 0); lid.add(at(box(3.2, 0.22, 4.6, '#8fd14f', '#4f8f3a', '#4f8f3a', INK), 1.5, 0, 0)); F.bin.add(lid);
    const ad = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.6), board('LATE', '#ffd166', INK)); ad.rotation.y = Math.PI / 2; F.sign.add(at(ad, 0.25, 6.4, 0)); B(F.sign, 0.3, 5, 9.4, INK, INK, INK, 0, 6.4, 0); for (const e of [-3, 3]) B(F.sign, 0.3, 4.4, 0.3, INK, INK, INK, 0, 2.1, e);
    for (const [w1, h1] of [[2.6, 0.3], [0.3, 2.6], [1.1, 1.1]]) F.star.add(box(w1, h1, 0.3, '#fff6df', '#fff6df', '#fff6df'));
    for (const g of [F.stand, F.bin, F.sign, F.star]) { bake(g); g.visible = false; s.add(g); }
    this.shadows = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.85, 10), mat(INK)); m.rotation.x = -Math.PI / 2; m.scale.y = 0.6; s.add(m); return m; });
    this.arrow = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1, 4), mat('#ffd166')); this.arrow.rotation.x = Math.PI; s.add(this.arrow);

    this.bits = Array.from({ length: 70 }, () => { const m = box(0.24, 0.24, 0.24, '#fff6df', '#c98d52', '#ffd166'); m.visible = false; m.v = new THREE.Vector3(); m.life = 0; s.add(m); return m; });
    this.lines = Array.from({ length: 22 }, (_, i) => { const m = box(0.05, 0.05, 5, '#8a7f98', '#8a7f98', '#8a7f98'); at(m, (i % 2 ? 1 : -1) * (4.5 + hash(i) * 4), 0.8 + hash(i + 9) * 7, -hash(i + 5) * 90); s.add(m); return m; });
    await step(0.85, 'Turning on the lights');
    this.obs = new Map(); this.things = new Map(); this.phase = 0; this.clock = 0; this.out = lookColors(LOOKS[0]); this.goal = this.out; this.reset();

    this.rt = new THREE.WebGLRenderTarget(8, 8, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.post = new THREE.ShaderMaterial({
      uniforms: { map: { value: this.rt.texture }, pal: { value: PALETTE.map(vec) }, out_: { value: this.out.map(c => c.clone()) }, slow: { value: 0 }, wet: { value: 0 }, hor: { value: 0.6 }, time: { value: 0 }, fade: { value: 0 }, hit: { value: 0 }, shade: { value: new THREE.Vector2() } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `#define N ${PALETTE.length}
uniform sampler2D map;uniform vec3 pal[N];uniform vec3 out_[N];uniform float slow,wet,hor,time,fade,hit;uniform vec2 shade;varying vec2 u;
float bayer(vec2 p){vec2 q=mod(floor(p),2.),r=mod(floor(p/2.),2.);float a=q.x*2.+q.y*3.-q.x*q.y*4.,b=r.x*2.+r.y*3.-r.x*r.y*4.;return(a*4.+b)/16.-.47;}
float rnd(float n){return fract(sin(n*91.7)*4373.5);}
int near(vec3 c){float d=9.;int n=0;for(int i=0;i<N;i++){vec3 q=pal[i]-c;float k=dot(q*q,vec3(.8,1.2,.8));if(k<d){d=k;n=i;}}return n;}
const vec3 INK=vec3(.114,.082,.188);
void main(){float b=bayer(gl_FragCoord.xy);vec3 c=texture2D(map,u).rgb;int n=near(c+b*.07);
if(wet>.01&&u.y<hor&&(n==16||n==17||n==18)){float down=hor-u.y;vec2 m=vec2(u.x+sin(u.y*150.+time*5.)*.004*(1.+down*4.),hor+down*1.15);
if(m.y<1.){vec3 k=texture2D(map,m).rgb;float glow=dot(k,vec3(.4,.4,.2));if(b+.5<wet*smoothstep(.5,.95,glow)*(1.-down*1.1)*smoothstep(.12,.4,abs(u.x-.5)+down*.1))n=near(k*.86+b*.05);}}
vec3 o=out_[n];vec2 e=(u-.5)*vec2(1.5,1.2);
if(hit>.01){float a=floor(atan(e.y,e.x)*26.);if(rnd(a)>.62&&length(e)>.34+rnd(a+3.)*.3+(1.-hit)*.45)o=vec3(1.,.965,.875);}
float dark=smoothstep(.42,.85,length(e))*slow;dark=max(dark,shade.x*smoothstep(.74,.1,u.x));dark=max(dark,shade.y*smoothstep(.72,.36,u.y));dark=max(dark,fade*1.05);
if(dark+b*.86>.5)o=INK;gl_FragColor=vec4(o,1.);}`,
      depthTest: false, depthWrite: false });
    this.quad = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post); q.frustumCulled = false; this.quad.add(q); this.qc = new THREE.Camera();
    addEventListener('resize', () => this.size()); this.size(); this.ready = true;
  }
  size() {
    const k = Math.max(2, Math.round(innerHeight / 250)), w = Math.ceil(innerWidth / k), h = Math.ceil(innerHeight / k);
    this.r.setSize(w, h, false); this.rt.setSize(w, h); this.canvas.style.width = w * k + 'px'; this.canvas.style.height = h * k + 'px';
    this.cam.aspect = w / h; this.baseFov = w < h ? 78 : 58;
  }
  setSuit(n) {
    const [, , suit, dark, trim, glove] = SUITS[n] || SUITS[0], s = this.scene;
    for (const o of [this.hero, ...(this.ghosts || []), ...(this.scarf || []).flat()]) if (o) { s.remove(o); o.traverse(m => m.geometry?.dispose()); }
    this.hero = person({ suit, dark, trim, band: glove, glove, shade: '#8a7f98', eye: INK, skin: '#c98d52', tie: trim }); s.add(this.hero);
    this.ghosts = [dark, '#54407a', '#433366'].map(k => { const g = person({ flat: true, suit: k, dark: k, trim: k, band: k, glove: k, shade: k }); g.visible = false; s.add(g); return g; });
    this.scarf = [0, 1].map(k => Array.from({ length: 6 }, (_, i) => { const m = box(0.28, 0.22 - i * 0.02, 0.42, trim, trim, trim, INK, 0.045); s.add(m); return m; }));
  }
  makeSpark() { const g = box(0.92, 0.62, 0.5, '#ffe9a8', '#c98d52', '#ffd166', INK); g.add(at(box(0.14, 0.14, 0.54, '#1fb5a5', '#1fb5a5', '#1fb5a5'), 0.28, -0.14, 0)); return g; }
  setRound(n) {      // a new rival every round, a new city look every two
    this.rivals.forEach((r, i) => r.visible = i === (n - 1) % this.rivals.length); this.rival = this.rivals[(n - 1) % this.rivals.length];
    this.rival.spark.visible = true; this.rival.ride.visible = true; this.rival.rotation.set(0, 0, 0); for (const k of ['arms', 'legs']) this.rival[k].forEach(l => l[0].rotation.set(0, 0, 0)); this.rival.scale.set(this.rival.size * this.rival.wide, this.rival.size, this.rival.size); this.rival.body.scale.setScalar(1); this.endKO(); this.round = n; this.landmarkIn = n > 1 ? 260 : 700; this.loot.visible = false; this.rz = undefined; this.ko = 0;
    const l = LOOKS[Math.floor((n - 1) / 2) % LOOKS.length], fresh = l !== this.look; this.look = l; this.goal = lookColors(l); return fresh ? l.name : '';
  }
  endKO() { if (this.ends) for (const k of ['stand', 'bin', 'sign', 'star']) this.ends[k].visible = false; }
  hit(big) { this.punchT = 0; this.arm = 1 - (this.arm || 0); if (big) { this.move = ['uppercut', 'kick', 'spin'][this.moves = ((this.moves ?? 2) + 1) % 3]; this.moveT = 0; this.zoom = 1; this.dizzy = 1.1; this.flash = this.calm.matches ? 0 : 1; } this.recoil = big ? 1 : 0.45; this.shake = Math.max(this.shake, big ? 0.75 : 0.25); if (big) this.burst(1.2, 2.6, -1.6, 16, 11); }
  hurt() { this.stumble = 1; this.shake = 0.8; this.swing = 1; this.burst(0, 2.4, -0.6, 14, 9); }
  finish(v) { this.endKO(); this.end = ['stand', 'bin', 'sign', 'star'][(this.round - 1) % 4]; const e = this.ends[this.end]; if (this.end !== 'star') { e.visible = true; e.position.set(this.end === 'sign' ? -8.8 : -7.2, 0, -5.4 - v / 6); } this.ends.lid.rotation.z = 1.9; this.landed = false; this.move = 'uppercut'; this.moveT = 0; this.flash = this.calm.matches ? 0 : 1; this.dizzy = 0; this.ko = 0.001; this.punchT = 0; this.shake = 1; this.recoil = 0; this.burst(0.4, 2.6, -1.8, 40, 20); this.rival.spark.visible = false; this.loot.visible = true; }
  ducked(dir) { this.sway = dir; this.swayT = 0; this.zoom = 0.6; }
  reset() { this.shotT = 0; this.shotN = 0; this.shot = SHOTS[0]; this.dim = 1; this.fov = 0; for (const o of [...this.obs.values(), ...this.things.values()]) this.scene.remove(o); this.obs.clear(); this.things.clear(); this.punchT = 9; this.moveT = 9; this.swayT = 9; this.sway = 0; this.dizzy = 0; if (this.mark) this.mark.visible = false; this.mark = null; this.pin = false; this.vaultT = 9; this.air = false; this.landT = 9; this.zoom = 0; this.flash = 0; this.trail.length = 0; this.recoil = 0; this.swing = 0; this.side = 0; this.setRound(1); this.hx = 0; this.rx = 0; this.vaultT = 9; this.shake = 0; this.slow = 0; this.stumble = 0; this.fov = 0; this.dir = 1; }
  attackFx(a) { if (a) this.burst(this.hx, 1.4, -0.4, 20, 12); }
  // Picks a move that suits the obstacle and hasn't been seen in the last three jumps. Returns its name, if it has one.
  vault(clean, row, lane, v, streak = 0) {
    const kind = row?.lanes[lane], c = row ? clamp(-row.z / (v + (row.traffic ? 9 : 0)) / 0.8) : 0.3; let pool = clean ? [...CLEAN] : [...SLOPPY];
    if (clean) {
      if (['barrier', 'bins', 'crates'].includes(kind)) pool.push('kong', 'kong');
      if (['van', 'taxi'].includes(kind) && c > 0.2) pool.push('stomp', 'stomp', 'stomp');
      if (kind === 'wall' && row.skin === 0 && lane === 1 && c > 0.18) pool.push('slide', 'slide', 'slide', 'slide');
      if (streak >= 4) pool.push('double');
      if (streak && streak % 5 === 0) pool = ['double', 'corkscrew', 'cartwheel', 'superman'];      // every fifth in a row is a big one
    }
    const old = this.recent || (this.recent = []), fresh = pool.filter(m => !old.includes(m)); if (fresh.length) pool = fresh;
    const pick = pool[Math.floor(Math.random() * pool.length)]; old.unshift(pick); old.length = Math.min(old.length, clean ? 3 : 2);
    this.vaultT = 0; this.trick = MOVES[pick]; this.touch = c; this.stomped = pick !== 'stomp'; this.dir = Math.random() < 0.5 ? 1 : -1; this.landT = 9; this.air = true; return this.trick.name;
  }
  burst(x, y, z, n, power) { for (const b of this.bits) { if (!n) break; if (b.life > 0) continue; n--; b.life = 0.5 + Math.random() * 0.5; b.visible = true; b.scale.setScalar(this.side > 0.4 ? 0.55 : 1); b.position.set(x + (Math.random() - 0.5) * 2, y, z); b.v.set((Math.random() - 0.5) * power, Math.random() * power * 0.8, (Math.random() - 0.7) * power); } }
  crash(row, tough) { this.shake = tough ? 0.5 : 1; if (!tough) this.stumble = 1; this.burst(this.hx, 1.2, -2, 34, 16); const o = this.obs.get(row.id); if (o) o.fly = true; }

  obstacle(r) {
    const g = new THREE.Group(), L = '#fff6df';
    r.lanes.forEach((k, i) => {
      const x = (i - 1) * LANE;
      if (k === 'van') g.add(at(box(2.7, 2.3, 5, '#fff6df', '#8a7f98', hash(r.id) < 0.5 ? '#d9434e' : '#f2a65a', L, 0.1), x, 1.6, 0), at(box(0.1, 1.7, 5.06, INK, INK, INK), x, 1.6, 0), at(box(2.6, 0.5, 5.1, INK, INK, INK), x, 0.35, 0), at(box(0.4, 0.3, 5.2, '#ffd166', '#ffd166', '#ffd166'), x - 0.95, 0.75, 0), at(box(0.4, 0.3, 5.2, '#ffd166', '#ffd166', '#ffd166'), x + 0.95, 0.75, 0));
      if (k === 'barrier') { g.add(at(box(2.9, 0.8, 0.4, L, '#8a7f98', L, INK, 0.1), x, 1.1, 0)); for (let j = -1; j < 2; j++) g.add(at(box(0.5, 0.82, 0.44, '#d9434e', '#d9434e', '#d9434e'), x + j * 0.95, 1.1, 0)); for (const j of [-1, 1]) g.add(at(box(0.25, 0.9, 0.5, INK, INK, INK), x + j * 1.1, 0.4, 0), at(box(0.35, 0.35, 0.35, '#ff8427', '#ff8427', '#ff8427', INK), x + j * 1.1, 1.75, 0)); }
      if (k === 'bins') for (const j of [-0.75, 0.75]) g.add(at(box(1.15, 1.6, 1.2, '#1fb5a5', '#127a7c', '#127a7c', L, 0.08), x + j, 0.85, 0), at(box(1.3, 0.22, 1.35, INK, INK, INK), x + j, 1.7, 0));
    });
    r.lanes.forEach((k, i) => {
      const x = (i - 1) * LANE;
      if (k === 'crates') for (const [dx, y, n] of [[-0.75, 0.7, 1], [0.75, 0.7, 1], [0, 2, 1]]) g.add(at(box(1.36, 1.25, 1.5, '#ffd166', '#c98d52', '#c98d52', L, 0.08), x + dx, y, 0), at(box(0.3, 1.27, 1.54, '#ffe9a8', '#ffe9a8', '#ffe9a8'), x + dx, y, 0));
      if (k === 'taxi') g.add(at(box(2.5, 1, 4.6, '#ffd166', '#c98d52', '#ffd166', L, 0.1), x, 0.95, 0), at(box(2.1, 0.8, 2.4, '#ffd166', INK, INK, L, 0.08), x, 1.8, -0.2), at(box(0.9, 0.35, 0.5, L, L, L, INK), x, 2.4, -0.2), at(box(0.5, 0.35, 4.7, L, L, L), x - 0.85, 1, 0), at(box(0.5, 0.35, 4.7, L, L, L), x + 0.85, 1, 0), at(box(2.3, 0.5, 3.6, INK, INK, INK), x, 0.3, 0));
    });
    if (r.wave) { for (let i = 0; i < 9; i++) { const x = -5 + i * 1.25, h = 1.1 + (i % 2) * 0.5; g.add(at(box(1.2, h, 0.9, '#fff6df', '#ffd166', i % 2 ? '#ffd166' : '#ff8427', INK), x, h / 2, (i % 2) * 0.4)); } }
    else if (r.wall && r.skin === 1) {                      // a bus pulling across the road
      g.add(at(box(11, 2.9, 3, '#d9434e', '#d9434e', '#d9434e', L, 0.12), 0, 2.1, 0), at(box(11.04, 0.3, 3.05, L, L, L), 0, 1.3, 0));
      for (let j = 0; j < 6; j++) g.add(at(box(1.3, 0.95, 3.06, INK, INK, j === 0 ? '#1fb5a5' : '#ffe9a8'), -4.5 + j * 1.75, 2.5, 0));
      for (const x of [-3.6, 3.4]) g.add(at(box(1.2, 1.1, 3.1, INK, INK, INK), x, 0.55, 0), at(box(0.45, 0.45, 3.2, L, L, L), x, 0.55, 0));
    } else if (r.wall && r.skin === 2) {               // roadworks
      for (let j = -2; j < 3; j++) { g.add(at(box(2.1, 0.75, 0.4, L, L, L, INK, 0.1), j * 2.2, 1.9, 0.6), at(box(2.1, 0.75, 0.4, '#ff8427', '#ff8427', '#ff8427', INK, 0.1), j * 2.2, 0.95, 0.6)); for (const e of [-0.55, 0.45]) g.add(at(box(0.45, 0.77, 0.44, '#ff8427', '#ff8427', '#ff8427'), j * 2.2 + e, 1.9, 0.6), at(box(0.45, 0.77, 0.44, L, L, L), j * 2.2 + e, 0.95, 0.6)); }
      for (const x of [-5, 0, 5]) g.add(at(box(0.2, 2.6, 0.5, INK, INK, INK), x, 1.3, 0.5), at(box(0.45, 0.45, 0.45, '#ffd166', '#ffd166', '#ffd166', INK), x, 2.8, 0.5));
      g.add(at(box(4.6, 1.7, 1.8, '#c98d52', '#c98d52', '#c98d52', INK), 2, 0.85, -0.9), at(box(2.6, 1, 1.4, '#ffd166', '#c98d52', '#ffd166', INK), 2, 2, -0.9));
    } else if (r.wall) {
      g.add(at(box(8.6, 2.7, 3, '#fff6df', '#8a7f98', '#ff8427', L, 0.12), 1.3, 2.1, 0), at(box(2.4, 2, 2.8, '#d9434e', '#8a3f5c', '#d9434e', L, 0.12), -4.4, 1.7, 0), at(box(1.2, 0.8, 2.9, '#332750', '#332750', '#ffe9a8'), -4.6, 2.1, 0));
      for (let j = 0; j < 4; j++) { const s = at(box(0.7, 2.7, 3.05, '#fff6df', '#fff6df', '#fff6df'), -1.6 + j * 2, 2.1, 0); g.add(s); }
      for (const x of [-4.4, -1.4, 3.2, 4.8]) g.add(at(box(1, 1, 3.1, INK, INK, INK), x, 0.5, 0), at(box(0.4, 0.4, 3.2, '#8a7f98', '#8a7f98', '#8a7f98'), x, 0.5, 0));
    }
    bake(g); this.scene.add(g); return g;
  }

  thing(i) {
    const g = new THREE.Group(), x = (i.lane - 1) * LANE;
    if (i.kind === 'coin') { const c = (n, h, m) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(n, n, h, 8), mat(m)); k.rotation.x = Math.PI / 2; return k; }; g.add(c(0.55, 0.14, INK), c(0.45, 0.18, '#ffd166'), at(box(0.16, 0.45, 0.24, '#fff6df', '#fff6df', '#fff6df'), 0, 0, 0)); }
    if (i.kind === 'heart') for (const [w, h, y] of [[0.5, 0.5, 0.2], [1.3, 0.4, 0], [0.9, 0.35, -0.32], [0.4, 0.3, -0.58]]) if (w === 0.5) for (const e of [-1, 1]) g.add(at(box(w, h, 0.4, '#d9434e', '#8f2436', '#d9434e', INK), e * 0.38, y + 0.1, 0)); else g.add(at(box(w, h, 0.42, '#d9434e', '#8f2436', '#d9434e', INK), 0, y, 0));
    if (i.kind === 'coffee') g.add(at(box(0.8, 1.1, 0.8, '#fff6df', '#8a7f98', '#fff6df', INK), 0, 0, 0), at(box(0.84, 0.42, 0.84, '#c98d52', '#c98d52', '#c98d52'), 0, -0.05, 0), at(box(0.95, 0.2, 0.95, '#1fb5a5', '#127a7c', '#1fb5a5', INK), 0, 0.62, 0));
    if (i.kind === 'can') g.add(at(box(0.75, 1.25, 0.75, '#fff6df', '#d9434e', '#ff8427', INK), 0, 0, 0), at(box(0.79, 0.28, 0.79, '#ffd166', '#ffd166', '#ffd166'), 0, 0.05, 0), at(box(0.55, 0.12, 0.55, '#fff6df', '#8a7f98', '#fff6df', INK), 0, 0.7, 0));
    g.position.set(x, 1.3, i.z); if (i.kind !== 'coin') g.scale.setScalar(1.35); bake(g); this.scene.add(g); return g;
  }

  draw(sim, dt, w, state) {
    const title = state === 'title'; if (title) { if (this.pin) { this.shot = SHOTS[0]; this.shotN = 0; this.shotT = 3; } else this.shotT += dt; if (this.shotT >= SHOT_TIME) { this.shotT = 0; this.shotN = (this.shotN + 1) % SHOTS.length; this.shot = SHOTS[this.shotN]; this.rz = undefined; } }
    const v = title ? 26 : sim.v, move = v * w, ease = k => 1 - Math.exp(-k * dt);
    this.clock += dt; this.phase += move * 0.36 / (1 + v * 0.012);
    const fighting = !title && (sim.mode === 'fight' || sim.mode === 'caught'), edge = title || fighting ? 110 : 14;   // how far the city continues behind you
    const roll = (list, span) => list.forEach(m => { m.position.z += move; while (m.position.z > edge) m.position.z -= span; while (m.position.z < edge - span) m.position.z += span; });
    for (const g of this.strips) g.position.z = (g.position.z + move) % g.gap; roll(this.lamps, 220); roll(this.props, 26 * 9.4);
    for (const g of this.props) if (g.arms) { const near = Math.abs(g.position.z + 4) < 16; g.arms.forEach((a, i) => { a.rotation.z += ((near ? (i ? 2.7 : -2.7) : 0) - a.rotation.z) * ease(12); }); g.position.y = 0.24 + (near ? Math.abs(Math.sin(this.clock * 9)) * 0.25 : 0); }
    for (const side of this.blocks) for (const m of side) m.position.z += move;
    if (title) for (const side of this.blocks) while (side[0].position.z < edge - 20) { const m = side.pop(), a = side[0]; m.position.z = a.position.z + a.d / 2 + m.gap + m.d / 2; side.unshift(m); }
    for (const side of this.blocks) while (side[0].position.z - side[0].d / 2 > edge + 2) { const m = side.shift(), b = side[side.length - 1]; m.position.z = b.position.z - b.d / 2 - b.gap - m.d / 2; side.push(m); }

    const seen = new Set();
    if (!title) for (const r of sim.rows) {
      seen.add(r.id); let o = this.obs.get(r.id); if (!o) this.obs.set(r.id, o = this.obstacle(r));
      if (o.fly) { o.position.y += 16 * w; o.position.z = r.z - 6; o.rotation.x -= 4 * w; o.rotation.z += 2 * w; } else o.position.z = r.z;
    }
    for (const [id, o] of this.obs) if (!seen.has(id)) { this.scene.remove(o); o.traverse(m => m.geometry?.dispose()); this.obs.delete(id); }

    // Landmarks roll past once per rival
    if (!title && !fighting) {
      if (!this.mark && (this.landmarkIn -= move) < 0) { this.mark = this.landmarks[['market', 'tunnel', 'bridge'][(this.round - 1) % 3]]; this.mark.position.z = -235 - this.mark.len / 2; this.mark.visible = true; }
    }
    if (this.mark) { const g = this.mark, half = g.len / 2; g.position.z += move; const inside = (o, d) => g.hides && Math.abs(o.position.z - g.position.z) < half + d; for (const sd of this.blocks) for (const m of sd) m.visible = !inside(m, m.d / 2 - 1); for (const m of [...this.props, ...this.lamps]) m.visible = !inside(m, 0); if (g.position.z - half > 60 || (title && !this.pin)) { g.visible = false; this.mark = null; this.landmarkIn = 900; for (const sd of this.blocks) for (const m of sd) m.visible = true; for (const m of [...this.props, ...this.lamps]) m.visible = true; } }
    if (fighting) for (const m of [...this.props, ...this.lamps]) { const off = m.position.x > 4 && Math.abs(m.position.z) < 18; if (off) { m.visible = false; m.off = true; } else if (m.off) { m.visible = true; m.off = false; } }      // nothing may block the fight camera
    else for (const m of [...this.props, ...this.lamps]) if (m.off) { m.visible = true; m.off = false; }
    // Attacks
    const A = title || fighting ? [] : sim.attacks, aimed = A.filter(a => a.kind !== 'oil'); this.case.visible = this.drone.visible = this.jet.visible = false; this.throwing = 0;
    this.marks.forEach((m, i) => { const a = aimed[i]; m.visible = !!a && (a.live || Math.sin(this.clock * 26) > -0.5); if (a) m.position.x = (a.lane - 1) * LANE; });
    for (const a of aimed) {
      const x = (a.lane - 1) * LANE, u = Math.min(1, 1 - a.t / a.full);
      if (a.kind === 'throw') { const p = Math.max(0, (u - 0.15) / 0.85); this.throwing = u < 0.3 ? 1 : 0; this.case.visible = true; this.case.position.set(this.rx + (x - this.rx) * p, 3 + Math.sin(p * Math.PI) * 4.5 - p * 1.8, this.rz * (1 - p)); this.case.rotation.set(p * 14, p * 9, 0); this.case.scale.setScalar(1.3 + (1 - p) * 1.6); }
      if (a.kind === 'spray') { const p = Math.min(1, u * 1.6), out = a.live ? Math.max(0, (-a.t - 1.1) / 0.4) : 0; this.drone.visible = true; this.drone.position.set(x + (1 - p) * 9 * (x > 0 ? 1 : -1), 6.3 + (1 - p) * 5 + out * 7, -2.6); this.drone.rotation.set(0.1, this.clock * 0.6, Math.sin(this.clock * 8) * 0.1); this.jet.visible = a.live && !out; this.jet.position.set(x, 2.9, -2.6); this.jet.scale.set(1 + Math.sin(this.clock * 40) * 0.14, 1, 1 + Math.cos(this.clock * 34) * 0.14); if (a.live && w && Math.random() < 0.5) this.burst(x, 0.4, -2, 1, 7); }
    }
    this.slicks = this.slicks || new Map(); const live = new Set();
    for (const a of A) if (a.kind === 'oil') { live.add(a.id); let o = this.slicks.get(a.id); if (!o) { o = new THREE.Group(); a.lanes.forEach((on, i) => { if (!on) return; for (const [n, c, y] of [[1.6, '#fff6df', 0.04], [1.45, INK, 0.06], [0.7, '#5b2fa8', 0.08]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(n, 9), mat(c)); m.rotation.x = -Math.PI / 2; m.scale.y = 1.5; o.add(at(m, (i - 1) * LANE + (c === '#5b2fa8' ? -0.4 : 0), y, c === '#5b2fa8' ? -0.4 : 0)); } }); this.scene.add(o); this.slicks.set(a.id, o); } o.position.z = a.z; }
    for (const [id, o] of this.slicks) if (!live.has(id)) { this.scene.remove(o); this.slicks.delete(id); }
    const held = new Set();
    if (!title) for (const i of sim.items) { held.add(i.id); let o = this.things.get(i.id); if (!o) this.things.set(i.id, o = this.thing(i)); o.position.z = i.z; o.position.y = 1.3 + Math.sin(this.clock * 5 + i.id) * 0.12; o.rotation.y = this.clock * 3.5; }
    for (const [id, o] of this.things) if (!held.has(id)) { this.scene.remove(o); o.traverse(m => m.geometry?.dispose()); this.things.delete(id); }
    const wet = !title && this.look.rain; for (const m of this.rain) { m.visible = !!wet; if (wet) { m.position.y -= 34 * w; m.position.z += move * 0.6; if (m.position.y < 0) { m.position.y += 14; m.position.x = this.hx + (Math.random() - 0.5) * 26; } if (m.position.z > 5) m.position.z -= 38; } if (wet && m.position.distanceTo(this.cam.position) < 4) m.visible = false; }
    this.post.uniforms.out_.value.forEach((c, i) => c.lerp(this.goal[i], ease(1.6)));
    const brawl = !title && (sim.mode === 'fight' || sim.mode === 'caught');

    this.swayT += dt; const h = this.hero, tx = title || brawl ? 0 : (sim.lane - 1) * LANE; const px = this.hx; this.hx += (tx - this.hx) * ease(15);
    this.lean = (this.lean ?? 0.3) + ((brawl ? (this.ko ? -0.05 : 0.12) : 0.26 + v * 0.0035) - (this.lean ?? 0.3)) * ease(8); run(h, this.phase, this.lean); if (brawl && v < 26) { const k = v / 26; h.legs.forEach(l => l.forEach(q => q.rotation.x *= k)); h.body.position.y = 1.3 + (h.body.position.y - 1.3) * k; } let y = 0;
    this.vaultT += w; const u = this.vaultT / 0.8;
    let spin = 0, ahead = 0; this.landT = (this.landT ?? 9) + w; h.legs.forEach(l => { l[0].rotation.z = 0; });
    if (u < 1 && this.trick && !brawl) {
      const arm = (i, f, bend, out = 0) => { h.arms[i][0].rotation.set(f, 0, out); h.arms[i][1].rotation.x = bend; }, leg = (i, f, bend, out = 0) => { h.legs[i][0].rotation.set(f, 0, out); h.legs[i][1].rotation.x = bend; };
      const p = this.trick.go(u, this.touch, this.dir, arm, leg); y = p.y; spin = p.spin || 0; ahead = (p.low || 0) * 2.6; h.body.rotation.x = -this.lean * (1 - bump(u)) * (1 - (p.low || 0)) + (p.x || 0); h.body.rotation.z = p.z || 0; h.body.position.y = 1.3 - (p.drop || 0);
      if (!this.stomped && u >= this.touch) { this.stomped = true; this.burst(this.hx, 2.8, 0, 8, 7); this.shake = Math.max(this.shake, 0.35); }
      if (p.low > 0.6 && Math.random() < 0.5) this.burst(this.hx, 0.2, 0.8, 1, 5);
    } else if (this.air) { this.air = false; this.landT = 0; h.body.rotation.y = 0; if (!brawl) this.burst(this.hx, 0.2, 0.3, 5, 5);
    } else h.body.rotation.z = -(this.hx - px) * 1.1;
    if (this.landT < 0.22 && !brawl) { const k = Math.sin(this.landT / 0.22 * Math.PI); h.body.position.y -= k * 0.32; h.body.rotation.x -= k * 0.25; }       // absorb the landing
    this.stumble = Math.max(0, this.stumble - w * 1.4); if (this.stumble) { h.body.rotation.x -= this.stumble * 0.7; h.body.rotation.z += Math.sin(this.clock * 30) * this.stumble * 0.35; }
    this.punchT += dt; this.recoil = Math.max(0, this.recoil - dt * 3); this.swing = Math.max(0, this.swing - dt * 2.5);
    if (brawl && !this.ko) {
      const p = Math.max(0, 1 - this.punchT / 0.2);
      h.arms.forEach((a, i) => { const k = i === this.arm ? p : 0; a[0].rotation.x = 0.75 + k * 1.15; a[1].rotation.x = 1.75 * (1 - k); }); h.body.rotation.x -= p * 0.2; h.body.rotation.y = (this.arm ? 1 : -1) * p * 0.5;
    } else h.body.rotation.y = spin || (u < 1 ? 0 : h.body.rotation.y * 0.8);
    this.moveT += dt; const mu = Math.min(1, this.moveT / 0.42), swing = Math.sin(mu * Math.PI);
    if (brawl && mu < 1) {
      const a = h.arms[1], l = h.legs[1];
      if (this.move === 'uppercut') { a[0].rotation.x = 0.4 + swing * 2.5; a[1].rotation.x = 0.7; y += swing * 0.9; h.body.rotation.x += swing * 0.35; }
      if (this.move === 'kick') { l[0].rotation.x = swing * 1.75; l[1].rotation.x = -0.15; h.body.rotation.x += swing * 0.6; y += swing * 0.35; }
      if (this.move === 'spin') { h.body.rotation.y = mu * Math.PI * 2; h.arms.forEach((q, i) => { q[0].rotation.z = i ? 1.5 : -1.5; q[1].rotation.x = 0; }); y += swing * 0.3; }
    }
    if (sim.surge > 0 && w) { if (Math.random() < 0.7) this.burst(this.hx, 1 + Math.random(), 0.8, 1, 4); }
    if (this.ko > 0.7) h.arms.forEach(a => { a[0].rotation.x = 3; a[1].rotation.x = 0.1; });
    if (this.swayT < 0.5) { const q = Math.sin(this.swayT / 0.5 * Math.PI); h.body.rotation.x += q * 0.9; h.body.position.y -= q * 0.35; }
    h.position.set(this.hx, y, this.swayT < 0.5 ? Math.sin(this.swayT / 0.5 * Math.PI) * 0.7 : -ahead);
    // Afterimages: where you were a few frames ago
    this.trail.unshift([this.hx, y]); this.trail.length = Math.min(this.trail.length, 14);
    this.ghosts.forEach((g, i) => {
      const [gx, gy] = this.trail[Math.min(this.trail.length - 1, 2 + i * 3)], fast = sim.surge > 0 ? (i % 2 ? -1 : 1) * (0.5 + i * 0.35) : 0, off = Math.abs(gx - this.hx) + Math.abs(gy - y);
      g.visible = !title && !brawl && (off > 0.35 || !!fast); if (!g.visible) return;
      g.position.set(gx + fast, gy, -0.35 - i * 0.3); g.body.position.copy(h.body.position); g.body.rotation.copy(h.body.rotation);
      for (const k of ['arms', 'legs']) g[k].forEach((l, j) => l.forEach((q, m) => q.rotation.copy(h[k][j][m].rotation)));
    });
    const neck = new THREE.Vector3(0, 1.0, 0.2).applyEuler(h.body.rotation).add(new THREE.Vector3(this.hx, y + h.body.position.y, h.position.z));
    this.scarf.forEach((tail, k) => tail.forEach((m, i) => { const n = i + 0.6, wave = Math.sin(this.clock * 13 - i * 0.9 + k * 2) * 0.05 * n; m.position.set(neck.x - n * (title ? -(this.shot.scarf || -0.08) : 0.3 + v * 0.0012) - (this.hx - px) * n * 0.8, neck.y + 0.04 + n * (0.1 - k * 0.11) + wave, neck.z + 0.12 + n * ((title && !this.shot.scarf) || this.ko ? 0.34 : 0.1)); m.rotation.set(0, this.ko || (title && !this.shot.scarf) ? -0.25 : title ? 1.15 : -1.15, (k ? -0.1 : 0.2) + wave); }));

    const rv = this.rival, z = title ? this.shot.rival : brawl ? -2.3 - (this.rival.size - 1) * 1.4 : sim.rivalZ, on = title || sim.mode !== 'lost';
    this.rz = this.rz === undefined || title ? z : this.rz + (z - this.rz) * ease(10);
    this.rx += ((title ? 0.15 : brawl ? 0 : sim.rivalLane - 1) * LANE - this.rx) * ease(6);
    const ry = sim.rivalJump > 0 ? 4.6 * Math.sin(Math.PI * (1 - sim.rivalJump / 0.8)) : 0;
    rv.visible = this.arrow.visible = on; rv.position.set(this.rx, ry + 0.1, this.rz); rv.rotation.z = Math.sin(this.clock * 3) * 0.06;
    rv.body.position.y = 1.8; rv.body.rotation.x = -0.35; rv.legs.forEach((l, i) => { l[0].rotation.x = 0.7 + i * 0.4; l[1].rotation.x = -0.9 - i * 0.2; }); rv.arms.forEach(a => { a[0].rotation.x = 1.3; a[1].rotation.x = 0.3; }); if (this.throwing) rv.arms[1][0].rotation.x = 3;
    this.turn = (this.turn || 0) + ((brawl ? Math.PI : 0) - (this.turn || 0)) * ease(9); rv.body.rotation.y = this.turn; rv.body.rotation.z = 0;
    if (brawl) {       // he faces you, guards, and swings the Spark when you miss
      rv.body.rotation.x = -0.1 + this.recoil * 0.75; rv.head.rotation.x = this.recoil * 0.6; rv.position.z -= this.recoil * 0.5;
      rv.arms.forEach((a, i) => { const k = i ? Math.sin(Math.min(1, this.swing) * Math.PI) : 0; a[0].rotation.x = 1.0 + k * 0.9; a[1].rotation.x = 1.5 * (1 - k); }); rv.body.rotation.x -= Math.sin(this.swing * Math.PI) * 0.4;
    } else rv.head.rotation.x = 0;
    if (this.ko) {     // knocked off his ride and into one of four endings, while the Spark drops into your hands
      const k = this.ko += dt, S = this.end === 'star', e = this.ends[this.end]; if (!S) e.position.z += move;
      const f = Math.min(1, k / (S ? 1.15 : 0.85)), hop = Math.sin(f * Math.PI), to = S ? [-8, 9.5, -13] : this.end === 'sign' ? [-8.2, 5.2, -5.4] : this.end === 'bin' ? [-7.2, 0.4, -5.4] : [-6.8, 0.7, -5.4];
      rv.body.position.set(0, 1.5, 0); rv.position.set(this.rx + (to[0] - this.rx) * f, (S ? to[1] * f : to[1] * f + hop * 3.4), this.rz + (to[2] - this.rz) * f); rv.ride.visible = k < 0.8; rv.ride.position.set(k * 3 - (rv.position.x - this.rx), Math.max(0, k * 5 - k * k * 7) - rv.position.y, -(rv.position.z - this.rz) - k * 3); rv.ride.rotation.set(k * 3, 0, k * 5);
      if (f < 1) { rv.body.rotation.x = k * 13; rv.body.rotation.y = this.turn; if (S) rv.scale.setScalar(this.rival.size * (1 - f * 0.9)); }
      else if (!this.landed) { this.landed = true; this.shake = 0.7; if (this.end === 'stand') this.burst(-6.4, 1.6, -5, 40, 13); if (this.end === 'sign') this.burst(-7.6, 6.6, -5, 20, 9); if (this.end === 'bin') this.burst(-6.8, 2.4, -5, 12, 7); if (S) { this.ends.star.visible = true; this.ends.star.position.set(...to); } this.onLand?.(this.end); }
      if (f === 1) {
        rv.body.rotation.x = this.end === 'stand' ? 0.5 : 0; rv.body.rotation.y = this.end === 'sign' ? -Math.PI / 2 : this.end === 'stand' ? -1.9 : this.turn;
        if (this.end === 'sign') { rv.arms.forEach((a, i) => { a[0].rotation.set(0, 0, i ? 2.3 : -2.3); a[1].rotation.x = 0; }); rv.legs.forEach((l, i) => { l[0].rotation.set(0, 0, i ? 0.6 : -0.6); l[1].rotation.x = 0; }); rv.position.y -= Math.max(0, k - 1.7) ** 2 * 1.6; }
        if (this.end === 'bin') { const d = Math.min(1, (k - 0.85) / 0.22); this.ends.lid.rotation.z = 1.9 * (1 - d) + (d === 1 ? Math.max(0, 0.25 - (k - 1.07)) * Math.abs(Math.sin(k * 20)) : 0); if (d > 0.7) rv.visible = false; }
        if (S) { rv.visible = false; const q = Math.max(0, 1 - Math.abs(k - 1.4) / 0.35); this.ends.star.scale.setScalar(q * 1.6 + 0.001); this.ends.star.rotation.z = k * 2; }
        if (this.end === 'stand') this.stars.forEach((m, i) => { m.visible = true; const a = this.clock * 7 + i * 2.1; m.position.set(rv.position.x + Math.cos(a) * 0.75, rv.position.y + 3.5, rv.position.z + Math.sin(a) * 0.75); });
      }
      const q = Math.min(1, k / 0.85); this.loot.position.set(this.hx + (1 - q) * 0.2, 2.6 + Math.sin(q * Math.PI) * 1.1 + q * 1.2, -2.2 * (1 - q)); this.loot.rotation.set(q * 6.28, q * 12.56 + (q === 1 ? k * 2.5 : 0), 0); this.loot.scale.setScalar(1 + q * 0.35);
    } else { rv.body.position.x = rv.body.position.z = 0; rv.ride.rotation.set(0, 0, 0); rv.ride.position.set(0, 0, 0); }
    this.dizzy = Math.max(0, this.dizzy - dt); this.stars.forEach((m, i) => { if (this.ko && this.landed && this.end === 'stand') return; m.visible = brawl && this.dizzy > 0 && !this.ko; const a = this.clock * 7 + i * 2.1; m.position.set(this.rx + Math.cos(a) * 0.75, 4.15 + Math.sin(a * 2) * 0.08, rv.position.z + Math.sin(a) * 0.75); m.rotation.y = a; });
    this.arrow.position.set(this.rx, ry + 5 - this.rz * 0.02 + Math.sin(this.clock * 6) * 0.25, this.rz); this.arrow.scale.setScalar(1 - this.rz * 0.012); this.arrow.visible = on && !title && !brawl;
    [[this.hx, y, h.position.z], [this.rx, ry, this.rz]].forEach(([x, j, q], i) => { const m = this.shadows[i]; m.position.set(x, 0.05, q); m.scale.set(1 - j * 0.1, 0.6 - j * 0.05, 1); m.visible = i ? on : true; });

    if (y < 0.1 && w && Math.random() < 0.12) this.burst(this.hx, 0.15, 0.6, 1, 3);
    for (const b of this.bits) if (b.life > 0) { b.life -= w; b.position.addScaledVector(b.v, w); b.v.y -= 26 * w; b.position.z += move * 0.5; b.rotation.x += 9 * w; if (b.position.y < 0.1) { b.position.y = 0.1; b.v.y *= -0.4; } if (b.life <= 0) b.visible = false; }
    this.lines.forEach((m, i) => { m.position.z += move * 1.7; if (m.position.z > 8) m.position.z -= 100; m.visible = !brawl && v > 56 + i * 2; m.scale.z = 0.4 + v / 60; });

    this.slow += ((state === 'play' && sim.mode === 'slow' ? 1 : 0) - this.slow) * ease(14); this.post.uniforms.slow.value = this.slow;
    this.shake = Math.max(0, this.shake - dt * 2.2); const sh = this.calm.matches ? 0 : this.shake * this.shake * 0.5;
    const c = this.cam, wide = innerWidth > innerHeight * 1.05;
    const f = title ? -14 : (brawl ? -8 : Math.max(0, v - 44) * 0.34) - this.slow * 7; this.fov = title ? f : this.fov + (f - this.fov) * ease(5);
    c.fov = this.baseFov + this.fov; c.updateProjectionMatrix();
    this.zoom = Math.max(0, this.zoom - dt * 2.4); this.flash = Math.max(0, this.flash - dt * 4.5);
    const jx = (Math.random() - 0.5) * sh, jy = (Math.random() - 0.5) * sh;
    if (title) {
      const t = this.shotT / SHOT_TIME, s = this.shot, side = wide ? 1 : 0;
      c.position.set(...s.from).lerp(new THREE.Vector3(...s.to), t); const l = new THREE.Vector3(...(side ? s.look : s.tall)); c.lookAt(l);
    } else {
      c.position.set(this.hx * 0.62 + jx, 4.5 + y * 0.22 + jy, 7.6); c.lookAt(this.hx * 0.72, 1.9 + y * 0.25, -13);
      this.side += ((brawl ? 1 : 0) - this.side) * ease(brawl ? 5 : 4);
      if (this.side > 0.002) {        // swing round to the side for the fight, then in front for the K.O.
        const e = this.side * this.side * (3 - 2 * this.side), big = this.rival.size > 1 ? this.rival.size - 1 : 0, back = (wide ? 6.6 : 8.6) + big * 6 - this.zoom * 1.5, k = this.ko ? Math.min(1, Math.max(0, this.ko - 1.75) / 0.9) : 0, watch = this.ko ? Math.min(1, this.ko / 0.5) * (1 - k) : 0, turn = 0.27 - Math.sin(this.clock * 0.7) * 0.12 - k * k * (3 - 2 * k) * 1.25;
        const p = new THREE.Vector3(Math.cos(turn) * (back + watch * 1.6), 2.5 - k * 1.1 + jy * 0.7, Math.sin(turn) * back), l = new THREE.Vector3(0, 2.75 + big * 3 * (1 - k) + k * 0.35 + watch * 0.5, -1.1 + k * 1.1 - watch * 1.5);
        c.position.lerp(p, e); c.lookAt(new THREE.Vector3(this.hx * 0.72, 1.9, -13).lerp(l, Math.min(1, e * 1.4)));
      }
    }
    // The sun sits at the far end of the street; put a copy of the sky behind you when the camera turns round.
    const aim = c.getWorldDirection(new THREE.Vector3()), front = aim.z > 0.15; this.sky.position.set(c.position.x, 56, front ? 260 : -260); this.sky.rotation.y = front ? Math.PI : 0;
    const flat = new THREE.Vector3(aim.x, 0, aim.z).normalize().multiplyScalar(900).add(c.position); flat.project(c);
    const U = this.post.uniforms; U.hor.value = flat.y * 0.5 + 0.5; U.time.value = this.clock; U.hit.value = this.flash; this.wetness = (this.wetness ?? 0) + ((this.look.wet || 0) - (this.wetness ?? 0)) * ease(1.6); U.wet.value = this.wetness;
    const menu = title ? 1 : 0; U.shade.value.set(wide ? menu * 1.1 : 0, wide ? 0 : menu * 1.25);
    this.fadeTo = this.fadeTo || 0; const cut = title ? Math.max(0, 1 - Math.min(this.shotT, SHOT_TIME - this.shotT) / 0.35) : 0; this.dim = Math.max(0, (this.dim || 0) - dt * 2.6); U.fade.value = Math.max(cut, this.dim);
    this.r.setRenderTarget(this.rt); this.r.render(this.scene, c); this.r.setRenderTarget(null); this.r.render(this.quad, this.qc);
  }
}
