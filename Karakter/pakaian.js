// Pakaian, aksesoris, dan perlengkapan 3D yang mengikuti sendi stickman. Satuan = piksel canvas (kaki di y=0, ke atas positif).
import * as THREE from '../Engine/vendor/three.module.min.js';
import { TABUR_HZ, wajah } from './stickman.js';
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), atas = V(0, 1, 0);
const tinta = new THREE.MeshBasicMaterial({ color: '#1b1210', side: THREE.BackSide, transparent: true });
function benda(grp, geo, warna, garis = 6) {
  const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: warna, roughness: .75, transparent: true }));
  if (garis) { geo.computeBoundingBox(); const u = geo.boundingBox.getSize(V(0, 0, 0)), l = new THREE.Mesh(geo, tinta); l.scale.set(1 + 2 * garis / Math.max(u.x, 30), 1 + 2 * garis / Math.max(u.y, 30), 1 + 2 * garis / Math.max(u.z, 30)); o.add(l); }
  o.castShadow = true; grp.add(o); return o;
}
const tabung = (g, w, r1, r2, garis = 6) => benda(g, new THREE.CylinderGeometry(r2, r1, 1, 16), w, garis);
const bola = (g, w, r, garis = 5) => benda(g, new THREE.SphereGeometry(r, 18, 14), w, garis);
const kotak = (g, w, x, y, z, garis = 5) => benda(g, new THREE.BoxGeometry(x, y, z), w, garis);
function rentang(o, a, b) { const d = b.clone().sub(a); o.position.copy(a).addScaledVector(d, .5); o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(atas, d.normalize()); }
const acak = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

