// The origin comic: two pages of four panels. Each panel is a small 3D scene in the game's own style, drawn with the game's palette.
import * as V from './view.js';
const { THREE, box, at, bake, person, PALETTE } = V, INK = '#1d1530';

// Panels in reading order. say: speech, [who side, text]. area: where it sits on a wide page.
const PANELS = [
  { page: 0, area: '1/1/2/8', cap: 'Monday.', say: [['l', 'So what is your <i>lower</i> purpose?'], ['r', 'A drone. Spraying something awful on everyone who doubted us.']], note: 'Karp reference', hold: 5.2 },
  { page: 0, area: '1/8/2/13', cap: 'He was probably joking.', say: [['r', 'On it.']], hold: 2.8 },
  { page: 0, area: '2/1/3/6', cap: 'The whole office loved my drone. Almost.', hold: 3.4 },
  { page: 0, area: '2/6/3/13', cap: 'One last plug.', zap: 1.5, hold: 3.4 },
  { page: 1, area: '1/1/2/7', cap: 'I woke up fired.', say: [['r', 'Take your box and get out.']], hold: 3.4 },
  { page: 1, area: '1/7/2/13', cap: 'Then the box broke.', say: [['r', '...huh.']], late: 1.5, hold: 4 },
  { page: 1, area: '2/1/3/7', cap: "RIVAL took the Spark. My drone's brain.", say: [['r', 'RIVAL!']], hold: 3.4 },
  { page: 1, area: '2/7/3/13', cap: 'So I went to get it back.', hold: 3 }];

const OFFICE = { suit: '#fff6df', dark: '#8a7f98', trim: INK, band: '#c98d52', glove: '#c98d52', shade: INK, eye: INK, skin: '#a84f5f', tie: '#ff8427', face: '#c98d52', legs: '#54407a' };
const worker = (o = {}) => { const p = person({ ...OFFICE, ...o }), hair = new THREE.Group(); hair.add(at(box(0.64, 0.2, 0.62, o.hair || '#332750', o.hair || '#332750', o.hair || '#332750', INK, 0.04), 0, 0.34, 0.02)); p.head.add(bake(hair)); p.arms.forEach((a, i) => { a[0].rotation.set(0.1, 0, i ? 0.12 : -0.12); a[1].rotation.x = 0.25; }); return p; };
const BRENT = { suit: '#8fd14f', dark: '#4f8f3a', tie: INK, hair: '#c98d52' };
const set = (...parts) => { const g = new THREE.Group(); parts.forEach(p => g.add(p)); return bake(g); };
const B = (w, h, d, c, x, y, z, side = c, line = INK) => at(box(w, h, d, c, side, c, line, 0.05), x, y, z);
const drone = () => { const g = new THREE.Group(); g.add(B(1.3, 0.5, 1.1, '#8a7f98', 0, 0, 0, '#54407a'), B(0.55, 0.6, 0.55, '#ffd166', 0, -0.5, 0, '#c98d52'), B(0.3, 0.3, 0.1, '#d9434e', 0, 0, 0.58)); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(B(0.9, 0.08, 0.9, INK, x * 0.9, 0.35, z * 0.8)); return bake(g); };
const spark = () => set(B(0.92, 0.62, 0.5, '#ffd166', 0, 0, 0, '#c98d52'), at(box(0.14, 0.14, 0.54, '#1fb5a5', '#1fb5a5', '#1fb5a5'), 0.28, -0.14, 0));
const room = (wall, floor, extra = []) => set(B(30, 14, 0.2, wall, 0, 7, -4, wall, null), B(30, 0.2, 16, floor, 0, -0.1, 2, floor, null), ...extra);
const blinds = (x, lit = '#f2a65a') => [B(5, 4, 0.1, lit, x, 4.6, -3.85), ...[0, 1, 2, 3, 4].map(i => B(5, 0.18, 0.14, '#8a3f5c', x, 3 + i * 0.8, -3.8, '#8a3f5c', null))];

