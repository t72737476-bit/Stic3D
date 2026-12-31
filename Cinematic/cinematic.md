# Cinematic
Pilih seperlunya. Aturan: ../Catatan/catatan.md

**Didukung mesin** → `shot`: lebar, sedang, dekat, ekstrem, atas, bawah, miring · `gerak`: diam, dorong, tarik, geser, putar · `efek`: getar, kilat.
Teknik lain di bawah = referensi; pakai hanya jika mau menambah kode di Engine/engine.js.

## Cinematic camera

| Nama              | Fungsi                                           |
| ----------------- | ------------------------------------------------ |
| Establishing Shot | Memperlihatkan lokasi adegan.                    |
| Wide Shot         | Memperlihatkan area adegan secara luas.          |
| Medium Shot       | Memperlihatkan karakter dan sebagian lingkungan. |
| Close-up          | Memperlihatkan detail karakter atau objek.       |
| Extreme Close-up  | Memperlihatkan detail sangat dekat.              |
| Low Angle         | Mengambil gambar dari sudut bawah.               |
| High Angle        | Mengambil gambar dari sudut atas.                |
| Bird's-eye View   | Memperlihatkan adegan dari atas.                 |
| Dutch Angle       | Memberikan kemiringan pada sudut kamera.         |
| Tracking Shot     | Mengikuti pergerakan karakter.                   |
| Dolly In          | Menggerakkan kamera mendekati objek.             |
| Dolly Out         | Menggerakkan kamera menjauhi objek.              |
| Pan               | Menggerakkan kamera ke samping.                  |
| Tilt              | Menggerakkan kamera ke atas atau bawah.          |
| Orbit Camera      | Menggerakkan kamera mengelilingi objek.          |
| Crane Shot        | Menggerakkan kamera secara vertikal dan spasial. |
| Camera Shake      | Memberikan efek guncangan kamera.                |
| Rack Focus        | Memindahkan fokus antara objek.                  |
| Depth of Field    | Mengatur area fokus dan blur.                    |
| Motion Blur       | Memberikan efek buram akibat gerakan.            |

## Lighting dan bayangan

| Nama                | Fungsi                                           |
| ------------------- | ------------------------------------------------ |
| Global Illumination | Mensimulasikan pantulan cahaya dalam lingkungan. |
| Ambient Lighting    | Memberikan pencahayaan dasar.                    |
| Directional Light   | Mensimulasikan cahaya matahari.                  |
| Point Light         | Memberikan cahaya dari satu titik.               |
| Spot Light          | Memberikan cahaya berbentuk sorotan.             |
| Area Light          | Menghasilkan pencahayaan dari area tertentu.     |
| Rim Lighting        | Memberikan cahaya pada tepian karakter.          |
| Backlighting        | Memberikan cahaya dari belakang objek.           |
| Bounce Lighting     | Memberikan pantulan cahaya.                      |
| Soft Shadow         | Menghasilkan bayangan lembut.                    |
| Hard Shadow         | Menghasilkan bayangan tajam.                     |
| Contact Shadow      | Memperjelas kontak antarpermukaan.               |
| Volumetric Lighting | Memperlihatkan berkas cahaya di udara.           |
| Light Flicker       | Membuat cahaya berkedip.                         |
| Color Temperature   | Mengatur nuansa warna cahaya.                    |

## Post-processing dan finishing

| Nama                 | Fungsi                                        |
| -------------------- | --------------------------------------------- |
| Color Grading        | Mengatur tampilan warna keseluruhan.          |
| Color Correction     | Memperbaiki warna gambar.                     |
| Bloom                | Membuat cahaya terang menyebar.               |
| Vignette             | Menggelapkan bagian tepi gambar.              |
| Film Grain           | Menambahkan tekstur butiran film.             |
| Chromatic Aberration | Membuat pemisahan warna pada tepian gambar.   |
| Lens Distortion      | Memberikan distorsi lensa.                    |
| Sharpening           | Memperjelas detail gambar.                    |
| Exposure Control     | Mengatur tingkat kecerahan.                   |
| Tone Mapping         | Mengatur rentang kecerahan hasil render.      |
| Anti-Aliasing        | Menghaluskan tepian objek.                    |
| Render Compositing   | Menggabungkan hasil render dan elemen visual. |

## Aturan kamera
- Ingin menunjukkan wajah: `shot:"dekat"` (mesin maju halus dari medium). Jangan beruntun.
- Satu adegan satu gerak. Default tenang; potong cepat hanya gaya vs.
- Kabut pembuka: `efek:["kabut_buka"]` di adegan pertama; menutup tokoh lalu tersibak.

- `gerak:"crane"`: mulai dekat lalu naik menjauh, cocok untuk hook. Antaradegan larut halus otomatis. `"subtitle": false` bila tidak ingin teks.
