// Stickman 2D bersendi, digambar di canvas 512x768. Kaki di y=740. 1 unit dunia = 300 px.
const INK = '#1b1210';
export const EMOSI = ['netral','senang','sedih','marah','takut','kaget','bingung','sombong','menangis'];
export const AKSI = ['diam','jalan','lari','lompat','tunjuk','lambai','gemetar','jatuh','tertawa','tabur','mancing','motor'];
export const TABUR_HZ = .8;
export const mulus = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export const SIKLUS = { jalan: { hz: .95, langkah: 62, angkat: 38 }, lari: { hz: 1.7, langkah: 88, angkat: 80 } };
/** kecepatan dunia (unit/detik) agar kaki tidak meluncur */
export const laju = (aksi, skala) => SIKLUS[aksi] ? 4 * SIKLUS[aksi].langkah * SIKLUS[aksi].hz / 300 * skala : 0;

const line = (g, pts, w, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(p => g.lineTo(...p)); g.stroke(); };
const dot = (g, x, y, rx, ry, fill, w = 9) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = fill; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); } };
const campur = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** sendi tengah dari dua tulang (lutut/siku) */
function ik(a, b, p, q, arah) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy) || .01, p + q - .01);
  const s = Math.atan2(dy, dx), sud = Math.acos(Math.max(-1, Math.min(1, (p * p + d * d - q * q) / (2 * p * d))));
  return [a[0] + Math.cos(s + sud * arah) * p, a[1] + Math.sin(s + sud * arah) * p];
}

