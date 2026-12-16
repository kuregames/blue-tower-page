# Panduan edit untuk pemula

Mulailah dari file data atau settings. Kamu tidak perlu memahami semua class sebelum mengganti konten.

## A. Membaca satu record

Dalam file data, satu object berbentuk `{ ... }` mewakili satu item. Daftar `[ ... ]` menampung banyak item. Pisahkan item dengan koma.

```js
{
  "id": "contoh-faction",
  "name": "Nama yang ditampilkan",
  "symbol": "assets/image/simbol-baru.png"
}
```

- Nama field di sebelah kiri, seperti `name`, tetap dipertahankan.
- Isi di sebelah kanan boleh diganti.
- `id` adalah kode tetap untuk menghubungkan data; gunakan huruf kecil dan tanda hubung.
- Nama file harus sesuai, termasuk huruf besar/kecil dan jenis file.
- Contoh pada panduan adalah contoh cara mengisi data, bukan karakter/faction baru yang ditambahkan ke website.

## B. Menambah faction

1. Tambahkan gambar simbol ke `assets/image`.
2. Buka `js/data/site-content.js`, cari `"factions"`.
3. Salin satu object faction yang sudah ada.
4. Tempel sebagai item berikutnya dengan koma pemisah.
5. Ganti `id`, `name`, dan `symbol`.
6. Simpan lalu muat ulang halaman Characters.

Tombol faction muncul otomatis. Jika belum ada karakter yang memakai faction tersebut, halaman menampilkan pesan kosong dan arrow dinonaktifkan. Website tidak menampilkan semua karakter sebagai pengganti.

## C. Menambah karakter

1. Siapkan artwork, thumbnail, dan latar.
2. Pada `site-content.js`, cari `"characters"`.
3. Salin satu record karakter dan berikan `id` baru yang unik.
4. Isi `factionId` dengan ID faction yang benar-benar tersedia.
5. Isi nama, lokasi gambar, quote, dan description.
6. Karakter otomatis tersedia pada carousel Main dan halaman Characters. Tidak perlu mengisi `featured` atau menyalin data ke HTML lain. Urutan record dalam `characters` menjadi urutan carousel Main.

| Field | Arti |
| --- | --- |
| `id` | Identitas tetap; dipakai pada URL profil. |
| `name` | Nama yang terlihat. |
| `factionId` | ID dari daftar factions. |
| `art` | Artwork utama. |
| `thumbnail` | Gambar kecil untuk memilih karakter. |
| `background` | Latar karakter. |
| `quote` | Kutipan; boleh kosong jika belum tersedia. |
| `description` | Penjelasan profil; isi teks biasa, bukan tag HTML. |
| `mapColorStart`, `mapColorEnd` | Warna bidang latar profil. |
| `mainArt` | Skala dan pergeseran artwork pada Main. |
| `profileArt` | Skala dan posisi artwork pada profil. |

Tidak perlu menambah tombol thumbnail, tombol faction, listener klik, atau profil HTML baru. Main dan Characters memakai repository yang sama.

Untuk berpindah faction, ubah hanya `factionId` pada record karakter. Jangan membuat record kedua dengan ID sama. Mengganti `name` tidak harus mengganti ID.

## D. Mengatur artwork tanpa menggeser semua karakter

Dalam record karakter:

```js
"mainArt": {
  "scale": 2,
  "offsetX": "-10%",
  "offsetY": "15%"
},
"profileArt": {
  "scale": 1,
  "position": "bottom center"
}
```

Angka scale yang lebih besar memperbesar artwork. Offset menggeser artwork Main pada arah horizontal/vertikal. `position` mengatur letak isi gambar pada area profil. Ubah sedikit, simpan, lalu periksa desktop dan ponsel.

Ukuran area profil dan thumbnail ada pada bagian A `css/site-oop.css`. Jangan mengubah `css/style.css` hanya untuk menyesuaikan satu karakter; file itu adalah desain dasar bersama.

## E. Mengatur tombol

| Tombol | Tempat edit | Hasil klik |
| --- | --- | --- |
| View More karakter | Otomatis dari `id` record | Profil karakter yang dipilih. |
| Header Download Demo | `site-settings.js` → `header.cta.mode: 'downloads'` dan `downloads` | Dialog pilihan platform; berlaku di semua halaman. |
| Header Apply for CBT (opsional) | `header.cta.mode: 'playtest'` dan `playtestUrl` | Membuka URL pendaftaran jika diisi. |
| View All berita | `site-settings.js` → `routes.news` | Membuka News. |
| Social | `site-settings.js` → `socialLinks` | Membuka URL yang diisi. |
| Footer legal | `site-settings.js` → `footerLinks` | Membuka URL untuk label yang sesuai. |
| Music | `site-settings.js` → `musicSource` | Memutar/menghentikan audio. |
| Share | `SiteActions.share()` | Native share bila tersedia; jika tidak, salin/tampilkan URL. |

