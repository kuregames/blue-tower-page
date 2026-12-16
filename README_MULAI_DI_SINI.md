# Website BTC — Mulai dari sini

Versi ini memakai class OOP dengan tanggung jawab terpisah. Desain dasar, artwork, urutan section, dan teks sumber lama tetap digunakan. Ini adalah versi pengembangan; `index.html` sementara tidak disertakan dan tidak diganti.

## A. Buka dan periksa

1. Ekstrak ZIP ke folder baru untuk meninjau hasilnya.
2. Buka `index2.html` di browser. Semua gambar dan CSS yang diperlukan sudah disertakan.
3. Untuk preview memakai server, jalankan `python -m http.server 8080` dari folder paket, lalu buka `http://localhost:8080/index2.html`.
4. Pilih karakter di Main, lalu klik **View More**. Profil yang sama terbuka di halaman Characters.
5. Coba Blue Door, arrow, Black Door, dan Others pada halaman Characters.

Simpan cadangan sebelum menyalin hasil ini ke folder website lama. Jangan menghapus folder lama: paket sengaja tidak berisi halaman demo sementara, `CNAME`, atau pengaturan hosting lama.

## B. Tiga tempat yang biasa diedit pemula

| Kebutuhan | File yang dibuka | Cari |
| --- | --- | --- |
| Bahasa dan terjemahan manual | Buka `translation-editor.html` | Tabel EN/ID/JA/ZH/KO; panduan `docs/BAHASA_DAN_TABEL_TERJEMAHAN.md` |
| Analytics GA4 / meter uji | `js/data/site-settings.js` | `analytics`; panduan `docs/ANALYTICS.md` |
| Video Unique Play Style karakter | `js/data/site-content.js` | `playStyle` pada karakter; panduan `docs/CHARACTER_UNIQUE_PLAY_STYLE.md` |
| Tambah/edit karakter | `js/data/site-content.js` | `characters` |
| Tambah/edit faction | `js/data/site-content.js` | `factions` |
| Artwork Main | `js/data/site-content.js` | `hero` |
| World | `js/data/site-content.js` | `worldDetails` (satu sumber Main dan World) |
| Berita | `js/data/site-content.js` | `news` |
| Video / ilustrasi / komik | `js/data/site-content.js` | `videos` atau `assets` |
| YouTube / X / itch.io / Discord | `js/data/site-settings.js` | `socialLinks` dan `footerSocials` pada bagian U |
| Aksi tombol / URL / file audio | `js/data/site-settings.js` | bagian B2 |
| Teknik muncul / durasi | `js/data/site-settings.js` | bagian B3, `motion` |
| Batas mobile/tablet / jumlah thumbnail | `js/data/site-settings.js` | bagian B4, `responsive` |
| Ukuran / posisi / state tampilan | `css/site-oop.css` | bagian A–F |
| Nonaktifkan/ganti/tambah/urutkan section | `js/data/site-settings.js` | `features` pada bagian B1b |
| Nonaktifkan halaman beserta menu | `js/data/site-settings.js` | `pages` pada bagian B1a |
| Profil Characters lengkap menyatu dengan Main | `js/data/site-settings.js` | Tambahkan `character-profile` pada `features.home` |

Gunakan `Ctrl+F` di editor teks untuk mencari kata tersebut. Class pengendali berada di folder `core`, `components`, dan `pages`; perubahan konten sehari-hari tidak memerlukan perubahan class.

## C. Perubahan fungsi yang sudah dibuat

- View More di Main membuka profil karakter yang sedang dipilih melalui ID pada URL.
- Arrow profil memilih anggota faction sebelumnya/berikutnya, termasuk saat anggota kurang dari tiga.
- Arrow dinonaktifkan jika hanya ada satu anggota atau faction kosong.
- Faction kosong menampilkan keadaan kosong, bukan semua karakter sebagai pengganti.
- Thumbnail mengikuti pilihan dan jumlahnya menyesuaikan layar.
- Tombol faction dan pilihan karakter dibuat otomatis dari data.
- Pergantian cepat membatalkan transisi lama agar tampilan akhir mengikuti pilihan terakhir.
- Menu mobile tersedia; semua halaman kembali ke `index2.html` selama pengembangan.
- Download Demo membuka pilihan platform; URL diambil dari source halaman demo sementara.
- View All membuka News. Kartu berita/gambar/video memiliki hasil klik yang jelas.
- Dialog dapat ditutup dengan tombol, Escape, atau klik latar; fokus kembali ke pemicu.
- Jika sumber video atau isi artikel belum tersedia, dialog menyampaikan keadaan itu.
- More + menampilkan kelompok berikutnya jika data cukup banyak; nonaktif ketika semua item sudah terlihat.

## D. Hal yang sengaja belum diisi

File sumber lama memuat nama/world/berita contoh. Konten kerja mengikuti halaman detail saat Main disinkronkan; paket ini tidak mengonfirmasi lore atau pengumuman sebagai fakta.