export function buatPakaian(def, skala) {
  const g = new THREE.Group(), u = skala / 300; g.scale.setScalar(u);
  const { kulit = '#f6f2ec', rambut = '#231815', emosi = 'netral', baju = '#3f7fb5', celana = '#2d3e63', sepatu = '#3a2416', topi = '', aksi, arah = 1, aksesoris = [] } = def;
  const P = ([x, y], z = 0) => V(x - 256, 740 - y, z);
  // celana
  const pinggang = tabung(g, celana, 52, 47);
  const kaki = [0, 1].map(() => ({ paha: tabung(g, celana, 23, 30), betis: tabung(g, celana, 19, 23), lutut: bola(g, celana, 23, 0), sepatu: benda(g, new THREE.SphereGeometry(30, 18, 12), sepatu) }));
  // lengan & leher lidi hitam (2,5D)
  const HITAM = '#231b19';
  const tangan = [0, 1].map(() => ({ atas: tabung(g, HITAM, 11, 11, 0), bawah: tabung(g, HITAM, 11, 11, 0), siku: bola(g, HITAM, 11, 0), telapak: bola(g, HITAM, 21, 0) }));
  const leher = tabung(g, HITAM, 14, 14, 0);
  // baju
  let torso, lengan = [];
  if (baju) {
    const profil = [[0, -4], [52, 0], [50, 45], [58, 105], [66, 150], [54, 174], [26, 190], [0, 192]].map(([x, y]) => new THREE.Vector2(x, y));
    torso = new THREE.Group(); g.add(torso);
    benda(torso, new THREE.LatheGeometry(profil, 28), baju).scale.z = .68;
    for (let i = 0; i < 3; i++) bola(torso, '#f4ead0', 6, 2).position.set(0, 60 + i * 34, 45);
    for (const s of [-1, 1]) { const k = kotak(torso, '#f4ead0', 30, 12, 8, 3); k.position.set(s * 17, 172, 36); k.rotation.z = s * -.5; }
    lengan = [0, 1].map(() => ({ kain: tabung(g, baju, 13, 18, 4), bahu: bola(g, baju, 18, 0) }));
  }
  const sabuk = benda(g, new THREE.CylinderGeometry(53, 53, 18, 24), '#4a2d17', 3); sabuk.scale.z = .72;
  const ransel = aksesoris.includes('ransel') ? kotak(g, '#c0552f', 66, 110, 55) : null;
  const syal = aksesoris.includes('syal') ? benda(g, new THREE.TorusGeometry(40, 13, 10, 28), '#d63a2f', 3) : null;
  // kepala bola 3D; wajah dilukis pada permukaan depannya
  const kepala = new THREE.Group(); g.add(kepala);
  benda(kepala, new THREE.SphereGeometry(132, 40, 30), kulit, 7);
  const cw = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), cx = cw.getContext('2d');
  const tex = new THREE.CanvasTexture(cw); tex.colorSpace = THREE.SRGBColorSpace;
  const muka = new THREE.Mesh(new THREE.SphereGeometry(133.5, 48, 40, Math.PI / 2 - 1.1, 2.2, Math.PI / 2 - 1.1, 2.2), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .75, depthWrite: false }));
  kepala.add(muka);
  const helai = (geo, w = rambut) => benda(kepala, geo, w, 4);
  if (topi !== 'kerudung') { const h = helai(new THREE.SphereGeometry(139, 40, 20, 0, 6.29, 0, 1.12), topi === 'uban' ? '#d8d8d8' : rambut); h.rotation.x = -.42;
    if (topi === 'uban') helai(new THREE.SphereGeometry(52, 20, 16), '#d8d8d8').position.set(0, 140, -30); }
  else { const h = helai(new THREE.SphereGeometry(147, 40, 30, Math.PI / 2 + .85, 4.58), def.warnaKerudung || '#2f7fd1'); h.material.side = THREE.DoubleSide; }
  const simbol = emosi === 'kaget' || emosi === 'bingung' ? (() => { const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), x = c.getContext('2d'), s = emosi === 'kaget' ? '!' : '?';
    x.font = '900 100px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#1b1210'; x.fillStyle = emosi === 'kaget' ? '#ffd21f' : '#ff4438'; x.strokeText(s, 64, 68); x.fillText(s, 64, 68);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); sp.scale.setScalar(120); g.add(sp); return sp; })() : null;
  const lukisWajah = t => { cx.clearRect(0, 0, 512, 512); cx.lineCap = cx.lineJoin = 'round'; cx.save(); cx.translate(256, 250); cx.scale(1.3, 1.3); wajah(cx, -5, emosi, t);
    cx.fillStyle = 'rgba(255,120,120,.32)'; for (const s of [-1, 1]) { cx.beginPath(); cx.ellipse(s * 92, 38, 24, 14, 0, 0, 7); cx.fill(); } cx.restore(); tex.needsUpdate = true; };
  if (topi === 'caping') { benda(kepala, new THREE.ConeGeometry(192, 120, 40), '#d9a441').position.y = 122; for (const r of [62, 122, 176]) { const c = benda(kepala, new THREE.TorusGeometry(r, 3, 6, 48), '#8a621f', 0); c.rotation.x = Math.PI / 2; c.position.y = 63 + (192 - r) * .625; } }
  if (topi === 'peci') benda(kepala, new THREE.CylinderGeometry(88, 108, 82, 32), '#232326').position.y = 128;
  if (topi === 'topi') { const d = benda(kepala, new THREE.SphereGeometry(132, 32, 16, 0, 6.29, 0, 1.45), '#e7b416'); d.position.y = 42; const lid = benda(kepala, new THREE.CylinderGeometry(88, 88, 10, 28), '#c99a0c'); lid.position.set(arah * 112, 72, 55); lid.scale.z = .75; }
  if (topi === 'helm') { const d = benda(kepala, new THREE.SphereGeometry(152, 36, 20, 0, 6.29, 0, 1.6), def.warnaHelm || '#d62f2f'); d.position.y = 28; const kaca = benda(kepala, new THREE.TorusGeometry(148, 13, 10, 40), '#22262e', 3); kaca.rotation.x = Math.PI / 2; kaca.position.y = 36; const strip = benda(kepala, new THREE.TorusGeometry(151, 7, 8, 40, Math.PI), '#fff', 0); strip.position.y = 30; strip.rotation.y = Math.PI / 2; }

  const alat = ALAT[aksi]?.(g, def);
  return {
    g,
    perbarui(J) {
      const hip = P(J.pinggul), bahu = P(J.bahu);
      rentang(pinggang, hip.clone().add(V(0, -30, 0)), hip.clone().add(V(0, 26, 0))); pinggang.scale.z = .7;
      J.kaki.forEach((q, i) => { const k = kaki[i], z = aksi === 'motor' ? q.s * 62 : q.s * 3, a = P(q.akar, z), l = P(q.lutut, z), e = P(q.ujung, z); rentang(k.paha, a, l); rentang(k.betis, l, e); k.lutut.position.copy(l);
        k.sepatu.position.set(e.x + J.arah * 14, e.y + 6, z + 8); k.sepatu.scale.set(1.45, .7, 1.05); });
      const d = bahu.clone().sub(hip).normalize();
      sabuk.position.copy(hip).addScaledVector(d, 14); sabuk.quaternion.setFromUnitVectors(atas, d);
      if (torso) { torso.position.copy(hip).add(V(0, 8, 0)); torso.quaternion.setFromUnitVectors(atas, d); torso.scale.y = bahu.distanceTo(hip) / 176; }
      if (baju) J.siku.forEach((q, i) => { const a = P(q.akar, 46), e = P(q.p, 58), m = a.clone().lerp(e, .6); rentang(lengan[i].kain, a, m); lengan[i].bahu.position.copy(a); });
      if (ransel) ransel.position.copy(bahu).lerp(hip, .45).add(V(-J.arah * 66, 0, -25));
      if (syal) { syal.position.copy(bahu).add(V(0, 8, 0)); syal.rotation.x = Math.PI / 2; syal.scale.y = .75; }
      kepala.position.copy(P(J.kepala, 16)); kepala.rotation.set(0, J.arah * (aksi === 'jalan' || aksi === 'lari' || aksi === 'motor' || aksi === 'mancing' ? .42 : .14) + Math.sin(J.t * .9) * .05, -J.miring);
      lukisWajah(J.t);
      J.siku.forEach((q, i) => { const k = tangan[i], a = P(q.akar, 46), s = P(q.p, 58), e = P(J.tangan[i].p, 66); rentang(k.atas, a, s); rentang(k.bawah, s, e); k.siku.position.copy(s); k.telapak.position.copy(e); });
      rentang(leher, bahu, kepala.position);
      if (simbol) { simbol.visible = J.t > .2; simbol.position.copy(kepala.position).add(V(175, 110, 40)); }
      alat?.(J, P);
    },
  };
}

