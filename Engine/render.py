#!/usr/bin/env python3
"""python Engine/render.py cerita.json [narasi.mp3|wav|ogg] [-o hasil.mp4] [--fps 30]"""
import argparse, base64, datetime, functools, http.server, json, os, re, shutil, subprocess, sys, tempfile, threading, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT/"Audio"))
import suara as S

p = argparse.ArgumentParser()
p.add_argument("cerita"); p.add_argument("narasi", nargs="?")
p.add_argument("-o", default="hasil.mp4"); p.add_argument("--fps", type=int, default=30)
a = p.parse_args()
data = json.loads(Path(a.cerita).read_text(encoding="utf-8"))
adegan = data["adegan"]

for x in adegan:
    for kunci in ("karakter", "hewan"):
        if kunci in x: x[kunci] = [{**data.get("tokoh", {}).get(k.get("id"), {}), **k} for k in x[kunci]]

def cek():
    """Tolak nama yang tidak dikenal mesin, supaya salah ketik tidak diam-diam hilang."""
    baca = lambda f: (ROOT/f).read_text(encoding="utf-8")
    latar = re.findall(r"^  (\w+):\s+\{ langit", baca("LatarBelakang/latar.js"), re.M)
    benda = re.findall(r"^  (\w+)(?:\(g|: )", baca("Benda/benda.js").split("export const BENDA")[1], re.M)
    sah = dict(latar=latar, benda=benda, gaya=["horor","edukasi","vs","logika"],
        emosi="netral senang sedih marah takut kaget bingung sombong menangis".split(),
        aksi="diam jalan lari lompat tunjuk lambai gemetar jatuh tertawa tabur mancing motor".split(),
        hewan=["kucing","anjing","burung"], efek="hujan kabut kabut_buka debu daun percikan garis_cepat kilat getar".split(),
        shot="lebar sedang dekat ekstrem atas bawah miring".split(), gerak="diam dorong tarik geser putar crane".split(),
        babak="hook tokoh masalah taruhan usaha rintangan titik_balik solusi bukti penutup".split())
    salah = []
    def c(jenis, v):
        if v is not None and v not in sah[jenis]: salah.append(f"{jenis} '{v}' tidak ada. Pilihan: {', '.join(sah[jenis])}")
    c("gaya", data.get("gaya"))
    for x in adegan:
        for k in ("latar","shot","gerak","babak"): c(k, x.get(k))
        for e in x.get("efek", []): c("efek", e)
        for b in x.get("benda", []): c("benda", b["jenis"])
        for k in x.get("karakter", []): c("emosi", k.get("emosi")); c("aksi", k.get("aksi"))
        for h in x.get("hewan", []): c("hewan", h.get("jenis")); c("emosi", h.get("emosi"))
        for s in x.get("sfx", []):
            if not hasattr(S, s["nama"]): salah.append(f"sfx '{s['nama']}' tidak ada di Audio/suara.py")
    if not data.get("demo"):  # syarat naskah: lihat Naskah/naskah.md
        babak = [x.get("babak") for x in adegan]
        kurang = [b for b in ("hook", "masalah", "taruhan", "rintangan", "titik_balik", "solusi", "penutup") if b not in babak]
        if kurang: salah.append("Naskah belum lengkap, babak hilang: " + ", ".join(kurang))
        if babak and babak[0] != "hook": salah.append("Adegan pertama harus babak 'hook'")
        awal = re.split(r"(?<=[.!?])\s", adegan[0].get("teks", "").strip())[0].split()
        if len(awal) > 12: salah.append(f"Kalimat hook terlalu panjang ({len(awal)} kata, maks 12)")
        if awal and awal[0].strip("*,.!").lower() in ("halo", "hai", "assalamualaikum", "pada", "suatu", "kali", "di"): salah.append("Hook jangan dibuka dengan salam/pengantar")
    if salah: sys.exit("\n".join(salah))
cek()

def ff(*args): return subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True, capture_output=True)
tmp = Path(tempfile.mkdtemp())

def baca_narasi(path):
    ff("-i", path, "-ac", "1", "-ar", str(S.SR), "-f", "f32le", str(tmp/"n.raw"))
    return np.fromfile(tmp/"n.raw", np.float32).astype(float)

def jeda(x):
    """Titik tengah jeda hening pada narasi."""
    n = S.SR//50; e = np.array([np.sqrt(np.mean(x[i:i+n]**2)) for i in range(0, len(x)-n, n)])
    diam = e < max(e.max()*.04, 1e-4); hasil, i = [], 0
    while i < len(diam):
        j = i
        while j < len(diam) and diam[j]: j += 1
        if j-i >= 10: hasil.append((i+j)/2*.02)
        i = j+1
    return hasil

narasi = baca_narasi(a.narasi) if a.narasi else None
# Waktu adegan: "mulai" manual > proporsi panjang teks, ditempel ke jeda narasi terdekat.
if narasi is not None:
    total = len(narasi)/S.SR + .5
    bobot = np.array([max(len(x.get("teks", "")), 12) for x in adegan], float)
    batas = np.concatenate([[0], np.cumsum(bobot)/bobot.sum()*total])
    hening = jeda(narasi)
    for i in range(1, len(adegan)):
        if "mulai" in adegan[i]: batas[i] = adegan[i]["mulai"]; continue
        dekat = [h for h in hening if abs(h-batas[i]) < 1.2 and h > batas[i-1]+.8]
        if dekat: batas[i] = min(dekat, key=lambda h: abs(h-batas[i]))
else:
    lama = [x.get("durasi") or max(2, len(x.get("teks", "").split())/2.4) for x in adegan]
    batas = np.concatenate([[0], np.cumsum(lama)]); total = batas[-1]
