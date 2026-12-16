# Isi World, News, dan Media sekali — Main mengikuti

Semua pengisian berada di **`js/data/site-content.js`**. HTML Main tidak mempunyai database konten tersendiri. Ringkasan memakai judul/gambar dari record yang juga dipakai halaman tujuannya; halaman detail memakai penjelasan, artikel, atau sumber media dari record itu.

## A. Peta pengisian

| Yang ingin diisi | Cari daftar | Ringkasan Main | Hasil klik |
| --- | --- | --- | --- |
| World | `worldDetails` | Kartu judul + gambar; semua item dapat dipilih lewat arrow/titik | `world.html?world=ID`, carousel langsung memilih item itu |
| Berita/pengumuman | `news` | Satu sorotan dan maksimum 3 baris judul/tanggal; arrow mengakses seluruh berita | `news.html?news=ID`, filter/kartu yang tepat dan dialog artikel |
| Video | `videos` | Baris kartu video; arrow mengakses seluruh daftar | `media.html?media=ID`, kategori Videos dan dialog video |
| Visual/komik/stamp | `assets` | Baris kartu gambar; arrow mengakses seluruh daftar | `media.html?media=ID`, kategori yang tepat dan gambar |

Jumlah kartu yang terlihat bukan batas jumlah konten. World dengan A/B/C/D berarti ada empat pilihan pada Main dan empat pilihan pada World. Main tetap menggunakan susunan carousel lama, sehingga tidak memaksakan semua kartu sekaligus pada layar kecil.

Tombol video utama di **hero Main** tetap membuka dialog langsung. Tombol **Unique Play Style** pada profil karakter juga tetap memakai dialog langsung. Kartu di **section ringkasan News/Media** menuju halaman asal kontennya.

## B. Cara mengedit untuk pemula

1. Buat salinan cadangan file `site-content.js`.
2. Buka file di editor teks, lalu `Ctrl+F` nama daftar pada tabel di atas.
3. Untuk mengganti isi, edit record yang sudah ada. Untuk menambah, salin satu object `{ ... }` dalam daftar itu dan letakkan setelah record terakhir.
4. Berikan `id` baru yang unik, memakai huruf kecil/angka/tanda hubung. Jangan mengganti ID record yang sudah ditautkan jika hanya ingin mengganti judul.
5. Isi judul, path gambar, dan field lain seperti contoh di bawah. Pisahkan dua object dengan koma; jangan menghapus tanda kurung daftar `[` dan `]`.
6. Simpan, lalu muat ulang Main serta halaman detail. Arrow/titik/daftar mengikuti data secara otomatis.

Path gambar/video dihitung dari folder website, misalnya `assets/image/world-04.jpg`. File yang dirujuk harus benar-benar ada. Contoh berikut adalah pola pengisian, bukan berita/lore atau file video baru yang sudah tersedia.

## C. Tambah World

Di dalam `worldDetails`, tambahkan:

```js
{
  "id": "world-new",
  "title": "Nama World",
  "image": "assets/image/world-04.jpg",
  "quote": "Kutipan singkat",
  "body": "Penjelasan lengkap untuk halaman World.",
  "published": true
}
```

`title` dan `image` dipakai pada kedua tampilan; `quote` dan `body` dipakai pada halaman World. Ubah urutan object untuk mengubah urutan carousel. Tidak perlu membuat `worldPreviews`, menambah tombol HTML, atau menulis handler klik baru.

## D. Tambah News

Di dalam `news`, tambahkan:

```js
{
  "id": "update-new",
  "title": "Judul pengumuman",
  "date": "2026.11.21",
  "image": "assets/image/news-featured-01.jpg",
  "category": "news",
  "body": "Isi artikel lengkap. Gunakan \\n untuk baris baru dalam string.",
  "published": true
}
```

Kategori yang tersedia: `news` atau `notices`. Susunan record menentukan urutan daftar/sorotan; letakkan berita terbaru lebih awal jika ingin tampil pertama. Main mengambil judul, tanggal, gambar, dan kategori dari record yang sama. Tidak ada flag `featured` terpisah yang menyembunyikan sebagian berita dari Main.

Jika artikel masih kosong, dialog menyampaikan bahwa isinya belum tersedia. Memilih item dari Main menampilkan item itu di News meskipun posisinya melewati batas kelompok kartu pertama.

## E. Tambah video

Di dalam `videos`, tambahkan:

```js
{
  "id": "gameplay-new",
  "title": "Judul video",
  "image": "assets/image/media-video-01.jpg",
  "source": "assets/video/gameplay-new.mp4",
  "published": true
}
```

`image` adalah thumbnail. `source` adalah path file video atau URL langsung MP4/WebM, bukan URL halaman tontonan YouTube. Sumber kosong tetap menampilkan kartu, dengan pesan belum tersedia saat dibuka. Sumber video asli dalam paket awal belum diberikan.