/** Posisi sendi (piksel, kaki di y=740). Digambar sebagai 3D oleh pakaian.js. */
export function pose(c, t) {
  const { emosi = 'netral', aksi = 'diam', arah = 1 } = c;
  const S = SIKLUS[aksi], motor = aksi === 'motor', mancing = aksi === 'mancing', tabur = aksi === 'tabur';
  let lompat = 0, tekuk = 0, condong = 0, geserX = 0, angkatTangan = 0;
  if (emosi === 'kaget') { // ancang-ancang > tersentak > mendarat > mereda
    const u = t - .15;
    tekuk = u < 0 ? Math.sin(t / .15 * Math.PI) * 22 : 0;
    if (u > 0 && u < .42) lompat = Math.sin(u / .42 * Math.PI) * 75;
    if (u >= .42) tekuk = Math.sin((u - .42) * 16) * 26 * Math.exp(-(u - .42) * 6);
    angkatTangan = u < 0 ? 0 : mulus(u / .18) * (1 - .45 * mulus((u - .8) / .8));
    condong = -arah * .11 * mulus(u / .25);
  }
  if (aksi === 'lompat') { const u = (t % 1.3) / 1.3; tekuk = u < .2 ? Math.sin(u / .2 * Math.PI) * 45 : u > .75 ? Math.sin((u - .75) / .25 * Math.PI) * 40 : 0; if (u >= .2 && u <= .75) { lompat = Math.sin((u - .2) / .55 * Math.PI) * 130; angkatTangan = Math.sin((u - .2) / .55 * Math.PI); } }
  if (aksi === 'tertawa') lompat = Math.abs(Math.sin(t * 9)) * 14;
  if (aksi === 'gemetar' || emosi === 'takut') geserX = Math.sin(t * 47) * 3.5;
  if (S) condong = arah * (aksi === 'lari' ? .2 : .055);
  if (emosi === 'sedih') { condong += arah * .05; tekuk += 10; }
  if (emosi === 'takut' && !S) { condong -= arah * .07; tekuk += 18; }
  // tabur: ayunan tangan 0..1 (ambil > ayun > kembali)
  const fTabur = (t * TABUR_HZ) % 1;
  const ayun = fTabur < .35 ? 0 : fTabur < .62 ? mulus((fTabur - .35) / .27) : 1 - mulus((fTabur - .62) / .38);
  if (tabur) condong = arah * (.05 + .1 * ayun);
  const sentak = mancing ? mulus((t - (c.tarik ?? 3)) / .35) : 0; // tarik pancing
  if (mancing) condong = arah * (.12 - .34 * sentak);
  if (motor) condong = arah * .3;
  const fase = S ? t * S.hz : 0, goyang = S ? -Math.abs(Math.cos(fase * 6.283)) * (aksi === 'lari' ? 24 : 12) + 8 : 0;
  const napas = Math.sin(t * 2.2) * 3.5, sway = S || motor || mancing ? 0 : Math.sin(t * 1.1) * 4;
  const getar = motor ? Math.sin(t * 38) * 2.2 : 0;

  const pinggul = motor ? [256 - arah * 45, 540 + getar] : mancing ? [256 - arah * 20, 645] : [256 + geserX + sway, 575 + tekuk + goyang - lompat];
  const bahu = [pinggul[0] + Math.sin(condong) * 180, pinggul[1] - Math.cos(condong) * 175 + napas + (emosi === 'sedih' ? 14 : 0)];
  const J = { pinggul, bahu, condong, kaki: [], tangan: [], siku: [], arah, t, ayun, fTabur, sentak };
  // --- kaki ---
  for (const s of [-1, 1]) {
    let kaki = [256 + s * 52, 735 - lompat * .12], tekukL = -s;
    if (S) { const p = (fase + (s > 0 ? .5 : 0)) % 1; tekukL = -arah;
      if (p < .5) kaki = [256 + s * 16 + arah * S.langkah * (1 - 4 * p), 735];
      else { const u = (p - .5) * 2; kaki = [256 + s * 16 + arah * S.langkah * (2 * mulus(u) - 1), 735 - Math.sin(u * Math.PI) * S.angkat]; } }
    if (lompat > 5) kaki = [256 + s * (52 + lompat * .25), 735 - lompat * .9];
    if (motor) { kaki = [256 + arah * (48 + s * 8), 668 + getar]; tekukL = -arah; }
    if (mancing) { kaki = [256 + arah * (95 + s * 30), 735]; tekukL = -arah; }
    if (tabur) kaki = [256 + s * 58 + (s === arah ? arah * 18 : 0), 735];
    const akar = [pinggul[0] + s * (motor || mancing ? 6 : 26), pinggul[1]], lutut = ik(akar, kaki, 82, 82, tekukL);
    J.kaki.push({ akar, lutut, ujung: kaki, s });
  }
  // --- tangan ---
  for (const s of [-1, 1]) {
    const depanS = s === arah, akar = [bahu[0] + s * (motor ? 16 : 46), bahu[1] + 16];
    let tangan = [bahu[0] + s * 96 + Math.sin(t * 1.6 + s) * 5, bahu[1] + 168 + napas], tekukSiku = -s;
    if (S) { const ay = Math.sin((fase + (s > 0 ? .5 : 0)) * 6.283); tangan = [bahu[0] + s * 40 - arah * ay * (aksi === 'lari' ? 100 : 66), bahu[1] + (aksi === 'lari' ? 100 : 158) - Math.abs(ay) * 22]; tekukSiku = arah; }
    if (aksi === 'tunjuk' && depanS) tangan = campur(tangan, [bahu[0] + s * 195, bahu[1] - 12 + Math.sin(t * 3) * 6], mulus(t / .45));
    if (aksi === 'lambai' && depanS) { tangan = campur(tangan, [bahu[0] + s * 140 + Math.sin(t * 7) * 30, bahu[1] - 72 + Math.cos(t * 7) * 8], mulus(t / .4)); tekukSiku = s; }
    if (aksi === 'tertawa') tangan = [bahu[0] + s * 40, bahu[1] + 110 + Math.sin(t * 18) * 8];
    if (angkatTangan) { tangan = campur(tangan, [bahu[0] + s * 160, bahu[1] - 62], angkatTangan); tekukSiku = angkatTangan > .5 ? s : -s; }
    if (emosi === 'takut' && !S && !motor) tangan = [bahu[0] + s * 26 + Math.sin(t * 37 + s) * 3, bahu[1] + 62];
    if (emosi === 'marah' && aksi === 'diam') tangan = [bahu[0] + s * 92, bahu[1] + 140 + Math.sin(t * 20) * 3];
    if (tabur) { if (depanS) tangan = campur([bahu[0] - arah * 8, bahu[1] + 128], [bahu[0] + arah * 168, bahu[1] + 18], ayun); else tangan = [bahu[0] - arah * 18, bahu[1] + 122]; tekukSiku = -arah; }
    if (mancing) { tangan = [bahu[0] + arah * (depanS ? 112 : 70) - arah * sentak * 40, bahu[1] + (depanS ? 92 : 112) - sentak * 85]; tekukSiku = arah; }
    if (motor) { tangan = [256 + arah * (108 + s * 6), 462 + getar]; tekukSiku = arah; }
    const siku = ik(akar, tangan, 92, 92, tekukSiku);
    J.tangan.push({ p: tangan, s }); J.siku.push({ akar, p: siku, s });
  }
  // --- kepala ---
  const kepala = [bahu[0] + Math.sin(condong) * 140, bahu[1] - 145 + (emosi === 'sedih' ? 28 : 0) + (S ? Math.sin(fase * 12.566 - 1) * 5 : 0)];
  const miring = Math.sin(t * 1.3) * .025 + (emosi === 'bingung' ? .12 * mulus(t / .5) : 0) + (emosi === 'sedih' ? arah * .1 : 0);
  J.kepala = kepala; J.miring = miring;
  return J;
}

