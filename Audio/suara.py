"""Efek suara & suasana dibuat dengan kode (tanpa unduhan). Tambah suara = tambah satu fungsi."""
import numpy as np
SR = 44100
rng = np.random.default_rng(1)

def t(d): return np.arange(int(SR*d))/SR
def noise(d): return rng.uniform(-1, 1, int(SR*d))
def halus(x, n): return np.convolve(x, np.ones(n)/n, "same")
def nada(f, d): return np.sin(2*np.pi*np.cumsum(np.broadcast_to(f, t(d).shape))/SR)
def amplop(d, k=8): return np.exp(-k*t(d))*np.minimum(1, t(d)/.005)
def lengkung(d): return np.sin(np.pi*t(d)/(t(d)[-1]+1e-9))

# sekali bunyi
def tebasan(d=.25): x = noise(d); return .6*(x-halus(x, 8))*lengkung(d)**3
def whoosh(d=.45): return 1.2*halus(noise(d), 14)*lengkung(d)**2
def percikan(d=.6): x = noise(d); return .6*(x-halus(x, 4))*amplop(d, 7)
def benturan(d=.4): return (.8*nada(70, d)+.6*halus(noise(d), 40))*amplop(d, 12)
def pop(d=.12): return .6*nada(np.linspace(300, 900, len(t(d))), d)*lengkung(d)
def kaget(d=.7): return .3*sum(nada(f, d) for f in (440, 466, 622))*amplop(d, 4)
def meong(d=.6): f = 500+350*lengkung(d); return .35*(nada(f, d)+.4*nada(2*f, d))*lengkung(d)
def gonggong(d=.22): return .5*(nada(np.linspace(420, 220, len(t(d))), d)+halus(noise(d), 6))*lengkung(d)
def kicau(d=.3): return .3*nada(3000+900*np.sin(60*t(d)), d)*lengkung(d)
def petir(d=2.2): x = halus(noise(d), 120); return 5*x*amplop(d, 1.8)
def ketuk(d=.6): y = np.zeros(int(SR*d)); [y.__setitem__(slice(int(SR*s), int(SR*s)+len(t(.12))), .9*nada(160, .12)*amplop(.12, 40)) for s in (0, .2, .4)]; return y
def pintu(d=1.0): return .25*np.sign(nada(90+40*t(d)+15*np.sin(23*t(d)), d))*lengkung(d)*(noise(d) > -.3)
def detak(d=.8): y = np.zeros(int(SR*d)); [y.__setitem__(slice(int(SR*s), int(SR*s)+len(t(.15))), nada(55, .15)*amplop(.15, 25)) for s in (0, .25)]; return y

def _langkah(n, k, dengung=0):
    x = halus(noise(.14), n)
    return (x/np.abs(x).max()*.5 + (.4*nada(dengung, .14) if dengung else 0))*amplop(.14, k)
def langkah_tanah(): return _langkah(20, 30)
def langkah_rumput(): x = noise(.14); return .3*(x-halus(x, 3))*amplop(.14, 22)
def langkah_kayu(): return _langkah(8, 35, 180)
def langkah_beton(): return _langkah(4, 55)
def langkah_air(): return percikan(.2)

# suasana (panjang bebas)
def hujan(d): x = noise(d); return .22*(x-halus(x, 3))
def angin(d): return 2*halus(noise(d), 90)*(.6+.4*np.sin(.7*t(d)))
def jangkrik(d): return .12*nada(4200, d)*(np.sin(2*np.pi*28*t(d)) > 0)*(np.sin(2*np.pi*1.3*t(d)) > .2)
def drone(d): return .25*(nada(55, d)+nada(58.3, d)+.5*nada(110.7, d))*(.7+.3*np.sin(.4*t(d)))
def ceria(d):
    y = np.zeros(int(SR*d)); urut = (523, 659, 784, 659, 587, 698, 880, 698)
    for i in range(int(d/.3)):
        s = int(SR*i*.3); n = .2*nada(urut[i % 8], .28)*amplop(.28, 9); y[s:s+len(n)] += n[:len(y)-s]
    return y

def tabur(d=.45): x = noise(d); return .5*(x-halus(x, 3))*lengkung(d)*(rng.uniform(0, 1, len(x)) > .6)
def gulung(d=1.2): return .25*np.sign(nada(70, d))*(np.sin(2*np.pi*24*t(d)) > .6)
def motor(d):
    f = 52+6*np.sin(2.1*t(d))+3*np.sin(7*t(d)); fase = np.cumsum(f)/SR
    y = (2*(fase % 1)-1)*(.7+.3*np.sin(2*np.pi*fase*.5)) + .5*halus(noise(d), 30)
    y = .28*halus(y, 12); r = SR//8; y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r); return y
