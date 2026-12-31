# Claude app (sandbox cloud)
- Pasang: unggah `skill-animasi.zip` di pengaturan Skills (perlu fitur eksekusi kode).
- Folder skill biasanya hanya-baca: salin ke folder kerja dulu (`cp -r <folder-skill> ./kerja`), render di sana.
- Three.js sudah disertakan; tidak perlu CDN.
- Cek `python -c "import playwright"` dan ffmpeg. Coba `pip install playwright`. Chromium: `playwright install chromium`; bila diblokir, pakai chromium sistem (`CHROME=/path`). Bila tidak ada sama sekali, katakan terus terang; jangan mengganti mesin diam-diam.
- Ide: berikan isi `ide.md` terbaru ke pengguna karena sandbox tidak permanen.