export function wajah(g, y, e, t) {
  const kedip = (t + 1.3) % 3.4 < .12 && e !== 'kaget';
  const k = e === 'kaget' ? mulus((t - .12) / .14) : 1; // ekspresi muncul bertahap
  const lebar = (e === 'kaget' && k > .4) || e === 'takut';
  for (const s of [-1, 1]) {
    const x = s * 52;
    if (e === 'senang' || e === 'menangis' || kedip) line(g, [[x - 24, y + 4], [x, y + (kedip ? 4 : -14)], [x + 24, y + 4]], 10);
    else {
      dot(g, x, y, lebar ? 36 : 27, lebar ? 40 : 30, '#fff', 7);
      const lirik = e === 'takut' ? Math.sin(t * 2.7) * 9 : e === 'bingung' ? 8 : 0;
      dot(g, x + lirik, y + (e === 'sedih' ? 8 : 2), lebar ? 8 : 12, lebar ? 9 : 14, INK, 0); dot(g, x + lirik + 4, y - 4, 4, 4, '#fff', 0);
      if (e === 'sombong') { g.fillStyle = '#e8b98a'; g.fillRect(x - 32, y - 34, 64, 30); line(g, [[x - 30, y - 4], [x + 30, y - 4]], 9); }
    }
    const miring = { marah: 20, sedih: -18, takut: -16, menangis: -18, bingung: s > 0 ? -14 : 6 }[e] || 0;
    const tinggi = 50 + (lebar ? 18 : 0);
    line(g, [[x - 28, y - tinggi - s * miring / 2], [x + 28, y - tinggi + s * miring / 2]], 11);
    if (e === 'menangis') line(g, [[x, y + 14], [x + s * 6, y + 40 + (t * 90 % 50)]], 13, '#5bc0ff');
  }
  const my = y + 68;
  if (e === 'kaget') dot(g, 0, my + 6, 8 + 18 * k, 4 + 32 * k, '#5a1d1d');
  else if (e === 'senang' || e === 'menangis') { g.beginPath(); g.arc(0, my - 6, 34, 0, Math.PI); g.closePath(); g.fillStyle = '#5a1d1d'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
  else if (e === 'sedih' || e === 'marah') line(g, [[-30, my + 14], [0, my - 4], [30, my + 14]], 10);
  else if (e === 'takut') line(g, [[-34, my + 8], [-17, my - 6], [0, my + 8], [17, my - 6], [34, my + 8]], 8);
  else if (e === 'sombong') line(g, [[-26, my + 6], [14, my + 4], [34, my - 12]], 10);
  else if (e === 'bingung') dot(g, 8, my, 14, 12, '#5a1d1d', 7);
  else line(g, [[-22, my], [22, my]], 10);
  if (e === 'takut' || e === 'bingung') dot(g, 112, y - 40 + (t * 40 % 30), 13, 22, '#8fd6ff', 6);
  if (e === 'marah') for (const a of [0, 1, 2, 3]) { const r = a * Math.PI / 2; line(g, [[108 + Math.cos(r) * 12, y - 108 + Math.sin(r) * 12], [108 + Math.cos(r + .6) * 36, y - 108 + Math.sin(r + .6) * 36]], 9, '#e02222'); }
}
