# Latar Belakang 3D (Three.js)
**Siap pakai** (`latar`): desa, desa_malam, sawah, kebun, hutan_malam, dalam_rumah, kantor, jalan.
**Benda** (`benda[].jenis`): pohon, kelapa, batu, rumah, meja, papan (`teks`), karung, tanaman, lampu, pagar, genangan, truk (`warna`). Posisi `x`, `z` (negatif = belakang), `skala`.

Latar baru: tambah satu entri di `latar.js`. Benda baru: tambah satu fungsi di `../Benda/benda.js`:
```js
sumur(g, r, t) { m(g, new THREE.CylinderGeometry(.6,.6,.7,16), '#888', 0, .35, 0, t); },
```

## Detail bangunan 3D

| Nama                    | Fungsi                                    |
| ----------------------- | ----------------------------------------- |
| Roof Tile Variation     | Membuat genteng memiliki warna berbeda.   |
| Broken Roof Tiles       | Membuat genteng pecah atau rusak.         |
| Roof Moss               | Menambahkan lumut pada atap.              |
| Wall Cracks             | Membuat retakan pada dinding.             |
| Wall Stains             | Menambahkan noda pada tembok.             |
| Concrete Damage         | Membuat beton mengalami kerusakan.        |
| Window Reflection       | Memberikan pantulan pada kaca jendela.    |
| Broken Glass            | Membuat kaca pecah.                       |
| Door Details            | Menambahkan detail pintu.                 |
| Metal Corrosion         | Memberikan korosi pada logam.             |
| Wood Grain              | Menampilkan serat kayu.                   |
| Wood Decay              | Memberikan efek kayu lapuk.               |
| Pipe Details            | Menambahkan detail pipa.                  |
| Electrical Cables       | Menambahkan kabel listrik.                |
| Building Debris         | Menambahkan puing bangunan.               |
| Architectural Variation | Membuat bentuk bangunan lebih bervariasi. |

## Lingkungan 3D

| Nama                    | Fungsi                                       |
| ----------------------- | -------------------------------------------- |
| Terrain Variation       | Membuat permukaan tanah tidak seragam.       |
| Grass Variation         | Membuat rumput berbeda tinggi dan warna.     |
| Foliage Variation       | Membuat variasi tanaman.                     |
| Tree Variation          | Membuat pohon berbeda bentuk dan ukuran.     |
| Fallen Leaves           | Menambahkan daun berguguran.                 |
| Ground Debris           | Menambahkan benda kecil di tanah.            |
| Rock Variation          | Membuat batu berbeda bentuk dan warna.       |
| Mud Effect              | Membuat permukaan berlumpur.                 |
| Puddle Effect           | Membuat genangan air.                        |
| Footprint Decals        | Menambahkan bekas langkah kaki.              |
| Tire Tracks             | Menambahkan bekas ban kendaraan.             |
| Ground Cracks           | Membuat retakan tanah.                       |
| Environmental Clutter   | Menambahkan benda-benda kecil di lingkungan. |
| Background Layering     | Membuat kedalaman lingkungan.                |
| Atmospheric Perspective | Membuat objek jauh terlihat lebih samar.     |

## Cuaca dan atmosfer 3D

| Nama             | Fungsi                                      |
| ---------------- | ------------------------------------------- |
| Rain Effect      | Membuat hujan.                              |
| Heavy Rain       | Membuat hujan deras.                        |
| Fog Effect       | Membuat kabut.                              |
| Mist Effect      | Membuat kabut tipis.                        |
| Wind Effect      | Membuat lingkungan bereaksi terhadap angin. |
| Dust Particles   | Membuat partikel debu beterbangan.          |
| Smoke Effect     | Membuat asap.                               |
| Lightning Effect | Membuat efek petir.                         |
| Cloud Animation  | Membuat awan bergerak.                      |
| Snow Effect      | Membuat salju turun.                        |
| Heat Haze        | Membuat distorsi akibat panas.              |
| Rain Splash      | Membuat percikan air hujan.                 |
| Wet Ground       | Membuat tanah terlihat basah.               |
| Atmospheric Haze | Membuat udara terlihat berkabut.            |

## Efek air dan permukaan

| Nama              | Fungsi                              |
| ----------------- | ----------------------------------- |
| Water Reflection  | Membuat pantulan air.               |
| Water Refraction  | Membuat pembiasan cahaya dalam air. |
| Water Ripple      | Membuat riak air.                   |
| Water Flow        | Membuat air mengalir.               |
| Water Dripping    | Membuat tetesan air.                |
| Puddle Reflection | Membuat pantulan pada genangan.     |
| Wetness Mask      | Mengatur area permukaan yang basah. |
| Mud Splash        | Membuat percikan lumpur.            |
| Water Distortion  | Membuat distorsi visual air.        |
| Surface Foam      | Membuat busa pada air.              |

## Tambahan
- Latar `sungai` (air beriak). Benda: `semak`, `kolam`, `genangan` (air). `pohon` bisa berbuah: `"buah":"#f0a020"`. `karung` bisa diberi label: `"teks":"PUPUK"`.
- Sudah otomatis: awan bergerak, matahari/bulan dengan berkas cahaya, gunung, kerikil, rumput bergoyang.
- Jangan ganti dengan bentuk polos (pohon bola/kotak). Benda baru wajib punya bentuk, tekstur, dan variasi warna.

- Latar `jalan_raya`: jalan dan pinggiran bergerak, khusus `aksi:"motor"`. Atur laju dengan `"kecepatan": 4` pada adegan.

- Benda `cabai`: `"jumlah":3`, `"layu":true`.
