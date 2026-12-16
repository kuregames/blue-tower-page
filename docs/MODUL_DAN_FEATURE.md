# Menonaktifkan, mengganti, dan menambah feature

Semua contoh berikut diedit di `js/data/site-settings.js`, bagian **B1b — features**. Default paket tetap menampilkan semua section semula. Contoh pada panduan tidak otomatis ditampilkan.

## A. Menonaktifkan World, News, dan Media di Main

Temukan entri pada `features.home`, lalu ubah `enabled`:

```js
home: [
  { id:'hero', type:'hero', enabled:true },
  { id:'world', type:'world-preview', enabled:false },
  { id:'characters', type:'character-preview', enabled:true },
  { id:'news', type:'news-preview', enabled:false },
  { id:'media', type:'media-preview', enabled:false }
]
```

Main menampilkan Hero dan Characters. Section yang nonaktif tidak memakai ruang kosong dan controllernya tidak dibuat. Data World/News/Media serta halaman detail tetap tersedia. Kembalikan `enabled:true` untuk memunculkannya lagi.

Menghapus entri modul dari daftar juga membuat section bawaan itu tidak dipasang. Untuk pemula, `enabled:false` lebih mudah dibatalkan karena pengaturannya masih terlihat.

## B. Mengubah urutan

Urutan object pada daftar adalah urutan section. Misalnya, pindahkan entri Characters sebelum World untuk menampilkan Characters terlebih dahulu. Tidak perlu memindahkan blok HTML satu per satu.

ID modul harus unik pada satu halaman. Jangan menggunakan dua modul dengan target HTML yang sama secara bersamaan.

## C. Mengganti World dengan section baru

Ganti satu entri pada posisi yang sama dengan tipe `content`. `target:'#world'` memakai tempat section World lama tanpa menjalankan WorldCarousel.

```js
{
  id:'announcement',
  type:'content',
  target:'#world',
  enabled:true,
  content: {
    title:'Judul fitur baru',
    text:'Isi section yang ingin ditampilkan.',
    image:'assets/image/gambar-yang-sudah-tersedia.jpg',
    imageAlt:'Penjelasan gambar',
    actions:[{label:'Lihat berita',page:'news'}]
  }
}
```

Gunakan lokasi gambar yang benar-benar tersedia, atau hapus field `image` jika tidak diperlukan. Ganti tulisan contoh dengan isi yang kamu tentukan.

Hapus/nonaktifkan entri `world-preview` lama jika menggunakan target yang sama. Tipe `content` mendukung judul, teks, gambar, dan beberapa tautan. Layout section lain tetap memakai desain semula; section pengganti memakai gaya dasar ContentFeature yang dapat diedit di CSS.

## D. Menambah section tanpa mengganti section lama

Tambahkan object baru pada daftar, tanpa `target`:

```js
{
  id:'new-section',
  type:'content',
  enabled:true,
  content:{title:'Judul section',text:'Isi section.'}
}
```

PageComposer membuat elemen section secara otomatis. Letakkan object ini pada posisi urutan yang diinginkan. Kamu tidak perlu menambah tag section HTML untuk tipe ini.

## E. Berlaku juga pada halaman lain

| Halaman | Daftar settings | Modul bawaan |
| --- | --- | --- |
| Main | `features.home` | hero, world-preview, character-preview, news-preview, media-preview |
| Characters | `features.character` | character-profile |
| World | `features.world` | world-detail |
| News | `features.news` | news-list |
| Media | `features.media` | media-list |

Cara menambah modul `content` sama pada kelima halaman. Contohnya, pada `features.media` kamu dapat meletakkan intro `content` sebelum `media-list`.

Profil lengkap `character-profile` juga dapat membuat markup sendiri di halaman lain. Lihat `MAIN_DAN_CHARACTERS_SATU_HALAMAN.md` untuk menggabungkan Characters dan Main beserta navigasinya.

Untuk mengganti seluruh daftar Media dengan konten baru, nonaktifkan `media-list`, lalu tambahkan modul `content`. Halaman tetap memakai header/footer semula.

