# Hermes Agent
- Pasang: `python pasang.py hermes` (ke `~/.hermes/skills/`). Tiap skill jadi perintah `/nama`.
- Di aplikasi pesan: kirim MP4 sebagai lampiran; bila terlalu besar pakai `--fps 24`.

## Siapkan (sekali)
```bash
pip install numpy playwright && playwright install chromium   # + ffmpeg terpasang
python Engine/render.py contoh/horor.json -o tes.mp4          # uji
```
