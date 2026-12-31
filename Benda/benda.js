// Benda 3D prosedural. Tambah benda baru: tambah satu fungsi di BENDA.
import * as THREE from '../Engine/vendor/three.module.min.js';
export const WAKTU = { value: 0 }; // dipakai angin & air
export function acak(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
export function mat(warna, toon, map) { const o = { color: warna }; if (map) o.map = map; return toon ? new THREE.MeshToonMaterial(o) : new THREE.MeshLambertMaterial(o); }
export function m(grp, geo, warna, x = 0, y = 0, z = 0, toon, map) {
  const o = new THREE.Mesh(geo, mat(warna, toon, map)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; grp.add(o);
  if (toon) o.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), new THREE.LineBasicMaterial({ color: 0x1b1210 })));
  return o;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), silinder = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), bola = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
export function tekstur(lebar, tinggi, gambar) {
  const c = Object.assign(document.createElement('canvas'), { width: lebar, height: tinggi }); gambar(c.getContext('2d'), lebar, tinggi);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const kayu = () => tekstur(256, 256, (g, w, h) => { const r = acak(5); g.fillStyle = '#c89a62'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${90 + r() * 50},${50 + r() * 30},20,${.2 + r() * .4})`; g.lineWidth = 1 + r() * 3; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + r() * 14 - 7, w * .6, y + r() * 14 - 7, w, y + r() * 8 - 4); g.stroke(); } });
const goni = () => tekstur(256, 256, (g, w, h) => { const r = acak(8); g.fillStyle = '#c9a66b'; g.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 6) { g.fillStyle = 'rgba(90,60,25,.25)'; g.fillRect(i, 0, 2, h); g.fillRect(0, i, w, 2); } for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,230,180' : '80,50,20'},.35)`; g.fillRect(r() * w, r() * h, 3, 3); } });