## F. Tambah gambar/komik/stamp

Di dalam `assets`, tambahkan:

```js
{
  "id": "visual-new",
  "title": "Judul gambar",
  "tag": "Visuals",
  "image": "assets/image/media-asset-01.jpg",
  "category": "visuals",
  "published": true
}
```

Pasangan kategori/tag yang tersedia:

| category | tag |
| --- | --- |
| `visuals` | `Visuals` |
| `comics` | `Comics` |
| `stamps` | `Stamps` |

ID video dan asset harus unik **di antara kedua daftar**, karena keduanya memakai query `media=ID`. Pengisian ID ganda ditolak dengan pesan agar tautan tidak membuka item yang salah.

## G. Menyembunyikan item, section, atau halaman

- **Satu konten:** `published:false` menyembunyikannya dari Main dan halaman detail bersama-sama. Hapus field atau gunakan `true` untuk menampilkan kembali.
- **Satu section Main:** `features.home` pada settings, entry bersangkutan `enabled:false`. Halaman detail dan kontennya tetap ada.
- **Satu halaman:** `pages` pada settings. Navigasi menuju halaman yang nonaktif ditolak; kartu World tidak menyediakan tautan aktif bila halaman World dimatikan.

`featured`, `showInMedia`, `pageTitle`, `pageImage`, dan `pageCategory` tidak dipakai sebagai aturan terpisah lagi untuk konten ini. Edit `title`, `image`, `category`, dan `published` pada satu record. Data awal mengikuti judul/gambar/kategori halaman detail lama; semua item media yang sudah berada dalam source dipertahankan dan kini tersedia pada kedua tampilan. Tiga label World Main lama yang terpisah diganti oleh empat World dari halaman detail, sesuai sumber yang diminta.

## H. Pembagian OOP

| Bagian | Class / script | Tanggung jawab |
| --- | --- | --- |
| A. Data | `js/data/site-content.js` | Tempat editor mengisi konten; tidak mencari DOM |
| B. Repository | `ContentRepository`, `js/core/models.js` | Satu aturan publikasi melalui `published`, `worlds`, `newsEntries`, `mediaEntries`; memvalidasi ID |
| C. State | `SelectionModel`, `js/core/models.js` | Pilihan carousel dan jendela ringkasan terbatas |
| D. Ringkasan World | `WorldCarousel`, `js/components/carousels.js` | Kartu ringkas dan tautan ID; tidak menyimpan daftar World sendiri |
| E. Ringkasan News | `HomeNewsFeature` + `NewsCarousel` | Sorotan dan 3 baris bergerak dari daftar bersama |
| F. Ringkasan Media | `MediaCarousel` | Menempatkan record aktif pada slot kartu desain lama |
| G. Rute/aksi | `SiteRouter` + `SiteActions` | Membentuk URL ber-ID dan membuka halaman tujuan |
| H. Halaman detail | `WorldPage`, `NewsPage`, `MediaPage`, `js/pages/content-pages.js` | Membaca ID URL, memilih item/filter/halaman kartu yang benar |
| I. Pemutar/artikel | `ContentDialog`, `js/components/site-ui.js` | Dialog bersama, fokus, Escape, dan penghentian media |
| J. Komposisi | `createFeatureRegistry`, `js/core/features.js` | Menyuntikkan dependency yang sama pada ringkasan dan detail |

`CollectionPage.revealItem(id)` menangani filter dan paginasi deep link untuk News/Media. Model/repository tidak bergantung pada HTML; controller hanya menerima daftar dari repository. Perubahan isi tidak membutuhkan perubahan class tersebut.

## I. Analytics dan pemeriksaan

Klik ringkasan menghasilkan `btc_world_detail_open` (`world_id`), `btc_news_detail_open` (`news_id`), atau `btc_media_detail_open` (`media_id`). Pembukaan halaman tujuan tetap dihitung sebagai page view. Klik bukan bukti video ditonton; playback mempunyai event sendiri. Preview tetap tidak mengirim ke GA4 produksi.

Pengujian sinkronisasi: `node tests/content-sync.test.cjs` (11 skenario). Termasuk tambah World kelima, record baru tanpa flag lama, publikasi bersama, ID Media ganda, fallback ID World salah/kosong, dan pemilihan kategori/paginasi untuk ID yang terletak di luar kelompok awal. Uji browser mencakup World keempat dari Main pada desktop/mobile, News recruitment, Media stamp, dan video yang sesuai. Website online serta `index.html` sementara belum diubah.

## J. Terjemahan konten

Setelah menambah/mengubah teks Inggris, buka translation-editor.html untuk mengisi terjemahan Indonesia/Jepang/Mandarin/Korea secara manual. Satu terjemahan record berlaku pada Main dan detail. Teks baru atau terjemahan kosong memakai fallback Inggris. Panduan: BAHASA_DAN_TABEL_TERJEMAHAN.md.
