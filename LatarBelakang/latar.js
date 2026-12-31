// Latar 3D. Tiap latar: suasana + isi. Tambah latar baru: tambah satu entri.
import * as THREE from '../Engine/vendor/three.module.min.js';
import { BENDA, acak, m, rumput, air, tekstur, WAKTU } from '../Benda/benda.js';
export const LATAR = {
  desa:        { langit: ['#3f8fe0', '#cfeaff'], tanah: '#b08a5c', isi: [['rumah', 3], ['pohon', 6], ['kelapa', 4], ['semak', 8], ['batu', 5]], rumput: 1500, gunung: true, langkah: 'tanah' },
  sawah:       { langit: ['#4496e4', '#d8efff'], tanah: '#8f6b40', isi: [['tanaman', 14], ['kelapa', 6], ['pohon', 4]], rumput: 1800, gunung: true, langkah: 'rumput' },
  kebun:       { langit: ['#3f8fe0', '#d5eeff'], tanah: '#8d7a48', isi: [['pohon', 8], ['semak', 10], ['tanaman', 5], ['pagar', 3]], rumput: 3200, gunung: true, langkah: 'rumput' },
  sungai:      { langit: ['#4496e4', '#d8efff'], tanah: '#94774c', isi: [['pohon', 6], ['kelapa', 4], ['batu', 14], ['semak', 6]], rumput: 1600, gunung: true, air: true, langkah: 'tanah' },
  hutan_malam: { langit: ['#040b22', '#27477a'], tanah: '#37402f', isi: [['pohon', 16], ['semak', 14], ['batu', 7]], rumput: 2200, malam: true, langkah: 'rumput' },
  desa_malam:  { langit: ['#050d28', '#2d4f86'], tanah: '#5a4a38', isi: [['rumah', 3], ['pohon', 6], ['kelapa', 4], ['semak', 6]], rumput: 1200, malam: true, langkah: 'tanah' },
  jalan_raya:  { langit: ['#3f8fe0', '#cfeaff'], tanah: '#7f9a4c', isi: [], gunung: true, gulir: true, langkah: 'beton' },
  dalam_rumah: { langit: ['#3a2416', '#3a2416'], tanah: '#a9683c', dinding: '#b8793f', isi: [], langkah: 'kayu' },
  kantor:      { langit: ['#8fb8cc', '#8fb8cc'], tanah: '#c9c2b4', dinding: '#a9cbdc', isi: [], langkah: 'beton' },
  jalan:       { langit: ['#3f8fe0', '#cfeaff'], tanah: '#6a6d74', isi: [['rumah', 6], ['pohon', 6], ['lampu', 2]], gunung: true, langkah: 'beton' },
};
const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int k=0;k<5;k++){v+=a*n(p);p*=2.03;a*=.5;}return v;}`;
function langit(scene, L) {
  const geo = new THREE.SphereGeometry(70, 32, 20);
  const mt = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uT: WAKTU, atas: { value: new THREE.Color(L.langit[0]) }, bawah: { value: new THREE.Color(L.langit[1]) }, malam: { value: L.malam ? 1 : 0 } },
    vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uT,malam; uniform vec3 atas,bawah; varying vec3 p; ${NOISE}
      void main(){ vec3 d=normalize(p); float y=max(d.y,0.); vec3 c=mix(bawah,atas,smoothstep(0.,.38,y));
        vec2 q=vec2(atan(d.x,-d.z)*9., d.y*22.); float a=fbm(q+vec2(uT*.09,0.)); float awan=smoothstep(.43,.6,a)*smoothstep(.04,.11,y);
        vec3 wAwan=mix(mix(vec3(.72,.79,.9),vec3(1.),smoothstep(.42,.66,fbm(q+vec2(uT*.09,-.45)))), vec3(.2,.27,.42), malam);
        c=mix(c,wAwan,awan*(malam>.5?.7:.95));
        vec2 bq=vec2(atan(d.x,-d.z),d.y)*170.; c+=malam*step(.993,h(floor(bq)))*(1.-smoothstep(.15,.4,length(fract(bq)-.5)))*(1.-awan);
        gl_FragColor=vec4(c,1.); #include <colorspace_fragment>
      }`.replace('#include', '\n#include') });
  scene.add(new THREE.Mesh(geo, mt));
}
function gunung(scene, r, L) {
  // dua lapis punggung gunung bertekstur; yang jauh lebih pucat (perspektif atmosfer)
  const horizon = new THREE.Color(L.langit[1]);
  [[-44, 9.5, '#3d6272', .36], [-33, 6, '#356a38', .12]].forEach(([z, tinggi, warna, pucat], lapis) => {
    const geo = new THREE.PlaneGeometry(70, 1, 180, 24), p = geo.attributes.position, warnaV = [], c = new THREE.Color(), f = r() * 9;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), v = p.getY(i) + .5;
      const punggung = tinggi * (.55 + .28 * Math.sin(x * .19 + f) + .13 * Math.sin(x * .53 + f * 2) + .05 * Math.sin(x * 1.7));
      p.setY(i, v * punggung); p.setZ(i, (1 - v) * 5 + Math.sin(x * 1.3 + v * 7) * .35 * (1 - v));
      const lereng = Math.sin(x * 2.1 + v * 5 + Math.sin(x * .7) * 3) * .2 + (r() - .5) * .12;
      c.set(warna).multiplyScalar(1 + lereng + v * .12).lerp(horizon, pucat + (1 - v) * .25); if (L.malam) c.multiplyScalar(.28);
      warnaV.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(warnaV, 3));
    const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); o.position.set(0, -.3, z); scene.add(o);
  });
}
function teksturTanah(warna) {
  const t = tekstur(512, 512, (g, w) => { const r = acak(3); g.fillStyle = warna; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * w, s = 8 + r() * 45, gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, r() < .5 ? 'rgba(60,35,10,.22)' : 'rgba(255,235,190,.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
    for (let i = 0; i < 5000; i++) { g.fillStyle = r() < .5 ? 'rgba(45,28,10,.4)' : 'rgba(255,240,205,.35)'; const s = 1 + r() * 2.5; g.fillRect(r() * w, r() * w, s, s); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 16); return t;
}
export function buatLatar(scene, nama, toon, seed = 7) {
  const L = LATAR[nama] || LATAR.desa, r = acak(seed * 97 + 11);
  scene.background = new THREE.Color(L.langit[1]);
  scene.fog = new THREE.Fog(L.langit[1], L.malam ? 13 : 22, L.malam ? 40 : 75);
  if (!L.dinding) langit(scene, L);
  const tanah = m(scene, new THREE.PlaneGeometry(120, 120), L.gulir ? L.tanah : '#ffffff', 0, 0, 0, false, L.gulir ? undefined : teksturTanah(L.tanah)); tanah.rotation.x = -Math.PI / 2; tanah.castShadow = false;
  // kerikil
  const kerikil = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1), new THREE.MeshLambertMaterial(), 650), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < 650; i++) { o.position.set((r() - .5) * 18, .008, 6 - r() * 18); o.rotation.set(r() * 6, r() * 6, r() * 6); const s = .012 + r() * r() * .075; o.scale.set(s, s * .6, s); o.updateMatrix(); kerikil.setMatrixAt(i, o.matrix); kerikil.setColorAt(i, c.set(L.tanah).multiplyScalar(.65 + r() * .9)); }
  kerikil.castShadow = true; if (!L.gulir) scene.add(kerikil);
  if (L.dinding) {
    m(scene, new THREE.BoxGeometry(14, 7, .2), L.dinding, 0, 3.5, -3.2, toon);
    for (let x = -6.5; x < 7; x += .65) m(scene, new THREE.BoxGeometry(.04, 7, .03), new THREE.Color(L.dinding).multiplyScalar(.75), x, 3.5, -3.08);
    for (let z = -3; z < 6; z += .7) m(scene, new THREE.BoxGeometry(14, .006, .03), '#5a341c', 0, .012, z).castShadow = false;
    m(scene, new THREE.BoxGeometry(1.3, 2.6, .1), '#4a2c18', 2.3, 1.3, -3.05, toon);
    m(scene, new THREE.BoxGeometry(1.15, .95, .08), '#5a351c', -1.5, 2.6, -3.05, toon); m(scene, new THREE.BoxGeometry(.95, .75, .09), '#9ec4d8', -1.5, 2.6, -3.04);
  } else if (L.rumput) rumput(scene, r, L.rumput, 20, 17, L.malam ? ['#355f38', '#47744a', '#2a4c33'] : undefined, -3);
  if (L.air) { air(scene, 60, 3.6, 0, -4.6); for (let i = 0; i < 90; i++) m(scene, new THREE.DodecahedronGeometry(.07 + r() * .12), '#968f80', (r() - .5) * 22, .03, -4.6 + (i % 2 ? 1.85 : -1.85) + (r() - .5) * .3).scale.y = .55; }
  for (const [jenis, n] of L.isi) for (let i = 0; i < n; i++) {
    const g = new THREE.Group(), sisi = i % 2 ? -1 : 1; let x, z;
    if (jenis === 'pohon' || jenis === 'kelapa') { x = sisi * (2 + r() * 8); z = -(L.air ? 8 : 4) - r() * 12; if (i < 2) { x = sisi * (2.1 + r()); z = L.air ? -7 : -3.5 - r(); } }
    else if (jenis === 'rumah') { x = sisi * (2 + r() * 6); z = -9 - r() * 9; }
    else { x = sisi * (1.3 + r() * 7); z = -1.2 - r() * 10; }
    if (L.air && z < -2.6 && z > -6.6) z = -1.8;
    g.position.set(x, 0, z); g.rotation.y = jenis === 'pohon' ? r() * 6 : (r() - .5) * .5; BENDA[jenis](g, r, toon, {}); scene.add(g);
  }
  if (L.gunung) gunung(scene, r, L);
  return L;
}