for i, x in enumerate(adegan): x["mulai"], x["selesai"] = float(batas[i]), float(batas[i+1])

def campur():
    n = int(total*S.SR); bus = np.zeros(n)
    def taruh(snd, t0, vol):
        s = int(t0*S.SR)
        if 0 <= s < n: bus[s:s+len(snd)] += vol*snd[:n-s]
    bahan = {"desa":"tanah","desa_malam":"tanah","sawah":"rumput","sungai":"tanah","jalan_raya":"beton","kebun":"rumput","hutan_malam":"rumput","dalam_rumah":"kayu","kantor":"beton","jalan":"beton"}
    gaya = data.get("gaya")
    for x in adegan:
        t0, d = x["mulai"], x["selesai"]-x["mulai"]
        efek = x.get("efek", [])
        amb = x.get("suasana", ["hujan"] if "hujan" in efek else ["jangkrik"] if "malam" in x.get("latar", "") else [])
        for nama in amb:
            snd = getattr(S, nama)(d); r = min(len(snd)//2, S.SR//4)
            snd[:r] *= np.linspace(0, 1, r); snd[-r:] *= np.linspace(1, 0, r); taruh(snd, t0, .35)
        for k in x.get("karakter", []):
            aksi = k.get("aksi")
            if aksi in ("jalan", "lari"):
                f = getattr(S, "langkah_"+bahan.get(x.get("latar"), "tanah"))
                for s in np.arange(0, d, .22 if aksi == "lari" else .39): taruh(f(), t0+s, .45)
            if aksi == "motor": taruh(S.motor(d), t0, .5)
            if aksi == "tabur":
                for s in np.arange(.55, d, 1.25): taruh(S.tabur(), t0+s, .5)
            if aksi == "mancing":
                ts = k.get("tarik", 3); taruh(S.gulung(1.2), t0+ts, .45); taruh(S.percikan(), t0+ts+.12, .8)
            if aksi == "jatuh": taruh(S.benturan(), t0+.45, .7)
            if aksi == "lompat": taruh(S.whoosh(), t0, .4)
            if k.get("emosi") == "kaget": taruh(S.kaget(), t0, .3)
        for h in x.get("hewan", []):
            if h.get("emosi") in ("kaget", "marah", "senang"):
                taruh(getattr(S, dict(kucing="meong", anjing="gonggong", burung="kicau")[h["jenis"]])(), t0+.1, .5)
        if "percikan" in efek: taruh(S.percikan(), t0, .7)
        if "kilat" in efek: taruh(S.petir(), t0, .7)
        for s in x.get("sfx", []): taruh(getattr(S, s["nama"])(), t0+s.get("t", 0)*d, s.get("vol", .6))
    musik = data.get("musik", {"horor":"drone", "edukasi":"ceria"}.get(gaya))
    if musik: taruh(getattr(S, musik)(total), 0, .18 if musik == "drone" else .3)
    if narasi is not None:
        nar = narasi/max(np.abs(narasi).max(), 1e-6)*.85
        lebar = S.SR//5; ada = np.convolve((np.abs(nar) > .03).astype(float), np.ones(lebar)/lebar, "same")
        ada = np.pad(ada, (0, max(0, n-len(ada))))[:n]
        bus *= 1-.6*np.minimum(1, ada*4)          # efek & musik mengalah saat narator bicara
        bus[:len(nar)] += nar[:n]
    bus = np.clip(bus/max(1, np.abs(bus).max()/.95), -1, 1)
    with wave.open(str(tmp/"mix.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(S.SR); w.writeframes((bus*32767).astype("<i2").tobytes())
campur()

class Diam(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Diam, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()

try: from playwright.sync_api import sync_playwright
except ImportError: sys.exit("Butuh Playwright: pip install playwright && playwright install chromium")

with sync_playwright() as pw:
    flags = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--no-sandbox"]
    try: br = pw.chromium.launch(args=flags)
    except Exception:
        exe = os.environ.get("CHROME") or next(filter(None, map(shutil.which, ("chromium", "chromium-browser", "google-chrome", "chrome"))), None)
        if not exe: sys.exit("Chromium tidak ada. Jalankan: playwright install chromium (atau set CHROME=/path/chrome)")
        br = pw.chromium.launch(executable_path=exe, args=flags)
    page = br.new_page(); salah = []
    page.on("pageerror", lambda e: salah.append(str(e)))
    page.goto(f"http://127.0.0.1:{srv.server_port}/Engine/index.html")
    try: page.wait_for_function("window.siap", timeout=30000)
    except Exception: sys.exit("Mesin gagal dimuat: " + "; ".join(salah))
    page.evaluate("d => window.init(d)", data)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(a.fps), "-i", "-", "-i", str(tmp/"mix.wav"),
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", a.o], stdin=subprocess.PIPE)
    N = int(total*a.fps)
    for i in range(N):
        enc.stdin.write(base64.b64decode(page.evaluate("t => window.frame(t)", i/a.fps).split(",")[1]))
        if i % (a.fps*5) == 0: print(f"{i}/{N} frame", flush=True)
    enc.stdin.close(); enc.wait(); br.close()
if enc.returncode: sys.exit("ffmpeg gagal")
catatan = ROOT/"Ide"/"ide.md"
if data.get("ide") and (not catatan.exists() or f"| {data['ide']}" not in catatan.read_text(encoding="utf-8")):
    try:
        with open(ROOT/"Ide"/"ide.md", "a", encoding="utf-8") as f: f.write(f"- {datetime.date.today()} | {data['gaya']} | {data['ide']}\n")
    except OSError: print("Ide/ide.md tidak bisa ditulis; simpan idenya secara manual.")
print(f"Selesai: {a.o} ({total:.1f} dtk)")