Source lama memuat tiga karakter contoh Main yang berbeda dari empat profil Characters; sekarang ketujuh record tersedia pada kedua tampilan. Ketujuh record dipertahankan sebagai record berbeda pada satu data. Tidak ada asumsi bahwa Vita Neri adalah Rei atau Character Two adalah Lyra. Ketiga profil contoh Main mempunyai quote/description kosong sampai editor mengisinya. Grup asli mereka muncul sebagai faction agar tautan profil tetap konsisten.

Sumber video, isi artikel lengkap, link social/legal, pendaftaran CBT, dan musik belum diberikan pada source yang diperiksa. Isilah pengaturan tersebut untuk mengaktifkan tujuan sebenarnya. Tautan file demo dipertahankan dari halaman sementara, tetapi berkas unduhannya belum diuji ulang.

## E. Panduan lanjutan

- `docs/PANDUAN_EDIT_PEMULA.md`: contoh menambah karakter/faction, mengganti animasi, dan mengatur tombol.
- `docs/STANDAR_OOP.md`: daftar class, tanggung jawab, aturan dependency, dan pola pengembangan.
- `docs/MODUL_DAN_FEATURE.md`: contoh memotong World/News/Media, menggantinya dengan section baru, dan menerapkan pola yang sama pada halaman lain.
- `docs/MAIN_DAN_CHARACTERS_SATU_HALAMAN.md`: profil lengkap dalam Main, penambahan tanpa menghapus section lama, serta navigasi menu/View More ke section tersebut.
- `docs/VALIDASI.md`: hasil dan batas pengujian.
- `tests/models.test.cjs`: pengujian skenario logika tanpa browser.

## F. Saat siap menjadi website utama

1. Tinjau semua konten contoh dan isi tujuan yang memang tersedia.
2. Simpan cadangan `index.html` sementara.
3. Pada `js/data/site-settings.js`, ubah `routes.home` dari `index2.html` menjadi `index.html`.
4. Ganti nama `index2.html` menjadi `index.html`, menggantikan halaman sementara ketika siap dipublikasikan.
5. Pertahankan folder `js`, `css`, dan `assets` beserta halaman detail.
6. Uji navigasi, profil, media, dan unduhan sesudah pergantian.

Paket ini belum diterapkan ke folder sumber Google Drive atau website online.

## Analytics

GA4 sudah dikonfigurasi dengan ID `G-RLSX6VBMPZ`. Buka `docs/ANALYTICS.md` untuk pengaturan stream sebelum publikasi, daftar event, consent, dan cara memeriksa buffer lokal melalui `analytics-preview.html`. Angka lokal bukan jumlah pengunjung produksi.

## Unique Play Style karakter

Tombol profil membuka dialog video bersama seperti Main. Isi `playStyle.source` per karakter untuk memasang video gameplay. Sumber dalam paket masih kosong. Lihat `docs/CHARACTER_UNIQUE_PLAY_STYLE.md` untuk contoh edit, on/off, dan penjelasan tiap script.

## Roster Main sudah disinkronkan

Section Characters di Main kini memakai seluruh daftar yang sama dengan halaman Characters, termasuk Rei, Lyra, Selva, dan Senna. Tambah karakter cukup pada satu daftar `characters`; tidak perlu flag featured. Arrow/titik mengakses seluruh roster, dengan thumbnail dibatasi per layar agar susunannya tetap terjaga.

## World, News, Media: isi sekali untuk ringkasan dan detail

Panduan lengkap beserta contoh copy/edit: **`docs/ISI_KONTEN_DAN_RINGKASAN_MAIN.md`**. Edit `worldDetails`, `news`, `videos`, atau `assets` pada site-content.js. Main menggunakan record yang sama; klik ringkasan membawa ID ke halaman tujuannya. `published:false` menyembunyikan konten di kedua tampilan.

## Bahasa melalui globe dan tabel manual

English, Bahasa Indonesia, 日本語, 简体中文, dan 한국어 sudah tersedia. Bahasa baru cukup didaftarkan pada language.available; kolom editor mengikuti otomatis. Buka **translation-editor.html** untuk mengisi tabel manual; unduh kamus JS dan ganti js/data/site-translations.js. Panduan langkah demi langkah, CSV Excel/Sheets, fallback, dan penjelasan script OOP: **docs/BAHASA_DAN_TABEL_TERJEMAHAN.md**.

## Tautan sosial resmi

Dua slot ikon header sekarang menuju YouTube dan X/Twitter. Footer memuat empat platform: YouTube, X, itch.io, Discord. Semua URL dikelola melalui socialLinks di settings dan terbuka pada tab baru.


## Banner Main otomatis

Carousel banner Main sekarang berganti otomatis setiap enam detik. Atur `motion.hero.autoplay` dan `motion.hero.interval` di site-settings.js. Hover/fokus pada banner menjeda autoplay; pindahkan kursor ke header untuk melihatnya berjalan. Panduan pemula menjelaskan kecepatan, efek, jeda, dan cara menambah gambar.


## Panel header OOP

Kelima halaman sekarang memakai HeaderPanel dengan tombol Download Demo. Ganti `header.cta.mode` di site-settings.js untuk memilih `'downloads'` atau `'playtest'`; `enabled:false` menyembunyikan tombol. Label dan aksinya berubah bersama. Panduan pemula dan penjelasan setiap script: **docs/HEADER_PANEL.md**.
