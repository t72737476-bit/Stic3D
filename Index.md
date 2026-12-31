# Index — Animasi Stickman 2D + Latar 3D

## Pemicu
`/stickman2d-<gaya> <ide cerita>` — gaya: **horor, edukasi, vs, logika**. Teks biasa tanpa garis miring juga berlaku.
Tanpa ide → tanyakan idenya saja.

## Alur
1. Baca `Styles/<gaya>.md`, `Naskah/naskah.md`, `Naskah/hook.md`. Catat ide ke `Ide/ide.md`: `- tanggal | gaya | ide`.
2. Tulis naskah sesuai `Naskah/` (3 hook, tabel adegan, narasi bersih). Lalu BERHENTI, minta file audio (wav/mp3/ogg).
3. Setelah audio diterima: tulis **satu** `cerita.json` (tiap adegan diberi `babak`) (contoh: `contoh/<gaya>.json`; aktivitas: `contoh/tabur_pupuk.json`, `mancing.json`, `motor.json`).
4. Render: `python Engine/render.py cerita.json narasi.mp3 -o hasil.mp4`
5. Cek 4–6 frame hasil (`ffmpeg -i hasil.mp4 -vf "fps=6/DURASI,tile=6x1" -frames:v 1 cek.jpg`). Perbaiki yang salah, kirim MP4.

## cerita.json
```
{ "gaya", "ide", "musik"?, "tokoh"?: {id: {baju, topi, kulit, jenis}}, "adegan": [ {
  "teks": "kalimat narasi persis, *kata kuning*",
  "latar", "karakter": [], "hewan": [], "benda": [], "efek": [], "sfx": [],
  "shot"?, "gerak"?, "fokus"?: indeks aktor, "label"?: nama pembicara,
  "waktu"?: "LOKASI|18:05", "angka"?: "100", "onomatope"?: "BRAK!", "mulai"?: detik } ] }
```
Teks semua adegan digabung = naskah. Waktu adegan dihitung otomatis dari audio; isi `mulai` hanya jika meleset.

## Peta file (buka hanya yang perlu)
| Perlu | File |
|---|---|
| Naskah & hook | `Naskah/naskah.md`, `hook.md` |
| Cara render di alatmu | `Platform/<alat>/panduan.md` |
| Aturan memilih efek | `Catatan/catatan.md` |
| Tokoh | `Karakter/karakter.md` |
| Latar & benda | `LatarBelakang/latar.md` |
| Kamera | `Cinematic/cinematic.md` |
| Efek | `Effect/effect.md` |
| Emosi | `Emosional/emosional.md`, `hewan.md` |
| Suara | `Audio/audio.md` |

## Wajib
- Tokoh berulang harus lewat `tokoh` + `id`.
- Saat cek hasil: bentuk benda jelas, tokoh konsisten, tidak terpotong, subtitle tidak menutupi wajah.

## PONYTAIL (wajib)
- Langsung ke inti. Tanpa pembukaan, penutup, atau penjelasan yang tidak diminta.
- Pakai mesin yang ada. Jangan menulis ulang kode animasi; cukup tulis `cerita.json`.
- Butuh hal baru → tambah satu fungsi/entri kecil, tulis hanya bagian itu.
- Revisi → ubah baris yang salah saja.
- Jangan baca `.js`/`.py` kecuali mau menambah fitur atau ada error.
- Hemat tidak berarti melewati langkah 5 (cek hasil).
