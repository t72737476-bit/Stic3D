import * as THREE from './vendor/three.module.min.js';
import { pose, laju, mulus } from '../Karakter/stickman.js';
import { buatPakaian } from '../Karakter/pakaian.js';
import { gambarHewan } from '../Karakter/hewan.js';
import { BENDA, acak, tekstur, rumput, WAKTU } from '../Benda/benda.js';
import { buatLatar } from '../LatarBelakang/latar.js';

// ===== GAYA (penjelasan: ../Styles/*.md) =====
const GAYA = {
  horor:   { sub: 'kalimat', potong: 99,  urut: ['sedang'],                 gerak: 'dorong', cahaya: ['#ffb36b', 1.5, '#5a4060', 1.1], vinyet: .75, grain: .07, toon: false },
  edukasi: { sub: 'dua',     potong: 99,  urut: ['sedang'],                 gerak: 'geser',  cahaya: ['#fff2d0', 2.2, '#a8c8e0', 1.6], vinyet: .2,  grain: 0,   toon: false },
  vs:      { sub: 'satu',    potong: 2.4, urut: ['sedang','lebar']         , gerak: 'dorong', cahaya: ['#ffe2a8', 2.4, '#7b86d8', 1.5], vinyet: .45, grain: .03, toon: true },
  logika:  { sub: 'satu',    potong: 4,   urut: ['lebar','sedang']        ,  gerak: 'geser',  cahaya: ['#ffffff', 2.3, '#bcd8ff', 1.8], vinyet: .15, grain: 0,   toon: false },
};
const W = 720, H = 1280;
const out = document.getElementById('out'); out.width = W; out.height = H;
const g = out.getContext('2d');
const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
gl.setSize(W, H, false); gl.shadowMap.enabled = true;
const cam = new THREE.PerspectiveCamera(40, W / H, .1, 100);
let data, gaya, dunia = [];

function sprite(scene, def, gambar, skala, z) {
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 768 });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1.707 * skala, 2.56 * skala), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .05, fog: false }));
  s.position.set(def.x || 0, (2.56 / 2 - 28 / 300) * skala, def.z ?? z);
  s.material.side = THREE.DoubleSide;
  const bayang = new THREE.Mesh(new THREE.CircleGeometry(.5 * skala, 24), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35, depthWrite: false }));
  bayang.rotation.x = -Math.PI / 2; bayang.scale.y = .4; bayang.position.set(s.position.x, .015, s.position.z);
  scene.add(s, bayang);
  let baju = null;
  if (!gambar) { // manusia: seluruhnya 3D, bidang 2D hanya jadi jangkar posisi
    s.visible = false; baju = buatPakaian(def, skala); baju.g.position.set(s.position.x, 0, s.position.z); scene.add(baju.g);
    if (def.aksi === 'motor') bayang.scale.set(2.1, .5, 1);
  }
  return { def, s, baju, bayang, skala, ctx: c.getContext('2d'), tex, gambar, x0: s.position.x, tinggi: skala * (gambar ? 1 : 2) };
}