Jika tujuan belum tersedia, pengunjung mendapat pesan jelas. Isi URL yang sebenarnya untuk mengaktifkannya. Globe membuka pilihan bahasa; dua ikon sosial header menuju YouTube dan X. Tombol utama header sekarang diatur oleh HeaderPanel; panduan lengkap: `HEADER_PANEL.md`.

Contoh footerLinks memakai teks label yang sama dengan HTML:

```js
footerLinks: {
  "Privacy Policy": "privacy.html"
}
```

`privacy.html` pada contoh perlu dibuat/tersedia lebih dulu. Mengisi nama file saja tidak membuat halaman baru.

Untuk menghilangkan tombol secara sengaja, hapus elemen tombol dari HTML yang relevan lalu uji komponen terkait. Untuk tombol yang masih berguna, isi tujuannya; jangan membiarkan klik tanpa hasil.

## F. Mengganti teknik muncul dan animasi

Pada `site-settings.js`, cari `motion`.

```js
reveal: {
  enabled: true,
  effect: 'fade',
  duration: 850,
  repeat: false,
  threshold: 0.18
}
```

- `enabled`: aktif/nonaktif untuk kemunculan section.
- `effect`: `slide`, `fade`, atau `none`.
- `duration`: waktu dalam milidetik; 1000 berarti satu detik.
- `repeat`: `true` untuk mengulang saat section keluar/masuk layar; `false` untuk sekali.
- `threshold`: bagian section yang perlu terlihat agar efek dimulai; gunakan angka 0 sampai 1.

Pengaturan `hero`, `world`, `character`, dan `profile` mengatur transisi komponen masing-masing. Teknik bawaan tetap mengikuti gerakan desain lama. `fade` menghilangkan pergeseran pada transisi terkait; `none` memperbarui tampilan langsung.

### Banner Main berganti otomatis

Di `site-settings.js`, cari `motion.hero`:

```js
hero: { effect:'slide', duration:700, autoplay:true, interval:6000 },
```

| Pengaturan | Artinya |
| --- | --- |
| `autoplay:true` | Banner berganti sendiri dan kembali ke gambar pertama setelah gambar terakhir |
| `autoplay:false` | Hanya berganti lewat panah/titik |
| `interval:6000` | Jeda enam detik; ganti `8000` untuk delapan detik, minimum satu detik |
| `duration:700` | Kecepatan transisi 0,7 detik; berbeda dari jeda antar-slide |
| `effect:'slide'` | Efek pudar dan zoom ringan sesuai desain asal |
| `effect:'fade'` | Pudar tanpa zoom |
| `effect:'none'` | Pergantian langsung; autoplay tetap mengikuti pengaturannya |

Autoplay dijeda selama kursor atau fokus keyboard berada di banner, banner di luar layar, atau tab browser tersembunyi. Untuk melihat pergantian otomatis di desktop, pindahkan kursor ke header dan fokus keluar dari kontrol banner. Setelah semua alasan jeda selesai, timer menghitung satu jeda penuh; tidak melompat mengejar waktu yang terlewat. Klik panah/titik juga mengulang hitungan jeda. Pada perangkat dengan reduced motion, autoplay dimatikan dan kontrol manual tetap berfungsi.

Tambah/ganti gambar di daftar `hero` pada `site-content.js`. Satu gambar saja tidak menjalankan timer. Isi gambar tidak disalin ke script animasi.

Preferensi reduced motion dari perangkat dihormati. Jika pengguna memilih pengurangan animasi di perangkatnya, website menampilkan konten tanpa menunggu efek gerak.

## G. Mengedit responsivitas

Pada `site-settings.js`:

```js
responsive: {
  mobileMax: 700,
  tabletMax: 1100,
  thumbnails: { desktop: 3, tablet: 2, mobile: 1 }
}
```

`mobileMax` dan `tabletMax` adalah batas lebar viewport dalam pixel. ResponsiveController memasang `data-btc-size` pada body, lalu CSS memilih aturan yang sesuai. Ubah breakpoint di settings; tidak perlu menggandakan angka tersebut pada setiap controller.

Jumlah thumbnail tidak membatasi jumlah karakter. Jika ada banyak karakter, arrow tetap dapat memilih semuanya dan jendela thumbnail mengikuti karakter aktif.

CSS tambahan dibagi menjadi:

- A: angka ukuran/posisi dan state tombol.
- B: teknik muncul dan durasi.
- C: menu responsif.
- D: posisi profil desktop.
- E: komposisi tablet/mobile.
- F: dialog.

Desain dasar lama masih memuat aturan responsif sendiri. Jika mengubah breakpoint jauh dari nilai bawaan, periksa semua halaman; beberapa elemen dasar dapat memerlukan penyesuaian pada CSS tambahan.

## H. Menambah News

Pada daftar `news`, tambahkan satu record dengan ID unik.

- `title`, `date`, `image`: informasi utamanya.
- `category`: `news` atau `notices`.
- `published: true`: tampil pada ringkasan Main dan halaman News; false menyembunyikan pada keduanya.
- `body`: isi artikel lengkap sebagai teks biasa; baris baru dapat ditulis `\n`.
- Judul dan gambar ringkasan memakai `title` dan `image` yang sama dengan halaman News.