// --- daun & rumput bergoyang ---
function bergoyang(material, kuat) {
  material.onBeforeCompile = s => { s.uniforms.uT = WAKTU; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float f = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.3;
    transformed.x += sin(uT * 1.8 + f) * ${kuat.toFixed(3)} * position.y;`); };
  material.customProgramCacheKey = () => 'goyang' + kuat; return material;
}
function geoDaun(panjang, lebar) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(lebar, panjang * .45, 0, panjang); s.quadraticCurveTo(-lebar, panjang * .45, 0, 0);
  return new THREE.ShapeGeometry(s, 4);
}
function sebar(grp, geo, warna, n, atur, kuat = .12) {
  const material = bergoyang(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: 0x0a1804 }), kuat);
  const im = new THREE.InstancedMesh(geo, material, n), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const w = atur(o, i); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(w || warna)); }
  im.castShadow = true; grp.add(im); return im;
}
function cabang(grp, a, b, r1, r2, toon) {
  const d = b.clone().sub(a), o = m(grp, silinder(r2, r1, d.length(), 7), '#6e4b2c', 0, 0, 0, false);
  o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o;
}
export function rumput(grp, r, jumlah, luasX, luasZ, warna = ['#4f9a36', '#67b341', '#3d8030', '#84bd45'], ofsZ = 0) {
  const geo = geoDaun(1, .075), pusat = Array.from({ length: Math.ceil(jumlah / 9) }, () => [(r() - .5) * luasX, (r() - .5) * luasZ + ofsZ]);
  sebar(grp, geo, warna[0], jumlah, (o, i) => { const p = pusat[i % pusat.length]; o.position.set(p[0] + (r() - .5) * .22, 0, p[1] + (r() - .5) * .22);
    o.rotation.set((r() - .5) * .7, r() * 3.14, (r() - .5) * .8); o.scale.setScalar(.18 + r() * .28); return warna[(r() * warna.length) | 0]; }, .28);
}
function pohonBerdaun(g, r, toon, o) {
  const puncak = V((r() - .5) * .25, 1.5, (r() - .5) * .2); cabang(g, V(0, 0, 0), puncak, .22, .12);
  for (let i = 0; i < 5; i++) cabang(g, V(0, 0, 0), V(Math.cos(i * 1.26) * .42, .02, Math.sin(i * 1.26) * .42), .09, .02); // akar
  const ujung = [];
  for (let i = 0; i < 6; i++) { const s = i * 1.05 + r(), mulai = V(0, 0, 0).lerp(puncak, .6 + r() * .4);
    const b = mulai.clone().add(V(Math.cos(s) * (.45 + r() * .5), .35 + r() * .8, Math.sin(s) * (.35 + r() * .4))); cabang(g, mulai, b, .09, .035); ujung.push(b);
    const c = b.clone().add(V((r() - .5) * .6, .2 + r() * .4, (r() - .5) * .5)); cabang(g, b, c, .035, .012); ujung.push(c); }
  ujung.push(puncak.clone().add(V(0, 1, 0))); cabang(g, puncak, ujung[ujung.length - 1], .09, .02);
  const hijau = ['#3f8f32', '#56a83c', '#2f7430', '#78b842', '#47993a'];
  sebar(g, geoDaun(.26, .11), hijau[0], 1100, (d, i) => { const p = ujung[i % ujung.length], a = r() * 6.28, b = Math.acos(2 * r() - 1), j = .48 * Math.cbrt(r());
    d.position.set(p.x + Math.sin(b) * Math.cos(a) * j, p.y + Math.cos(b) * j * .75, p.z + Math.sin(b) * Math.sin(a) * j); d.rotation.set(r() * 6, r() * 6, r() * 6); d.scale.setScalar(.7 + r() * .6); return hijau[(r() * 5) | 0]; }, .1);
  if (o?.buah) for (let i = 0; i < 14; i++) { const p = ujung[i % ujung.length]; m(g, bola(.075, 2), o.buah, p.x + (r() - .5) * .5, p.y - .3 - r() * .1, p.z + .25 + r() * .15, false); }
}
export function papanTeks(teks, w = 2, h = 1.2, latar, tinta = '#3a2210') {
  const tex = tekstur(512, Math.round(512 * h / w), (g, cw, ch) => {
    g.drawImage(kayu().image, 0, 0, cw, ch); if (latar) { g.globalAlpha = .75; g.fillStyle = latar; g.fillRect(0, 0, cw, ch); g.globalAlpha = 1; }
    g.strokeStyle = '#6a4322'; g.lineWidth = 16; g.strokeRect(8, 8, cw - 16, ch - 16);
    g.fillStyle = '#4a2e16'; for (const [x, y] of [[30, 30], [cw - 30, 30], [30, ch - 30], [cw - 30, ch - 30]]) { g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); }
    g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
    const baris = String(teks).split('\n'); let px = ch / (baris.length + .9);
    do { g.font = `900 ${px}px sans-serif`; px -= 4; } while (px > 16 && baris.some(b => g.measureText(b).width > 430));
    baris.forEach((b, i) => g.fillText(b, cw / 2, ch / 2 + (i - (baris.length - 1) / 2) * px * 1.15));
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, emissive: 0x222222, emissiveMap: tex }));
}
export function air(grp, lebar, dalam, x = 0, z = 0, bulat = false) {
  const geo = bulat ? new THREE.CircleGeometry(lebar / 2, 40) : new THREE.PlaneGeometry(lebar, dalam, 1, 1);
  const mt = new THREE.ShaderMaterial({ transparent: true, uniforms: { uT: WAKTU },
    vertexShader: 'varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
    fragmentShader: `uniform float uT; varying vec3 p;
      void main(){ float a=sin(p.x*3.1+uT*1.6+sin(p.z*2.3+uT))+sin(p.z*5.3-uT*2.2+p.x*1.7); float kilau=smoothstep(1.35,1.95,a);
        vec3 c=mix(vec3(.12,.42,.55),vec3(.45,.75,.85),.5+.25*a); c+=kilau*.55; gl_FragColor=vec4(c,.86); }` });
  const o = new THREE.Mesh(geo, mt); o.rotation.x = -Math.PI / 2; o.position.set(x, .035, z); grp.add(o); return o;
}
export const BENDA = {
  pohon: pohonBerdaun,
  kelapa(g, r, toon) {
    const titik = [V(0, 0, 0), V(.12, 1.2, 0), V(.32, 2.3, 0), V(.55, 3.2, 0)];
    for (let i = 0; i < 3; i++) cabang(g, titik[i], titik[i + 1], .18 - i * .03, .15 - i * .03);
    const p = titik[3];
    for (let i = 0; i < 9; i++) { const a = i * .7 + r() * .3, ujung = V(Math.cos(a) * 1.3, -.25 - r() * .3, Math.sin(a) * 1.3);
      const kurva = new THREE.QuadraticBezierCurve3(p, p.clone().add(V(ujung.x * .55, .55, ujung.z * .55)), p.clone().add(ujung));
      m(g, new THREE.TubeGeometry(kurva, 10, .018, 5), '#5d8a2c');
      sebar(g, geoDaun(.45, .045), '#3f9232', 36, (o, j) => { const u = (j >> 1) / 18, q = kurva.getPoint(u), t = kurva.getTangent(u); o.position.copy(q);
        const sisi = V(-t.z, -.55, t.x).multiplyScalar(j % 2 ? 1 : -1); sisi.y = -.55; o.quaternion.setFromUnitVectors(V(0, 1, 0), sisi.add(t.multiplyScalar(.6)).normalize()); o.scale.setScalar(1 - u * .45); }, .03); }
    for (let i = 0; i < 4; i++) m(g, bola(.11, 2), '#7c8f2e', p.x + Math.cos(i * 1.6) * .13, p.y - .14, p.z + Math.sin(i * 1.6) * .13);
  },
  batu(g, r, toon) { const geo = bola(.3 + r() * .2, 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .18 * Math.sin(p.getX(i) * 17 + p.getY(i) * 23 + p.getZ(i) * 13); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .62, p.getZ(i) * k); } geo.computeVertexNormals(); m(g, geo, ['#8d8d88', '#a19b8f', '#77786f'][(r() * 3) | 0], 0, .12, 0).rotation.y = r() * 6; rumput(g, r, 18, .9, .6); },
  semak(g, r) { sebar(g, geoDaun(.2, .1), '#4d9a38', 220, o => { const a = r() * 6.28, j = Math.sqrt(r()) * .5; o.position.set(Math.cos(a) * j, r() * .5 * (1 - j), Math.sin(a) * j); o.rotation.set(r() - .5, r() * 6, r() * 2 - 1); return ['#4d9a38', '#6bb247', '#357a2e'][(r() * 3) | 0]; }); },
  rumah(g, r, toon) {
    m(g, box(2.4, 1.7, 1.8), '#e8d5ad', 0, .85, 0, toon); m(g, box(2.5, .22, 1.9), '#8b8274', 0, .11, 0, toon);
    const bentuk = new THREE.Shape(); bentuk.moveTo(-1.2, 0); bentuk.lineTo(1.2, 0); bentuk.lineTo(0, .85);
    m(g, new THREE.ExtrudeGeometry(bentuk, { depth: 1.78, bevelEnabled: false }), '#d9c194', 0, 1.7, -.89, toon);
    for (const s of [-1, 1]) for (let baris = 0; baris < 6; baris++) for (let k = 0; k < 11; k++) { const u = (baris + .5) / 6, t = m(g, box(.3, .05, .21), ['#b5452f', '#a23b29', '#c4573a'][(r() * 3) | 0], s * 1.45 * (1 - u), 1.62 + u * 1.03, -1 + k * .2); t.rotation.z = -s * .62; }
    m(g, box(.6, 1.1, .06), '#ffffff', -.45, .55, .92, toon, kayu()); m(g, bola(.035), '#d8b13a', -.25, .55, .97);
    m(g, box(.68, .62, .05), '#6a4125', .55, 1, .92, toon); m(g, box(.56, .5, .06), '#8fc7e8', .55, 1, .93); m(g, box(.04, .5, .07), '#6a4125', .55, 1, .94);
  },
  meja(g, r, toon) { m(g, box(2.2, .12, 1), '#ffffff', 0, .72, 0, toon, kayu()); for (const x of [-.95, .95]) for (const z of [-.38, .38]) m(g, box(.12, .7, .12), '#b08050', x, .35, z, toon, kayu()); },
  papan(g, r, toon, o) { for (const x of [-.75, .75]) m(g, silinder(.06, .08, 1.5, 8), '#a5784a', x, .75, -.06, toon, kayu()); const d = m(g, box(2.1, 1.2, .08), '#a87a48', 0, 1.65, 0, toon, kayu()); const p = papanTeks(o.teks || '', 2.04, 1.14, o.warna, o.tinta); p.position.set(0, 1.65, .048); g.add(p); rumput(g, r, 45, 2, .4); },
  karung(g, r, toon, o) {
    // karung goni: dasar rata, badan gemuk persegi, mulut terikat dengan lipatan kain
    const profil = [[0, 0], [.34, .005], [.4, .07], [.41, .5], [.37, .66], [.24, .75], [.1, .79], [.13, .86], [.22, .95], [.17, .96], [0, .86]].map(([x, y]) => new THREE.Vector2(x, y));
    const geo = new THREE.LatheGeometry(profil, 40), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), rr = Math.hypot(x, z);
      const kotak = 1 / Math.pow(Math.cos(a) ** 4 + Math.sin(a) ** 4, .25), lipat = y > .8 ? 1 + .3 * Math.sin(a * 6) : 1 + .035 * Math.sin(a * 9 + y * 11);
      p.setXYZ(i, Math.cos(a) * rr * kotak * lipat, y + (y > .9 ? .05 * Math.sin(a * 3) : 0), Math.sin(a) * rr * kotak * lipat * .68); }
    geo.computeVertexNormals(); m(g, geo, o.warna || '#ffffff', 0, 0, 0, false, goni()).material.side = THREE.DoubleSide;
    const tali = m(g, new THREE.TorusGeometry(.115, .028, 8, 24), '#c0392b', 0, .79, 0); tali.rotation.x = Math.PI / 2; tali.scale.y = .75;
    const label = papanTeks(o.teks || 'PADI', .46, .24, '#e9d9a6'); label.position.set(0, .36, .31); g.add(label);
    sebar(g, geoDaun(.05, .022), '#e8c552', 90, d => { d.position.set((r() - .3) * .8, .012 + r() * .02, .38 + r() * .25); d.rotation.set(-1.57, 0, r() * 6); }, 0);
  },
  tanaman(g, r, toon, o) { rumput(g, r, 260, 2.6, 1.6, o.warna ? [o.warna] : undefined); },
  lampu(g, r, toon) { m(g, silinder(.05, .07, 2.4), '#333', 0, 1.2, 0, toon); m(g, bola(.16), '#ffe9a0', 0, 2.5, 0).material = new THREE.MeshBasicMaterial({ color: 0xffe9a0 }); const l = new THREE.PointLight(0xffc060, 8, 8); l.position.y = 2.4; g.add(l); },
  pagar(g, r, toon) { for (let i = -3; i <= 3; i++) m(g, box(.11, .75 + r() * .15, .08), '#d8b080', i * .4, .4, 0, toon, kayu()); m(g, box(2.6, .08, .06), '#c09060', 0, .55, .05, toon, kayu()); },
  cabai(g, r, toon, o) { // "layu": true untuk tanaman sakit
    const layu = o.layu; for (let n = 0; n < (o.jumlah || 3); n++) { const x = (n - ((o.jumlah || 3) - 1) / 2) * .55, atasY = layu ? .42 : .62;
      cabang(g, V(x, 0, 0), V(x + (layu ? .14 : 0), atasY, 0), .028, .015);
      sebar(g, geoDaun(.17, .065), '#3f9232', 90, d => { const a = r() * 6.28, j = Math.sqrt(r()) * .25, y = .18 + r() * atasY; d.position.set(x + Math.cos(a) * j + (layu ? .08 : 0), y, Math.sin(a) * j); d.rotation.set(layu ? 2.6 + r() * .5 : r() - .5, r() * 6, layu ? r() * .4 : r() * 2 - 1); return layu ? ['#9a8a2c', '#8a6a24', '#b59a3a'][(r() * 3) | 0] : ['#3f9232', '#57ab3d', '#2f7a2c'][(r() * 3) | 0]; }, .06);
      for (let i = 0; i < (layu ? 2 : 6); i++) { const a = r() * 6.28, c = m(g, new THREE.ConeGeometry(.028, .17, 8), layu ? '#7a3a22' : '#e02a1f', x + Math.cos(a) * .19, .22 + r() * atasY * .7, Math.abs(Math.sin(a)) * .2 + .05); c.rotation.z = Math.PI + (r() - .5) * .5; } }
  },
  genangan(g) { air(g, 1.8, 1.2, 0, 0, true).scale.set(1, .65, 1); },
  kolam(g, r) { air(g, 4, 2.4, 0, 0, true).scale.set(1, .6, 1); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.28; m(g, bola(.11 + r() * .07), '#948f82', Math.cos(a) * 2.03, .04, Math.sin(a) * 1.23).scale.y = .6; } },
  truk(g, r, toon, o) { m(g, box(2.3, 1.2, 1.2), o.warna || '#3c9a4a', -.4, 1.1, 0, toon); m(g, box(.9, 1, 1.15), '#eee', 1.3, 1, 0, toon); m(g, box(.5, .4, 1.17), '#8fc7e8', 1.5, 1.2, 0, toon); for (const x of [-1, .2, 1.35]) for (const z of [-.6, .6]) m(g, silinder(.34, .34, .2, 16), '#222', x, .34, z, toon).rotation.x = Math.PI / 2; },
};