// --- benda langit, kabut lembut, debu ---
const bulat = (isi) => tekstur(256, 256, (c) => { const gr = c.createRadialGradient(128, 128, 0, 128, 128, 128); isi.forEach(([u, w]) => gr.addColorStop(u, w)); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); });
const spr = (map, o = {}) => new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, ...o }));
const TEKS_KABUT = [1, 2, 3].map(seed => tekstur(512, 256, (c) => { const r = acak(seed * 17); for (let i = 0; i < 260; i++) { const a = r() * 6.28, d = Math.sqrt(r()), x = 256 + Math.cos(a) * d * 190, y = 128 + Math.sin(a) * d * 60, q = 18 + r() * 46, gr = c.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, 'rgba(255,255,255,.075)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(x - q, y - q, q * 2, q * 2); } }));
function langitBenda(scene, malam) {
  const pos = new THREE.Vector3(malam ? 4.6 : 5.2, malam ? 10.5 : 11.5, -30);
  const halo = spr(bulat([[0, malam ? 'rgba(190,210,255,.85)' : 'rgba(255,245,200,1)'], [.25, malam ? 'rgba(140,170,255,.25)' : 'rgba(255,215,110,.28)'], [1, 'rgba(255,220,150,0)']]), { blending: THREE.AdditiveBlending });
  halo.position.copy(pos); halo.scale.setScalar(malam ? 9 : 10);
  const cakram = spr(tekstur(256, 256, (c) => { c.fillStyle = malam ? '#eef3ff' : '#fffdf0'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); if (malam) { c.fillStyle = 'rgba(150,165,200,.45)'; for (const [x, y, q] of [[90, 90, 26], [160, 130, 34], [110, 175, 18], [170, 70, 14]]) { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } } }));
  cakram.position.copy(pos); cakram.scale.setScalar(malam ? 2 : 1.7); scene.add(halo, cakram); return pos;
}
function kabut(scene, i, buka) {
  const r = acak(77 + i), daftar = [];
  for (let k = 0; k < (buka ? 26 : 14); k++) {
    const depan = buka && k < 14;
    const s = spr(TEKS_KABUT[k % 3], { color: '#c4d0e4', opacity: 0, fog: false, depthTest: false });
    const x = depan ? (k % 7 - 3) * .7 + (r() - .5) : (r() - .5) * 12, y = depan ? .2 + (k % 5) * .55 : .15 + r() * .7, z = depan ? .7 + r() : -1 - r() * 9;
    s.scale.set(depan ? 4 : 5 + r() * 3, depan ? 2.2 : 1.4 + r(), 1); scene.add(s);
    daftar.push({ s, x, y, z, depan, v: .12 + r() * .2, dasar: depan ? 1 : buka ? .5 : .65 });
  }
  return daftar;
}
function buatGulir(scene, L, v) { // jalan & pinggiran bergerak ke belakang
  const r = acak(123), isi = [], tambah = (grp, x, z) => { grp.position.set(x, 0, z); scene.add(grp); isi.push({ grp, x }); };
  const aspal = new THREE.Mesh(new THREE.PlaneGeometry(90, 2.6), new THREE.MeshLambertMaterial({ color: '#454850' })); aspal.rotation.x = -Math.PI / 2; aspal.position.set(0, .012, 0); aspal.receiveShadow = true; scene.add(aspal);
  for (let i = 0; i < 24; i++) { const g = new THREE.Group(), d = new THREE.Mesh(new THREE.PlaneGeometry(.9, .1), new THREE.MeshBasicMaterial({ color: '#f4f0dc' })); d.rotation.x = -Math.PI / 2; d.position.y = .02; g.add(d); tambah(g, -24 + i * 2, .75); }
  for (let i = 0; i < 26; i++) { const g = new THREE.Group(), jenis = i % 9 === 4 ? 'rumah' : i % 4 === 1 ? 'kelapa' : i % 2 ? 'semak' : 'pohon'; BENDA[jenis](g, r, gaya.toon, {}); tambah(g, -24 + i * 1.85 + r(), jenis === 'semak' ? -1.9 - r() : jenis === 'rumah' ? -7 : -3.4 - r() * 4); }
  for (let i = 0; i < 16; i++) { const g = new THREE.Group(); BENDA.tanaman(g, r, gaya.toon, {}); g.scale.set(.6, .7, .5); tambah(g, -24 + i * 3, i % 2 ? -2.2 : 2.2); }
  for (let i = 0; i < 30; i++) { const g = new THREE.Group(); rumput(g, r, 36, 1.2, .9); tambah(g, -24 + i * 1.6 + r(), 1.9 + r() * 2.4); }
  return t => { for (const o of isi) o.grp.position.x = ((o.x - v * t + 24) % 48 + 48) % 48 - 24; };
}
function bangun(a, i) {
  const scene = new THREE.Scene();
  const L = buatLatar(scene, a.latar, gaya.toon, a.seed ?? data.seed ?? 7);
  const [warna, kuat, isi, kuatIsi] = gaya.cahaya;
  const matahari = new THREE.DirectionalLight(L.malam ? '#a9c0ff' : warna, L.malam ? 2.1 : kuat);
  matahari.position.set(4, 8, L.dinding ? 6 : 3); matahari.castShadow = true; matahari.shadow.mapSize.set(2048, 2048); matahari.shadow.bias = -.001;
  Object.assign(matahari.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
  scene.add(matahari, new THREE.HemisphereLight(L.malam ? '#4a62a8' : isi, L.malam ? '#141a22' : '#6a5238', L.malam ? 1.5 : kuatIsi));
  const depan = new THREE.DirectionalLight('#ffffff', .35); depan.position.set(-2, 3, 8); scene.add(depan);
  const sumber = L.dinding ? null : langitBenda(scene, L.malam);
  const r = acak(31 + i);
  for (const b of a.benda || []) { const grp = new THREE.Group(); grp.position.set(b.x || 0, b.y || 0, b.z ?? -1.5); grp.scale.setScalar(b.skala || 1); BENDA[b.jenis]?.(grp, r, gaya.toon, b); scene.add(grp); }
  // tokoh tetap: data.tokoh[id] dipakai di semua adegan
  const aktor = [
    ...(a.karakter || []).map(k => sprite(scene, { ...(data.tokoh?.[k.id] || {}), ...k }, null, k.skala || data.tokoh?.[k.id]?.skala || .85, 0)),
    ...(a.hewan || []).map(h => sprite(scene, { ...(data.tokoh?.[h.id] || {}), ...h }, gambarHewan, h.skala || .75, .4)),
  ];
  for (const p of aktor) p.s.material.color.set(L.malam ? '#b6c2e8' : data.gaya === 'horor' ? '#f0d0aa' : '#ffffff');
  const gulir = L.gulir ? buatGulir(scene, L, a.kecepatan ?? 4) : null;
  const efek = a.efek || [], buka = efek.includes('kabut_buka');
  const debu = [];
  for (const p of aktor) if ((p.def.aksi === 'jalan' || p.def.aksi === 'lari') && !L.dinding)
    for (let k = 0; k < 14; k++) { const s = spr(bulat([[0, 'rgba(215,185,140,.9)'], [1, 'rgba(215,185,140,0)']])); scene.add(s); debu.push({ s, p, k }); }
  return { scene, aktor, L, gulir, sumber, debu, kabut: buka || efek.includes('kabut') ? kabut(scene, i, buka) : [], buka };
}

const lama = { i: -1, c: Object.assign(document.createElement('canvas'), { width: W, height: H }) };
window.init = d => { data = d; gaya = GAYA[d.gaya] || GAYA.edukasi; dunia = d.adegan.map(bangun); };

const JARAK = { lebar: 11, sedang: 6.4, dekat: 3.9, ekstrem: 2.5, atas: 9, bawah: 5.5, miring: 5.5 };
function kamera(a, w, lokal, durasi) {
  let shot = a.shot || gaya.urut[0];
  const n = Math.max(1, Math.round(durasi / gaya.potong)), ke = Math.min(n - 1, Math.floor(lokal / durasi * n));
  if (ke) shot = gaya.urut[(gaya.urut.indexOf(shot) + ke + gaya.urut.length) % gaya.urut.length];
  const f = w.aktor[a.fokus ?? 0], p = (lokal - ke * durasi / n) / (durasi / n);
  let x = f ? f.s.position.x : 0, tinggi = f ? f.tinggi : 1.6, z = f ? f.s.position.z : 0;
  if (shot === 'lebar' && w.aktor.length) x = w.aktor.reduce((s, q) => s + q.s.position.x, 0) / w.aktor.length;
  // shot dekat tidak langsung zoom: mulai dari sedang lalu maju halus
  const rapat = shot === 'dekat' || shot === 'ekstrem', masuk = rapat ? mulus((lokal - .35) / 1.8) : 0;
  let d = rapat ? JARAK.sedang + (JARAK[shot] - JARAK.sedang) * masuk : JARAK[shot] || 6, ty = tinggi * (.5 + .2 * masuk), cx = x, cy = ty + .5;
  if (!rapat) { // muatkan semua aktor & papan ke dalam bingkai
    const ruang = q => q.gambar === gambarHewan ? [q.s.position.x, .85] : q.def.aksi === 'motor' ? [q.s.position.x, .95] : q.def.aksi === 'mancing' ? [q.s.position.x + (q.def.arah || 1) * .55, 1.35] : q.def.aksi === 'tabur' ? [q.s.position.x + (q.def.arah || 1) * .4, 1.05] : [q.s.position.x, .55];
    const tepi = [...w.aktor.map(ruang), ...(a.benda || []).filter(b => b.jenis === 'karung').map(b => [b.x || 0, .45]), ...(a.benda || []).filter(b => b.jenis === 'papan').map(b => [b.x || 0, 1.1 * (b.skala || 1)])];
    if (tepi.length > 1 || ['motor','mancing','tabur'].includes(w.aktor[0]?.def.aksi)) { const lo = Math.min(...tepi.map(([v, r]) => v - r)), hi = Math.max(...tepi.map(([v, r]) => v + r)); x = cx = (lo + hi) / 2; d = Math.max(d, (hi - lo) / .39 - z); }
  }
  if (f?.def.aksi === 'motor' && !rapat) { d = 5.1; cy = ty + .35; }
  const gerak = a.gerak || gaya.gerak;
  if (gerak === 'dorong') d *= 1 - .1 * mulus(p); if (gerak === 'tarik') d *= .9 + .2 * mulus(p);
  if (gerak === 'geser') cx += (mulus(p) - .5) * .9; if (gerak === 'putar') cx += Math.sin((p - .5) * 1.2) * d * .4;
  if (shot === 'atas') cy = ty + d * .55; if (shot === 'bawah') cy = .3;
  if ((a.efek || []).includes('getar') && lokal < .6) { cx += Math.sin(lokal * 90) * .08; cy += Math.cos(lokal * 70) * .08; }
  if (gerak === 'crane') { const k = mulus(lokal / Math.max(2, durasi * .85)); d = 3.6 + 8 * k; cy = ty + .25 + 3.4 * k; ty -= .3 * k; }
  cam.position.set(cx, cy, z + d); cam.up.set(shot === 'miring' ? .14 : 0, 1, 0); cam.lookAt(x, ty, z);
}

function teksGaris(t, x, y, px, warna = '#fff') {
  g.font = `900 ${px}px "Arial Black", Arial, sans-serif`; g.lineWidth = px * .2; g.strokeStyle = '#111'; g.lineJoin = 'round';
  g.strokeText(t, x, y); g.fillStyle = warna; g.fillText(t, x, y);
}
function subtitle(a, p) {
  if (!a.teks) return;
  let kuning = false;
  const kata = a.teks.split(/\s+/).map(k => { const mulai = k.startsWith('*'); if (mulai) kuning = true; const o = { t: k.replace(/\*/g, ''), k: kuning }; if (/\*\W*$/.test(k)) kuning = false; return o; });
  const bobot = kata.map(k => k.t.length + 2), total = bobot.reduce((x, y) => x + y, 0);
  let i = 0, jml = 0; while (i < kata.length - 1 && (jml += bobot[i]) < p * total) i++;
  let tampil, px = 54;
  if (gaya.sub === 'satu') tampil = [kata[i]];
  else if (gaya.sub === 'dua') { tampil = kata.slice(i - i % 2, i - i % 2 + 2); px = 46; }
  else { let s = 0; for (let j = 0; j < i; j++) if (/[.!?…]$/.test(kata[j].t)) s = j + 1; let e = s; while (e < kata.length - 1 && !/[.!?…]$/.test(kata[e].t)) e++;
    const mulai = s + Math.floor((i - s) / 9) * 9; tampil = kata.slice(mulai, Math.min(e + 1, mulai + 9)); px = 46; }
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = `900 ${px}px "Arial Black", Arial, sans-serif`;
  const besar = gaya.sub === 'kalimat', baris = [[]];
  for (const k of tampil) { const s = besar ? k.t.toUpperCase() : k.t, cur = baris[baris.length - 1];
    if (cur.length && g.measureText(cur.map(q => q.s).join(' ') + ' ' + s).width > W - 100) baris.push([{ s, k: k.k }]); else cur.push({ s, k: k.k }); }
  const y0 = H * .73 - (baris.length - 1) * px * .6;
  if (a.label) { g.textAlign = 'center'; teksGaris(a.label.toUpperCase(), W / 2, y0 - px, 26, '#ffd21f'); g.textAlign = 'left'; g.font = `900 ${px}px "Arial Black", Arial, sans-serif`; }
  baris.forEach((b, n) => { let x = (W - g.measureText(b.map(q => q.s).join(' ')).width) / 2;
    for (const q of b) { g.font = `900 ${px}px "Arial Black", Arial, sans-serif`; teksGaris(q.s, x, y0 + n * px * 1.2, px, q.k ? '#ffd21f' : '#fff'); x += g.measureText(q.s + ' ').width; } });
}

const titik = acak(99), P = Array.from({ length: 260 }, () => [titik(), titik(), titik()]);
function lapisan(a, lokal, t) {
  const ada = e => (a.efek || []).includes(e);
  if (ada('hujan')) { g.strokeStyle = 'rgba(200,225,255,.55)'; g.lineWidth = 2; for (const [x, y, s] of P) { const yy = (y * H + t * (1100 + s * 500)) % H; g.beginPath(); g.moveTo(x * W, yy); g.lineTo(x * W - 8, yy + 36); g.stroke(); } }
  for (const [nama, warna, jatuh] of [['debu', 'rgba(255,230,180,.6)', 25], ['daun', '#8fbf3f', 160]]) if (ada(nama)) { g.fillStyle = warna; for (const [x, y, s] of P.slice(0, nama === 'daun' ? 28 : 80)) { g.beginPath(); g.ellipse(x * W + Math.sin(t * 2 + s * 9) * 30, (y * H + t * jatuh * (s + .4)) % H, nama === 'daun' ? 12 : 3, nama === 'daun' ? 6 : 3, t * 3 + s * 9, 0, 7); g.fill(); } }
  if (ada('percikan') && lokal < .8) { g.fillStyle = '#bfe8ff'; for (const [x, y, s] of P.slice(0, 50)) { const vx = (x - .5) * 900, vy = -300 - y * 600; g.beginPath(); g.arc(W / 2 + vx * lokal, H * .68 + vy * lokal + 1400 * lokal * lokal, 4 + s * 7, 0, 7); g.fill(); } }
  if (ada('garis_cepat')) { g.strokeStyle = 'rgba(255,255,255,.75)'; for (const [x, y, s] of P.slice(0, 46)) { const sud = x * 6.283, r0 = 470 + ((y + t * 4) % 1) * 160; g.lineWidth = 2 + s * 6; g.beginPath(); g.moveTo(W / 2 + Math.cos(sud) * r0, H / 2 + Math.sin(sud) * r0 * 1.5); g.lineTo(W / 2 + Math.cos(sud) * 900, H / 2 + Math.sin(sud) * 1350); g.stroke(); } }
  if (ada('kilat') && lokal < .25) { g.fillStyle = `rgba(255,255,255,${1 - lokal * 4})`; g.fillRect(0, 0, W, H); }
}

function sinar(w, t) { // berkas cahaya matahari / bulan
  const p = w.sumber.clone().project(cam), x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H;
  g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y);
  const warna = w.L.malam ? '150,180,255' : '255,214,120', kuat = w.L.malam ? .07 : .05;
  for (let i = 0; i < 7; i++) {
    const sud = 1.25 + i * .24 + Math.sin(t * .35 + i * 2) * .035, lebar = .035 + .025 * (i % 3), gr = g.createLinearGradient(0, 0, Math.cos(sud) * 1200, Math.sin(sud) * 1200);
    gr.addColorStop(0, `rgba(${warna},${kuat * (1 + .35 * Math.sin(t * .8 + i))})`); gr.addColorStop(1, `rgba(${warna},0)`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(sud - lebar) * 1300, Math.sin(sud - lebar) * 1300); g.lineTo(Math.cos(sud + lebar) * 1300, Math.sin(sud + lebar) * 1300); g.fill();
  }
  g.restore();
}

window.frame = (t, q = .9) => {
  let i = data.adegan.findIndex(a => t < a.selesai); if (i < 0) i = data.adegan.length - 1;
  const a = data.adegan[i], w = dunia[i], lokal = t - a.mulai, durasi = a.selesai - a.mulai;
  WAKTU.value = t;
  for (const p of w.aktor) {
    const v = p.gambar ? 0 : laju(p.def.aksi, p.skala);
    p.s.position.x = p.bayang.position.x = p.x0 + v * (p.def.arah || 1) * (lokal - durasi / 2);
    if (p.gambar) { p.gambar(p.ctx, p.def, lokal); p.tex.needsUpdate = true; }
    else {
      p.baju.g.position.x = p.s.position.x; p.baju.perbarui(pose(p.def, lokal));
      p.baju.g.rotation.z = p.def.aksi === 'jatuh' ? -(p.def.arah || 1) * mulus(lokal / .7) * 1.45 : 0;
    }
  }
  w.gulir?.(lokal);
  for (const { s, p, k } of w.debu) { // kepulan debu di telapak kaki
    const umur = (lokal * 2.2 + k / 14) % 1, arah = p.def.arah || 1, v = laju(p.def.aksi, p.skala);
    s.position.set(p.s.position.x - arah * (umur * v * .45 + .08) + Math.sin(k * 7) * .09, .04 + umur * .22, p.s.position.z + .05 + Math.cos(k * 5) * .1);
    s.scale.setScalar(.06 + umur * (p.def.aksi === 'lari' ? .42 : .22)); s.material.opacity = (1 - umur) * .6;
  }
  const bukaan = w.buka ? mulus((lokal - .5) / 2.6) : 0;
  for (const k of w.kabut) {
    const sisi = k.x < 0 ? -1 : 1;
    k.s.position.set(k.x + Math.sin(t * k.v + k.z) * .7 + (k.depan ? sisi * bukaan * 4 : 0), k.y, k.z);
    k.s.material.opacity = k.depan ? 1 - bukaan : k.dasar;
  }
  kamera(a, w, lokal, durasi);
  gl.render(w.scene, cam);
  g.drawImage(gl.domElement, 0, 0, W, H);
  if (w.buka && bukaan < 1) { g.fillStyle = `rgba(150,166,196,${.55 * (1 - bukaan)})`; g.fillRect(0, 0, W, H); }
  if (w.sumber) sinar(w, t);
  const v = g.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .68); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${gaya.vinyet})`); g.fillStyle = v; g.fillRect(0, 0, W, H);
  lapisan(a, lokal, t);
  if (gaya.grain) { const r = acak(1 + Math.floor(t * 30)); g.fillStyle = `rgba(255,255,255,${gaya.grain * 3})`; for (let k = 0; k < 900; k++) g.fillRect(r() * W, r() * H, 2, 2); }
  if (a.waktu) { const [tmpt, jam = ''] = a.waktu.split('|'); g.fillStyle = 'rgba(20,12,8,.75)'; g.fillRect(36, 56, 230, 86); g.textAlign = 'left'; g.textBaseline = 'middle'; teksGaris(tmpt, 50, 80, 20, '#e8d9b0'); teksGaris(jam, 50, 115, 34); }
  if (a.angka) { g.textAlign = 'center'; g.textBaseline = 'middle'; teksGaris(a.angka, W / 2, H * .2, 130 * Math.min(1, .5 + lokal * 3), '#ffd21f'); }
  if (a.onomatope && lokal < 1.4) { g.save(); g.translate(W * .65, H * .24); g.rotate(-.15); g.textAlign = 'center'; teksGaris(a.onomatope, 0, 0, 84, '#ffd21f'); g.restore(); }
  if (data.subtitle !== false) subtitle(a, Math.min(.999, lokal / durasi));
  if (a.hook_teks && lokal < 3) { g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = Math.min(1, lokal * 5, (3 - lokal) * 3);
    String(a.hook_teks).split('\n').forEach((b, n) => teksGaris(b, W / 2, H * .13 + n * 78, 66, n ? '#ffd21f' : '#fff')); g.globalAlpha = 1; }
  // larut halus dari adegan sebelumnya supaya terasa satu video utuh
  if (i && lokal < .3 && lama.i === i - 1) { g.globalAlpha = 1 - lokal / .3; g.drawImage(lama.c, 0, 0); g.globalAlpha = 1; }
  else { lama.i = i; lama.c.getContext('2d').drawImage(out, 0, 0); }
  return out.toDataURL('image/jpeg', q);
};
window.siap = true;
// Putar di layar (tanpa MP4): buka index.html?cerita=../contoh/horor.json lewat server lokal.
const url = new URLSearchParams(location.search).get('cerita');
if (url) fetch(url).then(r => r.json()).then(d => { let s = 0; for (const a of d.adegan) { a.mulai = s; a.selesai = s += a.durasi || Math.max(2, (a.teks || '').split(/\s+/).length / 2.4); } window.init(d); const t0 = performance.now(); (function loop() { window.frame(((performance.now() - t0) / 1000) % s); requestAnimationFrame(loop); })(); });
