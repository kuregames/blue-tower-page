# Character — Unique Play Style

Profil karakter sekarang mempunyai tombol **▶ Unique Play Style** di bawah deskripsi, sebelum Share. Klik membuka dialog video yang sama dengan tombol video Main Page. Pemilihan karakter melalui faction, arrow, thumbnail, atau View More menentukan video yang akan dibuka.

Art, lore, faction, thumbnail, Share, dan susunan section tetap tersedia. Tombol juga bekerja ketika modul `character-profile` dipasang pada Main atau halaman lain.

## A. Menambahkan video karakter tanpa mengedit HTML

1. Simpan video di dalam folder website, misalnya buat folder `assets/video`.
2. Beri nama file yang mudah dikenali, misalnya `lyra-play-style.mp4`.
3. Buka `js/data/site-content.js` di editor teks.
4. Cari ID karakter, misalnya `"id": "lyra"` di daftar `characters`.
5. Pada record karakter itu, ubah bagian `playStyle`:

```js
"playStyle": {
  "enabled": true,
  "label": "Unique Play Style",
  "title": "Lyra — Unique Play Style",
  "source": "assets/video/lyra-play-style.mp4"
},
```

Contoh path di atas adalah petunjuk pengisian, bukan berkas video yang sudah disertakan. Untuk karakter lain, isi `source` dengan video milik karakter tersebut. Tidak perlu menyalin kode tombol, handler klik, atau dialog.

| Isian | Yang diubah | Jika kosong |
| --- | --- | --- |
| `enabled` | `true` menampilkan tombol, `false` menyembunyikannya | Bawaan aktif jika object playStyle ada |
| `label` | Tulisan tombol | Unique Play Style |
| `title` | Judul dialog | Nama karakter + Unique Play Style |
| `source` | File MP4/WebM atau URL langsung berkas video | Dialog menjelaskan video belum tersedia |

Jangan menghapus tanda kutip dan koma di sekitar record. Gunakan garis miring `/` pada path. Nama file dan huruf besar/kecil harus sama persis. Untuk menambahkan karakter baru, salin blok `playStyle` beserta data karakter; karakter tanpa blok ini tetap aman dan tidak menampilkan tombol.

URL halaman tontonan YouTube bukan URL berkas video yang dapat diputar elemen video ini. Pemutar yang digunakan mengikuti Main Page saat ini: HTML video dengan kontrol browser. URL video lintas domain harus mengizinkan pemutaran dari website; MP4 H.264 merupakan format file uji yang dipakai pada pemeriksaan browser.

## B. Menyembunyikan fitur

Hanya satu karakter: ubah `playStyle.enabled` karakter tersebut menjadi `false`.

Seluruh modul profil pada halaman Characters: buka `js/data/site-settings.js`, cari `features.character`, lalu atur:

```js
{ id:'profile', type:'character-profile', enabled:true,
  parts:{ factions:true, selector:true, share:true, playstyle:false } }
```

Untuk profil yang dipasang di Main, atur `parts:{playstyle:false}` pada entry `character-profile` di `features.home`. Pengaturan ini tidak menghapus data video dan tidak mengubah modul pada halaman lain.

Faction kosong otomatis menyembunyikan tombol karena tidak ada karakter aktif. Selama animasi pergantian karakter, tombol dinonaktifkan sebentar supaya video karakter sebelumnya tidak terbuka tanpa sengaja.

## C. Penjelasan OOP — bagian yang mengerjakan apa

| Bagian | Script | Tanggung jawab |
| --- | --- | --- |
| A. Data | `js/data/site-content.js` | Pengaturan video per karakter; tempat yang biasa diedit pemilik website |
| B. Repository | `js/core/models.js` → `ContentRepository.characterPlayStyle(id)` | Mengambil konfigurasi karakter yang benar dan memberi ID media stabil; tidak menyentuh HTML |
| C. View | `js/pages/character-page.js` → `CharacterProfileView` | Membuat/memperbarui satu tombol berdasarkan karakter yang tampil; menyembunyikan tombol bila fitur/karakter tidak ada |
| D. Controller | `js/pages/character-page.js` → `CharacterPage` | Menjaga pergantian karakter/animasi tetap konsisten dan melepas tombol saat modul dihentikan |
| E. Aksi | `js/components/site-ui.js` → `SiteActions` | Membaca aksi `character-play-style`, mengambil record melalui repository, lalu meminta dialog membukanya |
| F. Pemutar | `js/components/site-ui.js` → `ContentDialog` | Pemutar yang sama untuk Main/Media/Characters; mulai video, kontrol, pesan gagal, hentikan video saat ditutup, dan kembalikan fokus |
| G. Pengukuran | `js/components/analytics-controller.js` dan `ContentDialog` | Mengukur klik pembuka serta start/progress/complete video, dengan ID karakter |
| H. Tampilan | `css/site-oop.css` | Tampilan tombol dan opsi menyembunyikan bagian; CSS sumber lama tidak diedit |

Alur: tombol yang terlihat menyimpan ID karakter → SiteActions meminta record ke repository → ContentDialog membuka video. Setiap tombol menggunakan dependency dan dialog bersama yang sudah ada; tidak ada pemutar/video hardcoded kedua di tiap halaman.

## D. Analytics

- `btc_character_play_style_open`: tombol diklik, dengan `character_id`, `feature_id`, dan `media_id`.
- `btc_video_start`, `btc_video_progress`, `btc_video_complete`: video benar-benar mulai, melewati ambang, atau mencapai akhir.
- `btc_video_unavailable`/`btc_video_error`: sumber kosong atau gagal dimuat.

Event video karakter membawa `character_id`. Klik pembuka tidak dihitung sebagai video ditonton. Aturan preview/consent GA4 tetap mengikuti `docs/ANALYTICS.md`.

## E. Status pemeriksaan

Enam skenario otomatis fitur ini lulus, ditambah 37 skenario model dan analytics sebelumnya. Browser memverifikasi judul Rei/Lyra, faction kosong, dialog mobile pada viewport 390 px, dan profil di Main. Klip MP4 lokal khusus QA berhasil diputar sampai selesai; close menghentikan media dan mengembalikan fokus ke tombol. Metrik open/start/progress/complete teramati pada meter lokal.

Video gameplay asli belum diberikan. Semua `source` playStyle dalam paket masih kosong. Klip dan fixture QA tidak disertakan. Website online dan `index.html` sementara belum diubah.
