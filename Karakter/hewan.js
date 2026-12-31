// Hewan 2D: kucing, anjing, burung. Canvas 512x768, kaki di y=740. Aturan: ../Emosional/hewan.md
import { mulus } from './stickman.js';
const INK = '#1b1210';
export const HEWAN = ['kucing','anjing','burung'];

export function gambarHewan(g, h, t) {
  g.clearRect(0, 0, 512, 768); g.lineCap = g.lineJoin = 'round';
  g.save(); g.translate(256, 740); if ((h.arah || 1) > 0) g.scale(-1, 1); // digambar menghadap kiri
  (h.jenis === 'burung' ? burung : empatKaki)(g, h, t);
  g.restore();
}
const isi = (g, f, w = 9) => { g.fillStyle = f; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); } };
const elips = (g, x, y, rx, ry, f, w = 9, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); isi(g, f, w); };
const tabung = (g, pts, w, warna) => { for (const [c, l] of [[INK, w + 14], [warna, w]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(...pts[0]); g.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); g.stroke(); } };

function empatKaki(g, h, t) {
  const kucing = (h.jenis || 'kucing') === 'kucing', e = h.emosi || 'netral';
  const warna = h.warna || (kucing ? '#e8932c' : '#b9824a'), gelap = kucing ? '#b8621a' : '#7a5030', muda = '#fbe3bd';
  // kaget: ancang-ancang > lompat > mendarat
  let naik = 0, tekan = 0, lengkung = 0;
  if (e === 'kaget') { const u = t - .12; if (u < 0) tekan = Math.sin(t / .12 * 3.14) * 24; else if (u < .5) naik = Math.sin(u / .5 * 3.14) * 130; else tekan = Math.sin((u - .5) * 17) * 24 * Math.exp(-(u - .5) * 6); lengkung = mulus(u / .15); }
  if (e === 'marah') lengkung = .75;
  if (e === 'takut' || e === 'sedih') tekan = 38;
  const getar = e === 'takut' ? Math.sin(t * 45) * 3 : 0, napas = Math.sin(t * 3) * 3;
  g.translate(getar, -naik);
  const bd = -150 + tekan + napas, punggung = bd - 55 - lengkung * 85;
  // ekor
  const k = Math.sin(t * (e === 'senang' ? 11 : e === 'marah' ? 15 : 2.4)) * (e === 'netral' ? 18 : 34), mengembang = e === 'kaget' || e === 'marah';
  const ekor = mengembang ? [[95, bd - 20], [170, bd - 60], [130, bd - 180], [155 + k * .3, bd - 250]]
    : e === 'takut' || e === 'sedih' ? [[95, bd], [185, bd + 50], [150, -5], [45, -8]]
    : [[95, bd - 15], [185, bd - 10], [200 + k, bd - 140], [140 + k * 1.4, bd - 185]];
  tabung(g, ekor, mengembang ? 52 : kucing ? 25 : 30, warna);
  if (mengembang) bulu(g, ekor, 30);
  // kaki jauh
  const kaki = (x, depan, f) => { const lebarLompat = naik / 130 * (depan ? -38 : 38); tabung(g, [[x, bd + 12], [x + (depan ? -4 : 26), bd + 70], [x + lebarLompat, -55], [x + lebarLompat, -14]], 27, f); elips(g, x + lebarLompat - 9, -11, 27, 15, muda, 7); };
  kaki(-42, true, gelap); kaki(98, false, gelap);
  // badan: punggung melengkung
  g.beginPath(); g.moveTo(-100, bd - 40);
  g.bezierCurveTo(-55, punggung - 10, 55, punggung - 10, 108, bd - 42);
  g.bezierCurveTo(150, bd - 5, 135, bd + 55, 80, bd + 45);
  g.bezierCurveTo(30, bd + 30 - lengkung * 45, -30, bd + 35 - lengkung * 45, -75, bd + 48);
  g.bezierCurveTo(-125, bd + 45, -135, bd - 5, -100, bd - 40); isi(g, warna);
  if (kucing) for (const x of [-25, 20, 65]) { g.strokeStyle = gelap; g.lineWidth = 15; g.beginPath(); g.moveTo(x, punggung + 40); g.quadraticCurveTo(x + 14, punggung + 62, x + 6, punggung + 88); g.stroke(); }
  else elips(g, 50, bd - 15, 36, 28, gelap, 0);
  if (mengembang) { g.fillStyle = warna; for (let i = 0; i <= 8; i++) { const u = i / 8, x = -70 + 150 * u, y = bd - 42 + 3 * u * (1 - u) * (punggung - 10 - bd + 42) ; g.beginPath(); g.moveTo(x - 14, y + 6); g.lineTo(x + 6, y - 30); g.lineTo(x + 16, y + 6); g.fill(); line2(g, [x - 14, y + 4], [x + 6, y - 30], [x + 16, y + 4]); } }
  kaki(-82, true, warna); kaki(66, false, warna);
  // kepala
  const hx = -108, hy = bd - (e === 'sedih' || e === 'takut' ? 22 : 92) + (e === 'kaget' ? -10 : 0);
  g.save(); g.translate(hx, hy); g.rotate(e === 'sedih' ? -.16 : e === 'bingung' || e === 'netral' ? Math.sin(t * 1.4) * .06 : 0);
  const datar = e === 'takut' || e === 'marah' || e === 'sedih';
  if (kucing) for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(s * 28, -62); g.lineTo(s * (datar ? 132 : 78), datar ? -62 : -142); g.lineTo(s * 88, -18); g.closePath(); isi(g, warna);
    g.beginPath(); g.moveTo(s * 45, -58); g.lineTo(s * (datar ? 108 : 72), datar ? -58 : -112); g.lineTo(s * 74, -36); g.closePath(); isi(g, '#f4a7a0', 0);
  }
  g.beginPath(); g.moveTo(0, -82); g.bezierCurveTo(78, -84, 102, -30, 92, 10);
  if (kucing) { g.lineTo(108, 30); g.lineTo(76, 34); g.bezierCurveTo(60, 74, -60, 74, -76, 34); g.lineTo(-108, 30); g.lineTo(-92, 10); }
  else g.bezierCurveTo(78, 80, -78, 80, -92, 10);
  g.bezierCurveTo(-102, -30, -78, -84, 0, -82); isi(g, warna);
  if (!kucing) for (const s of [-1, 1]) elips(g, s * 92, datar ? 8 : -12, 30, 68, gelap, 9, s * -.3);
  if (kucing) for (const x of [-22, 0, 22]) { g.strokeStyle = gelap; g.lineWidth = 9; g.beginPath(); g.moveTo(x, -76); g.lineTo(x * .8, -50); g.stroke(); }
  elips(g, 0, 30, kucing ? 45 : 54, kucing ? 30 : 40, muda, 0);
  const lebar = e === 'kaget';
  for (const s of [-1, 1]) {
    if (e === 'senang' || (t + .7) % 3.1 < .12 && !lebar) line2(g, [s * 38 - 20, -8], [s * 38, -24], [s * 38 + 20, -8]);
    else {
      const ry = lebar ? 31 : e === 'marah' || e === 'sedih' ? 15 : 25;
      elips(g, s * 39, -12, lebar ? 29 : 23, ry, kucing ? '#c6e05a' : '#fff', 7);
      elips(g, s * 39, -11, kucing ? (e === 'takut' ? 13 : 6) : (lebar ? 7 : 12), ry * .72, INK, 0); elips(g, s * 39 - 5, -19, 4, 4, '#fff', 0);
      if (e === 'marah') line2(g, [s * 66, -48], [s * 40, -34], [s * 16, -28]);
    }
    if (kucing) for (const j of [-1, 0, 1]) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(s * 34, 28 + j * 9); g.quadraticCurveTo(s * 90, 18 + j * 18, s * 132, 24 + j * 26); g.stroke(); }
  }
  g.beginPath(); g.moveTo(-12, 14); g.lineTo(12, 14); g.lineTo(0, 27); g.closePath(); isi(g, kucing ? '#e4746c' : '#2b1a16', 5);
  if (e === 'kaget' || e === 'marah') { elips(g, 0, 49, 18, 18, '#7a2430', 6); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 13, 37); g.lineTo(s * 7, 50); g.lineTo(s * 3, 36); isi(g, '#fff', 0); } }
  else if (e === 'sedih' || e === 'takut') line2(g, [-20, 49], [0, 37], [20, 49]);
  else { line2(g, [-23, 36], [-10, 47], [0, 30]); line2(g, [0, 30], [10, 47], [23, 36]); if (!kucing && e === 'senang') elips(g, 0, 55, 13, 20, '#ef7d86', 5); }
  g.restore();
}
function line2(g, a, b, c) { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.stroke(); }
function bulu(g, p, r) {
  const titik = u => [0, 1].map(i => (1 - u) ** 3 * p[0][i] + 3 * (1 - u) ** 2 * u * p[1][i] + 3 * (1 - u) * u * u * p[2][i] + u ** 3 * p[3][i]);
  for (let i = 1; i < 14; i++) { const [x, y] = titik(i / 14), [x2, y2] = titik((i + 1) / 14), a = Math.atan2(y2 - y, x2 - x); for (const s of [-1, 1]) { const n = a + s * 1.25; line2(g, [x + Math.cos(n) * r - 4, y + Math.sin(n) * r], [x + Math.cos(n) * (r + 18), y + Math.sin(n) * (r + 18)], [x + Math.cos(n) * r + 4, y + Math.sin(n) * r]); } }
}
function burung(g, h, t) {
  const e = h.emosi || 'netral', warna = h.warna || '#3aa0e8';
  const terbang = e === 'kaget' ? mulus(t / .4) : 0, kepak = e === 'kaget' || e === 'marah' ? Math.sin(t * 28) * .9 : .2;
  g.translate(0, -terbang * 190 + Math.sin(t * 5) * 4);
  for (const x of [-18, 24]) line2(g, [x, -60], [x, -8], [x - 24, -4]);
  g.beginPath(); g.moveTo(60, -95); g.lineTo(175, -60); g.lineTo(150, -125); g.closePath(); isi(g, '#2474ae');
  elips(g, 5, -115, 92, 70, warna); elips(g, -18, -95, 58, 45, '#cfeaff', 0); elips(g, -62, -190, 64, 60, warna);
  g.beginPath(); g.moveTo(-118, -198); g.lineTo(-172, -176); g.lineTo(-116, -162); g.closePath(); isi(g, '#ffb21f', 7);
  elips(g, -82, -204, e === 'kaget' ? 20 : 14, e === 'kaget' ? 22 : 16, '#fff', 6); elips(g, -84, -203, 7, 8, INK, 0);
  g.save(); g.translate(5, -135); g.rotate(-kepak); elips(g, 48, 8, 66, 32, '#2474ae', 9, .25); g.restore();
}
