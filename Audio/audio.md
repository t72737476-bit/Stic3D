# Audio & Sound Design
Kode: `suara.py`. Nama bertanda `kode` sudah tersedia dan dipakai lewat `"sfx":[{"nama":"pop","t":0.3,"vol":0.6}]` (`t` = posisi 0–1 dalam adegan).
Lainnya: tulis fungsi baru di `suara.py`, atau minta file dari pengguna.

## Otomatis oleh mesin
jalan/lari → langkah sesuai latar · jatuh → benturan · lompat → whoosh · emosi kaget → sting · hewan → suara · efek percikan/kilat/hujan → bunyinya · latar malam → jangkrik · horor → drone · edukasi → ceria. Musik & efek mengecil saat narator bicara.
Ubah: `"musik": ""` (matikan), `"suasana": []` per adegan (hening).

## Kategori
| Kategori | Contoh | kode |
|---|---|---|
| Gerak karakter | langkah, lari, lompat, mendarat | `langkah_tanah` `langkah_rumput` `langkah_kayu` `langkah_beton` `langkah_air` |
| Vokal karakter | napas, teriak, tawa, tangis, desah | – |
| Emosi | detak jantung, sting kaget | `detak` `kaget` |
| Pertarungan | ayunan, tebasan, pukulan | `tebasan` `benturan` |
| Air & cairan | percikan, tetesan, aliran | `percikan` |
| Lingkungan & alam | jangkrik, burung, kucing, anjing | `jangkrik` `kicau` `meong` `gonggong` |
| Cuaca | hujan, angin, petir | `hujan` `angin` `petir` |
| Interaksi benda | ketuk, pintu, ambil, taruh | `ketuk` `pintu` |
| Material | kayu, besi, kaca, batu, genteng | – |
| Kehancuran & ledakan | runtuh, pecah, ledakan | – |
| Api, listrik, energi | api, percikan listrik, aura | – |
| Kendaraan & mesin | mesin, ban, klakson, Doppler | – |
| Bangunan | lantai berderit, engsel, gema ruangan | `pintu` |
| Sinematik & transisi | whoosh, pop, riser, hit | `whoosh` `pop` |
| Musik latar | tegang, ceria | `drone` `ceria` |
| Proses & ruang | volume, ducking, fade, jarak | otomatis |

## Aturan
1. Analisis tiap adegan; suara hanya untuk sumber yang jelas.
2. Sesuaikan dengan material (beton ≠ kayu ≠ rumput ≠ air).
3. Sinkron dengan gerakan.
4. Suasana sesuai lokasi, cuaca, waktu.
5. Vokal sesuai emosi; musik sesuai perkembangan cerita.
6. Atur volume, jarak, dan ruang secara wajar.
7. Jangan mengulang tanpa perlu, jangan memakai seluruh efek.
8. Suara utama didahulukan; dialog tidak boleh tertutup.
9. Hening boleh dan sering lebih kuat.
10. Konsisten antaradegan.

Contoh: kaki di genangan → langkah_air + percikan. Lari di tanah → langkah_tanah. Menangis → vokal tangis + napas. Kendaraan lewat → mesin + ban + Doppler.

## Suara aktivitas (otomatis dari `aksi`)
`motor` → mesin motor · `tabur` → butiran pupuk · `mancing` → gulungan pancing + percikan saat ikan ditarik. Nama fungsi: `motor` (suasana panjang), `tabur`, `gulung`.