// ===== perlengkapan aktivitas =====
const ALAT = {
  tabur(g, def) {
    const ember = new THREE.Group(); g.add(ember);
    benda(ember, new THREE.CylinderGeometry(56, 42, 82, 28, 1, true), '#2f86c9', 4).material.side = THREE.DoubleSide;
    const dasar = benda(ember, new THREE.CylinderGeometry(42, 42, 8, 28), '#2f86c9', 0); dasar.position.y = -38;
    const isi = benda(ember, new THREE.SphereGeometry(50, 20, 10, 0, 6.29, 0, 1.57), '#efe9dc', 0); isi.scale.y = .45; isi.position.y = 26;
    const bibir = benda(ember, new THREE.TorusGeometry(56, 6, 8, 32), '#1f5f91', 0); bibir.rotation.x = Math.PI / 2; bibir.position.y = 41;
    const N = 320, butir = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(5.5, 0), new THREE.MeshStandardMaterial({ color: '#f6f1e3', emissive: '#555044' }), N);
    butir.frustumCulled = false; g.add(butir); const o = new THREE.Object3D(), r = acak(41), acuan = Array.from({ length: N }, () => [r(), r(), r(), r()]);
    return (J, P) => {
      const a = def.arah || 1, pegang = P(J.tangan[a > 0 ? 0 : 1].p, 95); ember.position.copy(pegang).add(V(a * 8, -50, 0));
      // butiran lepas saat tangan diayun, jatuh parabola, lalu tinggal di tanah
      const lepas = P([J.bahu[0] + a * 140, J.bahu[1] + 40], 60);
      acuan.forEach(([p, q, s, w], i) => {
        const siklus = Math.floor(J.t * TABUR_HZ) - (i % 4), mulai = (siklus + .45 + (i / N) * .16) / TABUR_HZ, umur = J.t - mulai;
        let x = 0, y = -999, z = 0;
        if (siklus >= 0 && umur > 0) { const vx = a * (130 + p * 290), vy = 90 + q * 230, vz = (s - .35) * 260, G = 900;
          const jatuh = (vy + Math.sqrt(vy * vy + 2 * G * lepas.y)) / G, k = Math.min(umur, jatuh);
          x = lepas.x + vx * k; y = Math.max(4, lepas.y + vy * k - .5 * G * k * k); z = lepas.z + vz * k; }
        o.position.set(x, y, z); o.scale.setScalar(.6 + w * .7); o.updateMatrix(); butir.setMatrixAt(i, o.matrix);
      });
      butir.instanceMatrix.needsUpdate = true;
    };
  },
  mancing(g, def) {
    const batu = benda(g, new THREE.DodecahedronGeometry(70, 1), '#8f8b80'); batu.scale.set(1.15, .72, 1);
    const ruas = Array.from({ length: 14 }, (_, i) => tabung(g, i < 3 ? '#3a2416' : '#c89a52', 9 - i * .5, 8.5 - i * .5, 2));
    const benang = Array.from({ length: 18 }, () => tabung(g, '#f2f2f2', 1.6, 1.6, 0));
    const pelampung = new THREE.Group(); g.add(pelampung); bola(pelampung, '#e53323', 20, 3); bola(pelampung, '#fff', 17, 0).position.y = 13;
    const riak = [0, 1, 2].map(() => { const t = new THREE.Mesh(new THREE.TorusGeometry(1, .045, 6, 40), new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true })); t.rotation.x = Math.PI / 2; g.add(t); return t; });
    const ikan = new THREE.Group(); g.add(ikan); bola(ikan, '#f08a2b', 46).scale.set(1.5, .75, .45);
    const ekor = benda(ikan, new THREE.ConeGeometry(36, 60, 4), '#d96a14', 4); ekor.position.x = -92; ekor.rotation.z = -Math.PI / 2; ekor.scale.z = .2;
    bola(ikan, '#fff', 11, 2).position.set(40, 10, 24); bola(ikan, '#111', 5, 0).position.set(43, 10, 34);
    const air = new THREE.InstancedMesh(new THREE.SphereGeometry(8, 8, 6), new THREE.MeshBasicMaterial({ color: '#d8f4ff' }), 70); air.frustumCulled = false; g.add(air);
    const o = new THREE.Object3D(), r = acak(9), acuan = Array.from({ length: 70 }, () => [r(), r(), r()]);
    return (J, P) => {
      const a = def.arah || 1, t = J.t, ts = def.tarik ?? 3, k = J.sentak;
      batu.position.copy(P(J.pinggul, -10)).add(V(-a * 8, -55, 0));
      const tanganDepan = P(J.tangan[a > 0 ? 1 : 0].p, 70), tanganBelakang = P(J.tangan[a > 0 ? 0 : 1].p, 60);
      const pangkal = tanganBelakang.clone().add(V(-a * 45, -16, 0)), arahJoran = tanganDepan.clone().sub(tanganBelakang).normalize();
      arahJoran.y += .38 + .5 * k; arahJoran.normalize();
      const tengah = pangkal.clone().addScaledVector(arahJoran, 260), ujung = pangkal.clone().addScaledVector(arahJoran, 470).add(V(a * 30 * k, -20 - 110 * k, 0)); // melengkung saat ditarik
      const kurva = new THREE.QuadraticBezierCurve3(pangkal, tengah, ujung);
      ruas.forEach((m, i) => rentang(m, kurva.getPoint(i / 14), kurva.getPoint((i + 1) / 14)));
      const titikAir = V(a * 470, 14, 70), uIkan = Math.max(0, Math.min(1, (t - ts - .12) / .9));
      const terangkat = V(a * 250, 330, 90), posIkan = titikAir.clone().lerp(terangkat, uIkan); posIkan.y += Math.sin(uIkan * Math.PI) * 190;
      if (uIkan >= 1) { posIkan.x += Math.sin(t * 3) * 18; posIkan.y += Math.sin(t * 6) * 8; }
      const gigit = t < ts && t > ts - .8 ? Math.abs(Math.sin(t * 22)) * 22 : 0;
      const akhir = uIkan > 0 ? posIkan.clone().add(V(a * 62, 8, 0)) : titikAir.clone().add(V(0, Math.sin(t * 2.4) * 5 - gigit, 0));
      pelampung.visible = uIkan === 0; pelampung.position.copy(akhir);
      const kendur = new THREE.QuadraticBezierCurve3(ujung, ujung.clone().lerp(akhir, .5).add(V(0, -110 * (1 - k), 0)), akhir);
      benang.forEach((m, i) => rentang(m, kendur.getPoint(i / 18), kendur.getPoint((i + 1) / 18)));
      ikan.visible = uIkan > 0; ikan.position.copy(posIkan); ikan.scale.x = a; ikan.rotation.z = a * (1.15 * uIkan) + Math.sin(t * 17) * .22;
      riak.forEach((m, i) => { const umur = (t * (uIkan > 0 ? 1.3 : .55) + i / 3) % 1; m.position.set(titikAir.x, 13, titikAir.z); m.scale.setScalar(20 + umur * (uIkan > 0 ? 190 : 80)); m.material.opacity = (1 - umur) * .8; });
      const umur = t - ts - .12;
      acuan.forEach(([p, q, s], i) => { const sud = p * 6.28, v = 90 + q * 200, y = 14 + (260 + s * 360) * umur - 700 * umur * umur;
        o.position.set(titikAir.x + Math.cos(sud) * v * umur, umur > 0 && y > 0 ? y : -999, titikAir.z + Math.sin(sud) * v * umur); o.scale.setScalar(.5 + s); o.updateMatrix(); air.setMatrixAt(i, o.matrix); });
      air.instanceMatrix.needsUpdate = true;
    };
  },
  motor(g, def) {
    const a = def.arah || 1, warna = def.warnaMotor || '#1f7fd6', m = new THREE.Group(); g.add(m);
    const roda = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * 172, 82, 0); m.add(w);
      benda(w, new THREE.TorusGeometry(62, 21, 14, 40), '#1d1d22', 4); benda(w, new THREE.TorusGeometry(42, 7, 8, 32), '#cfd4da', 0);
      for (let i = 0; i < 4; i++) kotak(w, '#cfd4da', 88, 7, 8, 0).rotation.z = i * Math.PI / 4;
      bola(w, '#8b929a', 17, 0); return w; });
    const batang = (p, q, w, r) => rentang(tabung(m, w, r, r, 3), p, q);
    for (const z of [-28, 28]) { batang(V(a * 172, 82, z), V(a * 112, 285, z), '#c8ced6', 9); batang(V(-a * 172, 82, z), V(-a * 40, 130, z), '#8b929a', 10); }
    const badan = (x, y, sx, sy, sz, w) => { const b = bola(m, w, 50, 4); b.position.set(a * x, y, 0); b.scale.set(sx, sy, sz); return b; };
    badan(36, 178, 1.55, .95, .8, warna); badan(-78, 162, 1.75, .62, .7, warna); badan(-175, 188, 1.05, .42, .55, warna);
    badan(12, 112, 1.15, .72, .75, '#4a4f57');
    for (let i = 0; i < 4; i++) kotak(m, '#9aa1a9', 92, 6, 82, 0).position.set(a * 12, 92 + i * 14, 0);
    const jok = badan(-70, 190, 1.8, .28, .6, '#22222a'); jok.position.y = 192;
    badan(128, 245, .75, .9, .75, warna); const lampu = bola(m, '#fff3b0', 25, 3); lampu.position.set(a * 162, 258, 0); lampu.material.emissive.set('#998a40');
    batang(V(a * 112, 285, -75), V(a * 112, 285, 75), '#2b2b30', 8);
    batang(V(-a * 20, 92, 48), V(-a * 225, 112, 48), '#b9c0c8', 15);
    for (const s of [-1, 1]) { const sp = badan(s * 172, 164, 1.45, .3, .62, warna); sp.rotation.z = -s * a * .12; }
    const stop = bola(m, '#e22', 13, 2); stop.position.set(-a * 232, 188, 0);
    const asap = Array.from({ length: 12 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(20, 10, 8), new THREE.MeshBasicMaterial({ color: '#e9e6df', transparent: true, depthWrite: false })); g.add(s); return s; });
    return J => {
      roda.forEach(w => (w.rotation.z = -a * J.t * 14)); m.position.y = Math.sin(J.t * 38) * 2.2;
      asap.forEach((s, i) => { const u = (J.t * 1.6 + i / 12) % 1; s.position.set(-a * (235 + u * 270), 112 + u * 80 + Math.sin(i * 7) * 14, 48 + Math.cos(i * 5) * 24); s.scale.setScalar(.45 + u * 1.9); s.material.opacity = (1 - u) * .5; });
    };
  },
};
