# Karakter Stickman 2D
Kode contoh: `stickman.js` (manusia), `hewan.js` (hewan). Digambar di canvas, dipasang sebagai bidang datar di dunia 3D.

```json
{"x":0,"z":0,"arah":1,"skala":0.85,"baju":"#3f7fb5","kulit":"#f2c79a","topi":"caping","emosi":"takut","aksi":"jalan"}
```
- `topi`: (kosong = rambut), caping, peci, topi, kerudung, uban
- `emosi`: netral, senang, sedih, marah, takut, kaget, bingung, sombong, menangis
- `aksi`: diam, jalan, lari, lompat, tunjuk, lambai, gemetar, jatuh, tertawa
- Hewan: `{"jenis":"kucing|anjing|burung","x":1,"emosi":"kaget"}`
- Tokoh yang sama: pakai baju, kulit, dan topi yang sama di semua adegan.

## Karakter Stickman 2D

| Nama               | Fungsi                                              |
| ------------------ | --------------------------------------------------- |
| Character Rigging  | Mengatur struktur pergerakan karakter.              |
| Bone Rig           | Mengatur tulang animasi.                            |
| IK System          | Mengatur posisi tangan dan kaki berdasarkan target. |
| FK System          | Mengatur pergerakan berdasarkan rotasi tulang.      |
| Walk Cycle         | Membuat animasi berjalan.                           |
| Run Cycle          | Membuat animasi berlari.                            |
| Jump Animation     | Membuat animasi melompat.                           |
| Idle Animation     | Membuat karakter bergerak saat diam.                |
| Fighting Animation | Membuat animasi pertarungan.                        |
| Facial Expression  | Mengatur ekspresi wajah.                            |
| Body Rotation      | Mengatur rotasi tubuh.                              |
| Squash and Stretch | Memberikan kesan elastis pada gerakan.              |
| Anticipation       | Memberikan gerakan persiapan sebelum aksi.          |
| Follow Through     | Membuat bagian tubuh mengikuti gerakan utama.       |
| Overlapping Action | Membuat bagian tubuh bergerak tidak bersamaan.      |
| Motion Smear       | Memberikan ilusi kecepatan gerakan.                 |

## Integrasi Stickman 2D dengan lingkungan 3D

| Nama                 | Fungsi                                                 |
| -------------------- | ------------------------------------------------------ |
| 2D-3D Compositing    | Menggabungkan karakter 2D dengan lingkungan 3D.        |
| Perspective Matching | Menyesuaikan perspektif karakter dengan lingkungan.    |
| Ground Contact       | Membuat kaki karakter terlihat menyentuh tanah.        |
| Contact Shadow       | Membuat bayangan pada titik kontak.                    |
| Cast Shadow          | Membuat bayangan karakter pada lingkungan.             |
| Ambient Occlusion    | Memberikan kesan kedalaman pada area pertemuan objek.  |
| Depth Matching       | Menyesuaikan kedalaman karakter dengan objek 3D.       |
| Occlusion Mask       | Membuat objek 3D dapat menutupi bagian karakter 2D.    |
| Z-Depth Compositing  | Mengatur posisi kedalaman visual.                      |
| Lighting Matching    | Menyamakan pencahayaan karakter dan lingkungan.        |
| Color Matching       | Menyamakan warna karakter dengan lingkungan.           |
| Reflection Matching  | Menyesuaikan pantulan karakter dengan lingkungan.      |
| Scale Matching       | Menyesuaikan ukuran karakter terhadap objek 3D.        |
| Foot Placement       | Menyesuaikan posisi kaki dengan permukaan tanah.       |
| Perspective Shadow   | Menyesuaikan bentuk bayangan dengan perspektif.        |
| Motion Integration   | Menyamakan gerakan karakter dengan kondisi lingkungan. |

## VFX dan efek aksi

| Nama              | Fungsi                                 |
| ----------------- | -------------------------------------- |
| Explosion Effect  | Membuat ledakan.                       |
| Fire Effect       | Membuat api.                           |
| Sparks Effect     | Membuat percikan api kecil.            |
| Shockwave         | Membuat gelombang kejut.               |
| Impact Effect     | Menunjukkan benturan.                  |
| Dust Burst        | Membuat debu menyebar akibat benturan. |
| Debris Effect     | Membuat pecahan benda berhamburan.     |
| Glass Shatter     | Membuat kaca pecah.                    |
| Metal Deformation | Membuat besi berubah bentuk.           |
| Wood Splinter     | Membuat kayu pecah menjadi serpihan.   |
| Water Splash      | Membuat percikan air.                  |
| Energy Aura       | Membuat aura energi.                   |
| Speed Lines       | Menunjukkan kecepatan gerakan.         |
| Afterimage        | Membuat bayangan gerakan tertinggal.   |
| Projectile Trail  | Membuat jejak proyektil.               |
| Screen Flash      | Memberikan kilatan layar.              |

## Interaksi karakter dengan objek 3D

| Nama                 | Fungsi                                      |
| -------------------- | ------------------------------------------- |
| Object Interaction   | Membuat karakter berinteraksi dengan objek. |
| Object Grabbing      | Membuat karakter mengambil objek.           |
| Object Throwing      | Membuat karakter melempar objek.            |
| Object Pushing       | Membuat karakter mendorong objek.           |
| Object Pulling       | Membuat karakter menarik objek.             |
| Object Collision     | Membuat objek mengalami benturan.           |
| Rigid Body Physics   | Mensimulasikan benda kaku.                  |
| Destruction Physics  | Mensimulasikan kehancuran objek.            |
| Cloth Simulation     | Mensimulasikan kain.                        |
| Rope Simulation      | Mensimulasikan tali.                        |
| Fluid Simulation     | Mensimulasikan cairan.                      |
| Particle Simulation  | Mensimulasikan partikel.                    |
| Footstep Interaction | Membuat kaki berinteraksi dengan tanah.     |
| Surface Deformation  | Membuat permukaan berubah akibat tekanan.   |
| Secondary Motion     | Menambahkan gerakan sekunder pada objek.    |

## Konsistensi tokoh (wajib)
Definisikan sekali, panggil dengan `id`:
```json
{"tokoh":{"aku":{"topi":"peci","baju":"#8a7452"}},
 "adegan":[{"karakter":[{"id":"aku","x":0,"emosi":"takut"}]}]}
```

## Pakaian & aktivitas 3D (pakaian.js)
- Tokoh tidak boleh telanjang: `celana` selalu ada; `baju` berwarna, atau `""` bila hanya bercelana.
- `celana`, `sepatu`, `aksesoris: ["ransel","syal"]`, `topi`: caping, peci, topi, helm.
- `aksi` tambahan: `tabur` (ember & butiran), `mancing` (pancing, ikan; `tarik` = detik ikan ditarik), `motor` (pakai latar `jalan_raya`, `topi:"helm"`, `warnaMotor`).
- Pakaian, aksesoris, dan alat wajib 3D. Aktivitas baru: tambah satu entri di `ALAT`.

## Bentuk 2,5D
Kepala bola 3D dengan wajah lukis, tangan lidi hitam, pakaian/aksesoris/benda 3D. `kulit` default putih; `rambut`, `topi:"uban"|"kerudung"` (`warnaKerudung`). Hewan masih bidang 2D.
