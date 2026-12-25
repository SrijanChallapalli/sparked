// The loading screen: a tiny 2D pixel scene drawn by hand, so it shows before the 3D engine arrives.
const K = { ink: '#1d1530', cream: '#fff6df', teal: '#1fb5a5', deep: '#127a7c', orange: '#ff8427', gold: '#ffd166', lime: '#8fd14f', moss: '#4f8f3a' };
const rnd = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
export class Loader {
  constructor(canvas, calm) { this.c = canvas; this.x = canvas.getContext('2d'); this.calm = calm; this.shown = 0; this.goal = 0.06; this.t = 0; this.size(); this.on = true; this.last = performance.now(); addEventListener('resize', () => this.on && this.size()); requestAnimationFrame(n => this.frame(n)); }
  size() { const k = Math.max(2, Math.round(innerHeight / 180)); this.w = this.c.width = Math.ceil(innerWidth / k); this.h = this.c.height = Math.ceil(innerHeight / k); this.c.style.width = this.w * k + 'px'; this.c.style.height = this.h * k + 'px'; }
  r(c, x, y, w, h) { this.x.fillStyle = c; this.x.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); }
  limb(x, y, a, b, len, w, c, tip) {       // two joints, drawn as little squares
    for (const [ang, col] of [[a, c], [b, c]]) for (let i = 0; i < len; i++) { this.r(col, x - w / 2, y - w / 2, w, w); x += Math.sin(ang); y += Math.cos(ang); }
    this.r(tip, x - w / 2, y - w / 2, w + 1, w);
  }
  runner(x, y, t) {
    const s = Math.sin(t), bob = Math.abs(Math.cos(t)) * 2; y -= bob;
    for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) this.r(i % 3 === 2 ? '#d9434e' : K.orange, x - 6 - i * 3, y - 27 + k * 4 + Math.sin(this.t * 14 - i * 0.7 + k * 2) * i * 0.35 - i * 0.3, 4, 3);
    this.limb(x - 1, y - 24, s * 1.1, s * 1.1 + 1.3, 6, 3, K.deep, '#8a7f98');
    this.limb(x - 1, y - 13, -s * 1.0 + 0.1, -s * 1.0 - 0.9 + s * 0.6, 7, 4, K.deep, '#8a7f98');
    for (let i = 0; i < 14; i++) this.r(K.teal, x - 4 + (14 - i) * 0.35, y - 27 + i, 8, 1); this.r(K.orange, x - 4, y - 14, 8, 2);
    this.limb(x, y - 13, s * 1.0 + 0.1, s * 1.0 - 0.9 - s * 0.6, 7, 4, K.teal, K.cream);
    this.r(K.teal, x + 1, y - 36, 9, 9); this.r(K.cream, x + 1, y - 33, 9, 3); this.r(K.ink, x + 7, y - 32, 2, 1); this.r('#c98d52', x + 6, y - 30, 4, 2);
    this.limb(x + 1, y - 24, -s * 1.1, -s * 1.1 + 1.3, 6, 3, K.teal, K.cream);
  }
  rival(x, y) {
    y += Math.sin(this.t * 20) * 0.6; this.r(K.ink, x - 11, y - 5, 5, 5); this.r(K.ink, x + 8, y - 5, 5, 5); this.r(K.cream, x - 10, y - 7, 22, 2); this.r(K.ink, x + 10, y - 21, 2, 15); this.r(K.ink, x + 7, y - 22, 5, 2);
    this.r(K.moss, x - 2, y - 15, 4, 8); this.r(K.lime, x + 1, y - 15, 4, 8); this.r(K.lime, x - 3, y - 25, 8, 11); this.r(K.moss, x + 3, y - 22, 6, 3); this.r(K.lime, x - 1, y - 33, 8, 8); this.r(K.ink, x - 1, y - 31, 8, 3); this.r(K.cream, x - 1, y - 30, 2, 1);
    this.r(K.ink, x - 11, y - 26, 8, 8); this.r(K.gold, x - 10, y - 25, 6, 6); this.r(Math.sin(this.t * 9) > 0 ? K.teal : K.cream, x - 8, y - 23, 2, 2);
  }
  frame(now) {
    if (!this.on) return;
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.t += dt; this.shown += Math.min(this.goal - this.shown, dt * 0.9); this.draw(); requestAnimationFrame(n => this.frame(n));
  }
  draw() {
    const { w, h, t } = this, road = Math.round(h * 0.74), bands = ['#3b2a5c', '#6b3a6e', '#8a3f5c', '#b0506a', '#c9665f', '#e2795a', '#f2a65a'];
    bands.forEach((b, i) => { const y = i * road / 7; this.r(b, 0, y, w, road / 7 + 1); if (i) for (let k = 0; k < w; k += 2) { this.r(b, k, y - 1, 1, 1); if (k % 4 === 0) this.r(b, k + 1, y - 3, 1, 1); } });
    const sun = Math.round(h * 0.24), sx = w * 0.62, sy = road - sun * 1.25;
    for (let y = -sun; y < sun; y++) { if (y > 0 && y % 7 < y / sun * 5) continue; const q = Math.sqrt(sun * sun - y * y); this.r(y < -sun * 0.2 ? '#ffe9a8' : K.gold, sx - q, sy + y, q * 2, 1); }
    [['#8a3f5c', 6, 0.42, 26], ['#6b3a6e', 18, 0.32, 32], ['#332750', 44, 0.24, 40]].forEach(([c, sp, tall, bw], L) => {
      const off = t * sp, first = Math.floor(off / bw);
      for (let i = first; i * bw - off < w; i++) { const n = i + L * 100, bh = h * tall * (0.45 + rnd(n) * 0.75), x = i * bw - off; this.r(c, x, road - bh, bw - (L ? 1 : 0), bh); if (L === 2 && rnd(n + 9) > 0.5) this.r(c, x + 8, road - bh - 6, 9, 6);
        if (L) for (let yy = road - bh + 5; yy < road - 6; yy += 7) for (let xx = 4; xx < bw - 5; xx += 7) if (rnd(n * 7 + xx * 3 + Math.round((road - yy) * 1.7)) > 0.55) this.r(L === 2 ? K.gold : '#a84f5f', x + xx, yy, 3, 4); }
    });
    this.r('#8a7f98', 0, road, w, 4); this.r('#332750', 0, road + 4, w, 2); this.r('#3f3a56', 0, road + 6, w, h);
    const lane = road + (h - road) * 0.42; for (let i = 0; i < w / 26 + 2; i++) this.r(K.cream, i * 26 - (t * 150) % 26, lane, 13, 2);
    // He runs the length of the bar: progress is how close he is to the Spark.
    const pad = Math.max(26, w * 0.1), len = w - pad * 2, by = Math.round(h * 0.93), feet = lane + 9;
    this.r(K.ink, pad - 2, by - 2, len + 4, 8); this.r('#57506e', pad, by, len, 4); this.r(K.orange, pad, by, len * this.shown, 4); this.r(K.gold, pad, by, len * this.shown, 1);
    const hx = pad + (len - 52) * this.shown + 6; this.r(K.ink, hx - 9, feet, 20, 2); this.r(K.ink, pad + len - 12, feet, 26, 2);
    this.rival(pad + len, feet + 1); this.runner(hx, feet, t * 17);
    for (let i = 0; i < 7; i++) this.r(K.cream, w - ((t * (190 + i * 40) + i * 71) % (w + 40)), h * (0.16 + rnd(i) * 0.5), 14 + i * 3, 1);
  }
  // Dissolve into the menu, pixel by pixel.
  finish() {
    this.on = false; const { x, w, h } = this, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; let n = 0;
    return new Promise(done => { const go = () => { for (let q = 0; q < 2; q++, n++) for (let y = 0; y < h; y += 2) for (let k = 0; k < w; k += 2) if (B[(y / 2 % 4) * 4 + k / 2 % 4] === n) x.clearRect(k, y, 2, 2); if (n < 16) setTimeout(go, this.calm.matches ? 0 : 40); else { this.c.remove(); done(); } }; go(); });
  }
}