Kartu otomatis muncul pada daftar dan kategori yang tepat. Jika item melebihi `pageSize.news` dalam settings, More + menampilkan kelompok berikutnya.

## I. Menambah Media

**Video:** tambah record pada `videos`, isi `id`, `title`, `image`, dan `source`. `source` harus menuju file video yang dapat diputar browser, seperti MP4 atau WebM. URL halaman YouTube bukan file video langsung; dukungan embed memerlukan komponen tambahan.

**Gambar/komik/stamps:** tambah record pada `assets`, isi `id`, `title`, `tag`, `category`, dan `image`. Gunakan `category` `visuals`, `comics`, atau `stamps`.

`published:false` menyembunyikan item pada Main dan Media sekaligus. `title`, `image`, dan `category` menjadi satu nilai bersama. showInMedia/pageTitle/pageCategory lama tidak dipakai lagi. Panduan lengkap: `ISI_KONTEN_DAN_RINGKASAN_MAIN.md`.

Thumbnail dan sumber video adalah dua hal berbeda. Mengganti `image` tidak mengganti video. Setiap video memiliki `source` sendiri.

## J. Jika hasil edit tidak muncul

1. Simpan file dan muat ulang halaman.
2. Periksa lokasi file yang diedit; paket ini tidak otomatis mengganti website online.
3. Periksa koma, kutip, serta kurung pada data.
4. Periksa ID unik dan kecocokan factionId.
5. Periksa huruf besar/kecil serta ekstensi file gambar.
6. Untuk perubahan script yang tersimpan cache, muat ulang tanpa cache.
7. Jika Node.js tersedia, jalankan `node tests/models.test.cjs` dari folder paket untuk pemeriksaan logika.

Jangan menghapus atau memanggil script lama secara acak. Kelima halaman dalam paket sudah memiliki urutan script OOP yang benar di bagian bawah HTML.

## Video Unique Play Style per karakter

Cari `playStyle` pada karakter di `js/data/site-content.js`, lalu isi `source` dengan path video. `enabled:false` menyembunyikan tombol karakter itu. Contoh lengkap dan penjelasan script terdapat pada `CHARACTER_UNIQUE_PLAY_STYLE.md`. Tidak perlu mengedit HTML profil.

## Sinkronisasi karakter Main dan Characters

Kedua tampilan membaca seluruh daftar `characters` yang sama melalui ContentRepository. Filter `featured` lama sudah dihapus untuk karakter. Menambahkan satu record langsung menambah pilihan pada Main serta anggota faction di Characters. World, News, dan Media kini juga mempunyai sumber bersama; gunakan published untuk publikasi konten tersebut.

Main menampilkan jendela thumbnail: desktop 3, tablet 2, mobile 1 sesuai `responsive.thumbnails` dalam settings. Arrow berputar melalui seluruh karakter dan titik mewakili semua pilihan; karakter aktif selalu termasuk dalam jendela thumbnail. View More membuka ID karakter yang sedang tampil. Jumlah thumbnail bukan batas jumlah karakter.

## World, News, Media dan ringkasan Main

Lihat `ISI_KONTEN_DAN_RINGKASAN_MAIN.md`: contoh World, artikel, video, gambar/komik/stamp, aturan published, tautan ke item yang sama, serta pembagian tanggung jawab OOP setiap script.

## Terjemahan manual tanpa mengedit HTML

Buka translation-editor.html, cari baris teks, isi kolom id/ja/zh/ko, unduh site-translations.js, lalu ganti js/data/site-translations.js. Untuk isi Inggris konten tetap edit site-content.js. Tambah bahasa melalui language.available di site-settings.js; kolom editor dibuat otomatis. Manual lengkap dan contoh tabel ada di BAHASA_DAN_TABEL_TERJEMAHAN.md.

## Tautan YouTube, X, itch.io, dan Discord

Buka `js/data/site-settings.js`, cari `socialLinks` pada bagian U. Ubah URL satu kali; header/footer di semua halaman memakai pengaturan yang sama.

| Posisi | Platform |
| --- | --- |
| Dua ikon header di sebelah globe | YouTube dan X / Twitter |
| Baris sosial footer | YouTube, X / Twitter, itch.io, Discord |

Urutan footer diatur melalui `footerSocials`. Email bersifat opsional: isi `socialLinks.Email` dengan `mailto:alamat@email` bila memang ingin menampilkan ikon email. Selama belum ada alamat, ikon email kosong tidak ditampilkan.

`SocialLinks` pada `js/components/social-links.js` membaca URL, memasang ikon SVG, label aksesibilitas, dan tujuan tab baru. Header memakai slot `data-social-key` dan tidak menjalankan dialog Notifications/Share lama. Tombol Share karakter tetap mempunyai fungsinya sendiri. Tautan sosial memakai anchor native sehingga keyboard, klik tengah, serta Open in New Tab tetap bekerja.
