#!/usr/bin/env python3
"""python pasang.py claude-code|codex|gemini-cli|antigravity|hermes"""
import shutil, sys
from pathlib import Path
TUJUAN = {"claude-code": ".claude/skills", "codex": ".agents/skills", "gemini-cli": ".gemini/skills",
          "antigravity": ".gemini/config/skills", "hermes": ".hermes/skills"}
if len(sys.argv) != 2 or sys.argv[1] not in TUJUAN: sys.exit(__doc__)
base = Path.home()/TUJUAN[sys.argv[1]]; utama = base/"skill-animasi"; src = Path(__file__).resolve().parent
if src != utama:
    ide = utama/"Ide"/"ide.md"; lama = ide.read_text(encoding="utf-8") if ide.exists() else None
    shutil.copytree(src, utama, dirs_exist_ok=True)
    if lama: ide.write_text(lama, encoding="utf-8")   # jangan timpa ide tersimpan
for g in ("horor", "edukasi", "vs", "logika"):
    d = base/f"stickman2d-{g}"; d.mkdir(parents=True, exist_ok=True)
    (d/"SKILL.md").write_text(f"""---
name: stickman2d-{g}
description: Video animasi stickman 2D gaya {g} (MP4). Pakai saat pengguna memanggil stickman2d-{g} diikuti ide cerita.
---
Baca `{utama.as_posix()}/Index.md`, jalankan dengan gaya **{g}** dan ide dari pengguna.
""", encoding="utf-8")
print("Terpasang di", base)