// Each scene returns { scene, eye, look, fov, move(t) }
const SCENES = [
  () => {           // the interview
    const s = new THREE.Scene(), a = worker({ suit: '#6b3a6e', dark: '#3b2a5c', tie: '#ffd166', hair: '#8a7f98' }), b = worker({ suit: '#332750', dark: INK, tie: '#d9434e', hair: '#fff6df' });
    s.background = new THREE.Color('#433366'); s.add(room('#433366', '#6b3a6e', [B(9, 4.4, 0.2, '#3b2a5c', 0, 4.4, -3.7), ...[-3, -1.4, 0.2, 1.8, 3.2].map((x, i) => B(0.9, 1 + (i * 7 % 4) * 0.6, 0.1, i % 2 ? '#e2795a' : '#c9665f', x, 2.6 + (i * 7 % 4) * 0.3, -3.5, '#8a3f5c', null)), B(4.6, 0.25, 1.6, '#c98d52', 0, 1.3, 0.6, '#8a3f5c'), B(0.3, 1.2, 0.3, INK, 0, 0.6, 0.6)]));
    for (const [p, x, r] of [[a, -2.5, -2.2], [b, 2.5, 2.2]]) { p.position.set(x, 0.1, 0); p.rotation.y = r; p.legs.forEach(l => { l[0].rotation.x = 1.5; l[1].rotation.x = -1.5; }); s.add(p, set(B(1.3, 0.3, 1.3, '#a84f5f', x, 0.95, 0), B(0.3, 1.9, 1.3, '#a84f5f', x * 1.24, 1.7, 0))); }
    return { scene: s, eye: [0, 2.7, 7.4], look: [0, 1.75, 0], fov: 42, move: t => { a.head.rotation.y = Math.sin(t * 1.3) * 0.1; const g = Math.max(0, Math.sin(t * 2.2)); b.arms[0][0].rotation.x = 0.5 + g * 1.3; b.arms[0][1].rotation.x = 0.8; b.head.rotation.x = -g * 0.12; } };
  },
  () => {           // building it
    const s = new THREE.Scene(), h = worker(), d = drone(), bits = [0, 1, 2, 3, 4].map(i => { const m = box(0.1, 0.1, 0.1, '#ffe9a8', '#ffd166', '#ffd166'); s.add(m); return m; }); s.background = new THREE.Color('#332750');
    s.add(room('#332750', '#433366', [...blinds(-3, '#3b2a5c'), B(6, 0.3, 2, '#c98d52', 0.6, 1.7, 1, '#8a3f5c'), B(0.3, 1.6, 0.3, INK, -2, 0.8, 1), B(0.3, 1.6, 0.3, INK, 3.2, 0.8, 1), B(0.5, 0.6, 0.5, '#d9434e', 3, 2.15, 1.2)])); h.position.set(-1.5, 0.25, -0.6); h.rotation.y = -2.3; d.position.set(1, 2.9, 1); s.add(h, d);
    return { scene: s, eye: [0.4, 3.5, 6.6], look: [0, 2.6, 0], fov: 40, move: t => { h.arms[0][0].rotation.x = 1.25 + Math.sin(t * 11) * 0.12; h.arms[0][1].rotation.x = 0.3; h.arms[1][0].rotation.x = 1.1; h.head.rotation.x = -0.2; d.rotation.y = 0.5; bits.forEach((m, i) => { const k = (t * 2.4 + i * 0.2) % 1; m.position.set(0.1 + (i - 2) * 0.35 * k * 2, 2.9 + Math.sin(k * 3) * 0.7, 1.4 + k * 0.5); m.scale.setScalar(1.3 - k); }); } };
  },
  () => {           // the office cheers, one man does not
    const s = new THREE.Scene(), d = drone(), crowd = [], brent = worker(BRENT); s.background = new THREE.Color('#8a3f5c'); s.add(room('#8a3f5c', '#6b3a6e', [...blinds(-3.4), ...blinds(3.4)]));
    [[-3.1, 0.2, '#ee6ca8', '#a8447c'], [-1.5, -0.7, '#3f8fe8', '#2a5fae'], [0.1, 0.1, '#fff6df', '#8a7f98']].forEach(([x, z, c, k], i) => { const p = worker({ suit: c, dark: k, tie: INK, hair: ['#332750', '#8a3f5c', '#c98d52'][i] }); p.position.set(x, 0, z); p.rotation.y = Math.PI + 0.3; crowd.push(p); s.add(p); });
    brent.position.set(2.7, 0, 1.5); brent.rotation.y = Math.PI - 0.25; const cup = set(B(0.26, 0.34, 0.26, '#fff6df', 0, 0, 0, '#8a7f98')); brent.arms[1][1].add(at(cup, 0, -0.5, -0.12)); s.add(brent, d);
    return { scene: s, eye: [0.4, 2.7, 8.4], look: [0, 2.2, 0], fov: 40, move: t => { crowd.forEach((p, i) => { p.position.y = Math.abs(Math.sin(t * 5 + i)) * 0.35; p.arms.forEach((a, j) => { a[0].rotation.set(2.7 + Math.sin(t * 9 + i + j) * 0.25, 0, j ? 0.3 : -0.3); }); }); d.position.set(-1.4, 5.1 + Math.sin(t * 2) * 0.15, -0.6); d.rotation.y = t * 0.6; brent.arms[1][0].rotation.x = 0.9; brent.arms[1][1].rotation.x = 1.3; cup.scale.set(1 - 0.35 * Math.min(1, t / 1.4), 1 - 0.55 * Math.min(1, t / 1.4), 1); brent.head.rotation.x = -0.18; } };
  },
  () => {           // zap
    const s = new THREE.Scene(), h = worker(), d = drone(), rays = [], drip = box(0.16, 0.3, 0.16, '#ffd166', '#ffd166', '#ffd166'); s.background = new THREE.Color(INK); const night = room('#332750', '#3b2a5c', [B(3, 0.3, 2, '#c98d52', 1.9, 1.3, 0.4, '#8a3f5c'), B(0.8, 1.2, 0.12, '#8a7f98', -3.6, 2.6, -3.7)]); s.add(night); h.position.set(-1.2, 0, 0); h.rotation.y = -1.9; d.position.set(2, 2.5, 0.4); s.add(h, d, drip);
    for (let i = 0; i < 12; i++) { const g = new THREE.Group(), a = i / 12 * Math.PI * 2; for (let k = 0; k < 4; k++) g.add(at(box(0.9, 0.2, 0.1, '#fff6df', '#ffd166', k % 2 ? '#ffd166' : '#fff6df'), 1 + k * 0.85, (k % 2 ? 0.24 : -0.24), 0)); g.children.forEach((m, k) => m.rotation.z = k % 2 ? 0.6 : -0.6); g.rotation.z = a; g.position.set(0.4, 2.3, 0.9); bake(g); g.visible = false; rays.push(g); s.add(g); }
    return { scene: s, eye: [0.3, 2.5, 7], look: [0.3, 2.2, 0], fov: 42, move: t => { const z = t > 1.5; h.arms.forEach((a, i) => { a[0].rotation.set(z ? 1.5 + Math.sin(t * 50 + i) * 0.5 : 0.7 + Math.min(1, t) * 0.8, 0, z ? (i ? 1 : -1) * 1.1 : 0); a[1].rotation.x = 0.1; }); h.legs.forEach((l, i) => l[0].rotation.z = z ? (i ? 0.5 : -0.5) : 0); h.position.y = z ? 0.5 : 0; h.rotation.y = z ? Math.PI : -1.9; const q = t * 1.3 % 1; drip.position.set(2, 1.75 - q * 0.2, 1.5); drip.visible = !z; rays.forEach((g, i) => { g.visible = z && (Math.floor(t * 9) + i) % 3 !== 0; g.scale.setScalar(1 + (i % 3) * 0.2); }); s.background.set(z && t < 1.62 ? '#fff6df' : z ? '#1fb5a5' : INK); night.visible = !z; } };
  },
  () => {           // looking up at the boss and security
    const s = new THREE.Scene(), boss = worker({ suit: '#332750', dark: INK, tie: '#d9434e', hair: '#fff6df' }), c1 = worker({ suit: '#3f8fe8', dark: '#2a5fae', tie: INK, hair: '#2a5fae' }), c2 = worker({ suit: '#3f8fe8', dark: '#2a5fae', tie: INK, hair: '#2a5fae' }), arm = new THREE.Group(); s.background = new THREE.Color('#c9665f');
    s.add(set(B(40, 0.2, 40, '#c9665f', 0, 9, 0, '#c9665f', null), B(3.4, 0.1, 1.2, '#fff6df', -3.6, 8.8, -2), B(3.4, 0.1, 1.2, '#fff6df', 3.6, 8.8, -2)), arm); [[boss, 0, -0.8], [c1, -2.2, -0.3], [c2, 2.2, -0.3]].forEach(([p, x, z]) => { p.position.set(x, 0, z); p.rotation.y = Math.PI + x * 0.16; p.body.rotation.x = -0.3; s.add(p); });
    return { scene: s, eye: [0, 0.45, 3.4], look: [0, 2.9, -1], fov: 58, move: t => { boss.arms[0][0].rotation.set(1.5 + Math.sin(t * 7) * 0.12, 0, 0); boss.arms[0][1].rotation.x = 0; [c1, c2].forEach((p, i) => { p.arms.forEach((a, j) => { a[0].rotation.set(0.5, 0, j ? 0.6 : -0.6); a[1].rotation.x = 1.7; }); p.head.rotation.z = Math.sin(t * 1.5 + i * 2) * 0.07; }); } };
  },
  () => {           // the box breaks and time stops
    const s = new THREE.Scene(), h = worker(), carton = new THREE.Group(), stuff = []; s.background = new THREE.Color('#6b3a6e'); s.add(room('#6b3a6e', '#433366', [...blinds(4), B(2.6, 5, 0.2, '#54407a', -3.4, 2.5, -3.8), B(0.2, 0.2, 0.2, '#ffd166', -2.5, 2.4, -3.6)])); h.position.set(0, 0, -0.5); h.rotation.y = Math.PI + 0.35; h.arms.forEach((a, i) => { a[0].rotation.set(0.85, 0, 0); a[1].rotation.x = 0.45; });
    carton.add(B(1.7, 1, 0.1, '#c98d52', 0, 0, 0.55, '#8a3f5c'), B(1.7, 1, 0.1, '#c98d52', 0, 0, -0.55), B(0.1, 1, 1.1, '#c98d52', -0.85, 0, 0), B(0.1, 1, 1.1, '#c98d52', 0.85, 0, 0), at(box(0.9, 0.12, 0.04, '#fff6df', '#fff6df', '#fff6df'), 0, 0.1, 0.63)); bake(carton); carton.position.set(0.3, 1.72, 0.75); carton.rotation.y = 0.35; s.add(h, carton);
    const add = (g, x, y, z, r) => { g.home = [x, y, z, r]; stuff.push(g); s.add(g); };
    add(set(B(0.36, 0.42, 0.36, '#fff6df', 0, 0, 0, '#8a7f98'), B(0.16, 0.24, 0.1, '#fff6df', 0.27, 0, 0)), -0.35, 1.05, 1.1, 0.9); add(set(B(0.4, 0.34, 0.4, '#a84f5f', 0, 0, 0), B(0.5, 0.44, 0.5, '#4f8f3a', 0, 0.4, 0, '#4f8f3a')), 0.75, 0.95, 1, -0.6); add(set(B(0.62, 0.5, 0.08, '#ffd166', 0, 0, 0), at(box(0.44, 0.32, 0.1, '#3f8fe8', '#3f8fe8', '#3f8fe8'), 0, 0, 0)), 0.15, 0.6, 1.5, 0.5); add(set(B(0.5, 0.12, 0.3, '#d9434e', 0, 0, 0)), 1.15, 1.35, 1.3, 1.2);
    for (let i = 0; i < 6; i++) add(set(B(0.5, 0.02, 0.4, '#fff6df', 0, 0, 0, '#fff6df', null)), -1.6 + i * 0.75, 1.1 + (i * 5 % 4) * 0.5, 1.1 + (i % 2) * 0.6, i * 0.9);
    return { scene: s, eye: [0.3, 2, 6.2], look: [0.2, 1.7, 0], fov: 41, move: t => { const f = Math.min(1, t / 0.5), k = 1 - (1 - f) ** 3; stuff.forEach((g, i) => { const [x, y, z, r] = g.home; g.position.set(0.25 + (x * 1.35 - 0.25) * k, 1.6 + (y * 0.86 - 1.6) * k + Math.sin(t * 0.9 + i) * 0.03, 0.7 + (z - 0.7) * k); g.rotation.set(r * k + t * 0.04, r * 1.7 * k, r * 0.7 * k); }); h.head.rotation.x = -0.35 * Math.min(1, Math.max(0, t - 0.8) * 2); h.head.rotation.y = 0; } };
  },
  () => {           // Brent rides off with the Spark
    const s = new THREE.Scene(), b = person({ suit: '#8fd14f', dark: '#4f8f3a', trim: INK, band: INK, glove: '#332750', shade: INK, eye: '#fff6df', skin: '#c98d52' }), ride = set(B(0.6, 0.18, 2.3, '#fff6df', 0, 0.42, 0, '#8a7f98'), B(0.16, 1.4, 0.16, INK, 0, 1.1, -1.05), B(1.1, 0.14, 0.14, INK, 0, 1.8, -1), B(0.22, 0.5, 0.5, INK, 0, 0.25, 0.95), B(0.22, 0.5, 0.5, INK, 0, 0.25, -0.95)), g = new THREE.Group(), sp = spark(), lines = []; s.background = new THREE.Color('#e2795a');
    s.add(set(B(60, 0.2, 14, '#3f3a56', 0, -0.1, 0, '#3f3a56', null), B(60, 0.3, 3, '#8a7f98', 0, 0, -5, '#8a7f98', null), ...Array.from({ length: 9 }, (_, i) => B(4.6, 6 + (i * 7 % 5), 2, i % 2 ? '#6b3a6e' : '#8a3f5c', -20 + i * 5, 3 + (i * 7 % 5) / 2, -8, '#54407a', null)))); b.body.position.y = 1.8; b.body.rotation.x = -0.35; b.legs.forEach((l, i) => { l[0].rotation.x = 0.7 + i * 0.4; l[1].rotation.x = -0.9; }); b.arms.forEach(a => { a[0].rotation.x = 1.3; a[1].rotation.x = 0.3; }); sp.position.set(0, 0.75, 0.6); b.body.add(sp); g.add(b, ride); g.rotation.y = -Math.PI / 2 - 0.25; s.add(g);
    for (let i = 0; i < 9; i++) { const m = box(3, 0.07, 0.07, '#fff6df', '#fff6df', '#fff6df'); s.add(m); lines.push(m); }
    return { scene: s, eye: [0, 2.3, 7], look: [0, 2, 0], fov: 44, move: t => { g.position.set(0.3 + Math.sin(t * 2) * 0.25, Math.abs(Math.sin(t * 16)) * 0.06, 0); b.head.rotation.y = 1.9 * Math.min(1, t); lines.forEach((m, i) => m.position.set(7 - ((t * 16 + i * 3.7) % 16), 0.5 + (i * 5 % 9) * 0.5, -1 + (i % 3) * 1.4)); } };
  },
  () => {           // suit on, running at you
    const s = new THREE.Scene(), h = person({ suit: '#1fb5a5', dark: '#127a7c', trim: '#ff8427', band: '#fff6df', glove: '#fff6df', shade: '#8a7f98', eye: INK, skin: '#c98d52', tie: '#ff8427' }), tails = [], dash = []; s.background = new THREE.Color('#e2795a'); const sun = new THREE.Mesh(new THREE.CircleGeometry(4.6, 24), new THREE.MeshBasicMaterial({ color: '#ffd166' })); s.add(at(sun, 0, 3.4, -30));
    const road = []; for (const k of [-1, 1]) for (let i = 0; i < 8; i++) road.push(B(6, 9 + (i * 5 % 7), 4.6, k < 0 ? '#54407a' : '#8a3f5c', k * 8, 4.5 + (i * 5 % 7) / 2, -4 - i * 5, k < 0 ? '#433366' : '#6b3a6e', null)); s.add(set(B(60, 0.2, 70, '#3f3a56', 0, -0.1, -20, '#3f3a56', null), ...road)); s.add(h); h.rotation.y = Math.PI;
    for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const m = box(0.3, 0.22, 0.42, '#ff8427', '#ff8427', '#ff8427', INK, 0.045); m.k = k; m.i = i; tails.push(m); s.add(m); } for (let i = 0; i < 8; i++) { const m = box(0.22, 0.03, 2, '#fff6df', '#fff6df', '#fff6df'); dash.push(m); s.add(m); }
    return { scene: s, eye: [1.1, 0.9, 4.9], look: [0, 1.85, 0], fov: 44, move: t => { V.run(h, t * 13, 0.3); tails.forEach(m => { const n = m.i + 0.6, w = Math.sin(t * 13 - m.i * 0.9 + m.k * 2) * 0.05 * n; m.position.set(-n * 0.2, 2.45 + n * (0.1 - m.k * 0.1) + w, -0.25 - n * 0.33); }); dash.forEach((m, i) => m.position.set(i % 2 ? 2 : -2, 0.02, ((t * 26 + i * 5) % 40) - 34)); } };
  }];