Jika section HTML bawaan dihapus langsung oleh editor, composer melewati module yang tempatnya tidak ditemukan; section lain tetap diinisialisasi. Console developer memberikan peringatan untuk membantu menemukan target yang hilang.

## F. Memotong bagian kecil di halaman detail

Bagian `parts` menyembunyikan kontrol tertentu sambil mempertahankan modul utamanya.

```js
character: [
  {
    id:'profile',type:'character-profile',enabled:true,
    parts:{factions:false,selector:true,share:false}
  }
]
```

Contoh tersebut tetap menampilkan profil dan pemilih karakter, tanpa rail faction dan tombol share. Jika rail faction dimatikan, pemilih beroperasi dalam faction aktif yang dipilih melalui default atau URL.

| Modul | Pilihan `parts` yang tersedia |
| --- | --- |
| character-profile | `factions`, `selector`, `share` |
| world-detail | `carousel`, `copy` |
| news-list | `filters`, `pagination` |
| media-list | `filters`, `pagination` |

`true` menampilkan bagian; `false` menyembunyikannya. Penyembunyian bagian kecil tidak otomatis mendesain ulang komposisi sisa halaman. Jika ingin menggunakan ruangnya secara berbeda, edit CSS tambahan yang terkait.

## G. Menonaktifkan satu halaman beserta menu

Ini berbeda dari menonaktifkan ringkasannya pada Main. Pada `pages`, ubah:

```js
pages:{home:true,world:false,characters:true,news:true,media:true}
```

Halaman World hilang dari menu. Jika URL halaman tersebut dibuka langsung, tampil keadaan halaman tidak tersedia. Tombol aplikasi yang menuju halaman nonaktif tidak melakukan navigasi dan memberi penjelasan.

Pengaturan ini adalah perilaku tampilan/navigasi, bukan sistem keamanan atau penghapusan file server. Untuk menghapus halaman publik secara fisik, file dan konfigurasi hosting tetap harus diubah saat deployment.

## H. Jika feature baru punya logika khusus

Konfigurasi tidak dapat menciptakan sembarang logika baru hanya dengan mengetik nama type. Feature seperti pencarian, galeri interaktif khusus, atau sistem lain memerlukan class yang mengimplementasikan perilakunya.

Standar pengembang:

1. Buat class feature dengan `mount()` dan `destroy()`; gunakan `Component.listen()` untuk event.
2. Berikan dependency melalui konstruktor.
3. Daftarkan satu factory pada `createFeatureRegistry()` di `js/core/features.js`.
4. Tambahkan file class pada urutan script HTML sebelum `app.js`.
5. Tambahkan entri type tersebut ke daftar halaman yang menggunakannya.
6. Uji kondisi aktif/nonaktif, layar kecil, dan cleanup.

PageComposer dan controller halaman lain tidak perlu diberi percabangan khusus untuk setiap feature baru. Editor konten kemudian dapat mengaktifkan/nonaktifkan type yang sudah didaftarkan melalui settings.

## I. Bagian yang mengurus pekerjaan ini

| Class | Pekerjaan |
| --- | --- |
| `FeatureRegistry` | Mencatat type dan factory yang tersedia. |
| `FeaturePlan` | Memeriksa ID/type serta urutan modul aktif. |
| `PageComposer` | Memasang modul aktif, menyembunyikan section nonaktif, dan menata urutannya. |
| `CompositeFeature` | Mengelompokkan komponen yang hidup/mati bersama. |
| `ContentFeature` | Section judul, teks, gambar, dan tautan yang dapat diisi lewat settings. |
| `HomeNewsFeature` | Mengelompokkan berita unggulan dan daftar ringkas Main. |

Destroy menghentikan komponen, menghapus elemen tambahan, dan memulihkan markup section yang dikelola. Edit settings lalu muat ulang halaman adalah cara penggunaan normal; versi ini tidak menyediakan panel CMS.