export class Story {
  constructor(root, names, calm, sound) {
    this.root = root; this.calm = calm; this.sound = sound; this.names = names; this.busy = false;
    root.innerHTML = '<div class="page"></div><div class="bar"><button class="go box" data-skip>Skip</button><span><button class="go box" data-back>Back</button><button class="go main box" data-next>Next</button></span></div>';
    root.querySelector('[data-skip]').onclick = () => this.end(); root.querySelector('[data-next]').onclick = () => this.next(); root.querySelector('[data-back]').onclick = () => this.back();
  }
  setup() {
    if (this.r) return; const c = this.c = document.createElement('canvas'); c.width = 480; c.height = 300;
    this.r = new THREE.WebGLRenderer({ canvas: c, antialias: false, preserveDrawingBuffer: true }); this.r.setPixelRatio(1); this.r.setSize(480, 300, false); this.r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.rt = new THREE.WebGLRenderTarget(480, 300, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.cam = new THREE.PerspectiveCamera(42, 1, 0.1, 100); this.quad = new THREE.Scene(); this.qc = new THREE.Camera();
    const pal = PALETTE.map(k => { const q = new THREE.Color(k); return new THREE.Vector3(q.r, q.g, q.b); }), m = new THREE.ShaderMaterial({ uniforms: { map: { value: this.rt.texture }, pal: { value: pal } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D map;uniform vec3 pal[${pal.length}];varying vec2 u;void main(){vec3 c=texture2D(map,u).rgb,o=pal[0];float d=9.;for(int i=0;i<${pal.length};i++){vec3 q=pal[i]-c;float k=dot(q,q);if(k<d){d=k;o=pal[i];}}gl_FragColor=vec4(o,1.);}`, depthTest: false }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; this.quad.add(q);
    this.sets = SCENES.map(f => f());
  }
  play(done) { this.setup(); this.done = done; this.busy = true; this.i = -1; this.list = []; this.page = -1; this.auto = true; this.root.hidden = false; this.go(0); this.root.querySelector('[data-next]').focus(); }
  show(page) {
    this.page = page; const el = this.root.querySelector('.page'); el.textContent = ''; this.list = PANELS.map((p, i) => ({ ...p, i })).filter(p => p.page === page);
    for (const p of this.list) {
      const d = p.el = document.createElement('figure'); d.style.gridArea = p.area; const text = s => s.replace(/RIVAL/g, m => m), name = this.names.rival;
      const cap = p.cap.replace('RIVAL', name), say = (p.say || []).map(([k, s]) => `<q class="${k}${p.late ? ' wait' : ''}">${s.replace('RIVAL', name.toUpperCase())}${p.note && k === 'r' ? `<aside>${p.note}<svg viewBox="0 0 13 18" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 0h5v9h4v3h-2v2h-2v2h-1v2h-3v-2h-1v-2h-2v-2h-2v-3h4z"/></svg></aside>` : ''}</q>`).join('');
      d.innerHTML = `<canvas></canvas>${say}${p.zap ? '<strong>ZAP!</strong>' : ''}<figcaption></figcaption>`; d.querySelector('figcaption').textContent = cap; el.append(d); p.view = d.querySelector('canvas');
    }
  }
  // Jump to panel n. Panels before it on the same page stay up, already finished.
  go(n) {
    if (PANELS[n].page !== this.page || !this.list?.length || n <= this.i) this.show(PANELS[n].page);
    for (const p of this.list) if (p.i < n && p.t === undefined) { p.t = 2.5; p.el.classList.add('on', 'still'); if (p.zap) p.el.classList.add('zap'); if (p.late) p.el.classList.add('late'); }
    this.i = n; const p = this.list.find(p => p.i === n), last = n === PANELS.length - 1; p.el.classList.add('on'); p.t = 0; this.wait = p.hold; this.sound?.play(last ? 'won' : 'lane');
    const back = this.root.querySelector('[data-back]'), next = this.root.querySelector('[data-next]'); next.textContent = last ? 'Run!' : 'Next'; if (n === 0 && document.activeElement === back) next.focus(); back.disabled = n === 0;
  }
  next() { this.i + 1 < PANELS.length ? this.go(this.i + 1) : this.end(); }
  back() { if (this.i > 0) { this.auto = false; this.go(this.i - 1); } }      // once you step back, you turn the pages yourself
  end() { if (!this.busy) return; this.busy = false; this.root.hidden = true; const f = this.done; this.done = null; f?.(); }
  tick(dt) {
    if (!this.busy) return;
    for (const p of this.list) if (p.t !== undefined) {
      const was = p.t; p.t += dt; if (p.zap && was < p.zap && p.t >= p.zap) { p.el.classList.add('zap'); this.sound?.play('crash'); this.sound?.play('blow'); } if (p.late && p.t >= p.late) p.el.classList.add('late');
      if (!this.calm.matches || !p.done || (p.zap && was < p.zap + 0.2)) this.paint(p, this.calm.matches ? (p.zap && p.t >= p.zap ? 1.8 : 1.2) : p.t);
    }
    if (this.auto && this.i < PANELS.length - 1 && (this.wait -= dt) <= 0) this.next();      // the last panel waits for the player
  }
  paint(p, t) {
    p.done = true;
    const k = innerHeight < 560 ? 2 : 3, w = Math.max(40, Math.min(480, Math.round(p.view.clientWidth / k))), h = Math.max(40, Math.min(300, Math.round(p.view.clientHeight / k))), s = this.sets[p.i];
    if (p.view.width !== w || p.view.height !== h) { p.view.width = w; p.view.height = h; }
    if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    s.move(t); const c = this.cam, tall = Math.max(1, 1.35 / (w / h)), push = 1 - Math.min(t, 6) * 0.008; c.aspect = w / h; c.fov = 2 * Math.atan(Math.tan(s.fov * Math.PI / 360) * tall) * 180 / Math.PI; c.updateProjectionMatrix(); c.position.set(s.eye[0] * push, s.eye[1], s.eye[2] * push); c.lookAt(...s.look);
    const r = this.r; r.setRenderTarget(this.rt); r.setViewport(0, 0, w, h); r.render(s.scene, c); r.setRenderTarget(null); r.setViewport(0, 0, w, h); r.render(this.quad, this.qc);
    p.view.getContext('2d').drawImage(this.c, 0, 300 - h, w, h, 0, 0, w, h);
  }
}
