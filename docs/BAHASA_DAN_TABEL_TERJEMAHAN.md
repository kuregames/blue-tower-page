# Bahasa dan tabel terjemahan manual

Ikon globe di header membuka **English**, **Bahasa Indonesia**, **日本語**, **简体中文** (Mandarin sederhana), dan **한국어** (Korea). Menu tersedia pada desktop dan mobile. Pilihan bahasa berlaku untuk menu, tombol, pesan status, World, karakter/faction, News, serta judul/kategori Media. Gambar dan video tidak diterjemahkan; file dan ID kontennya tetap sama.

## A. Mengganti bahasa sebagai pengunjung

1. Klik ikon globe di sebelah kelompok tombol header.
2. Pilih bahasa. Halaman dimuat ulang pada bahasa itu dengan ID konten dan anchor tetap dipertahankan.
3. Saat berpindah halaman, pilihan bahasa dibawa pada URL `lang=en`, `lang=id`, `lang=ja`, `lang=zh`, atau `lang=ko`.

Preferensi disimpan di browser jika penyimpanan diizinkan. Urutan pemilihan: bahasa valid pada URL → preferensi browser → `language.default` pada settings. URL tetap membawa bahasa jika penyimpanan browser diblokir. Dropdown dapat dipakai dengan keyboard: panah, Home/End, Enter, dan Escape; klik di luar menutup menu.

## B. Cara termudah: isi tabel tanpa mengedit HTML

1. Ekstrak paket website.
2. Buka **`translation-editor.html`** dari folder paket. Untuk preview server, jalankan `python -m http.server 8080`, lalu buka `http://localhost:8080/translation-editor.html`.
3. Cari teks melalui kotak pencarian, misalnya `Download`, `worldDetails`, atau nama karakter.
4. Isi kolom **Indonesia**, **日本語**, **简体中文**, dan **한국어**. Satu baris berarti satu teks yang dipakai oleh website.
5. Klik **Unduh site-translations.js**.
6. Pindahkan hasil unduhan ke **`js/data/site-translations.js`**, menggantikan file kamus lama. Pastikan nama tidak berubah menjadi `site-translations (1).js`.
7. Muat ulang website, pilih bahasa melalui globe, dan periksa hasilnya. Jika browser masih memakai file lama, lakukan hard refresh.

**Perubahan tabel belum diterapkan hanya dengan mengetik.** Editor membuat berkas unduhan; browser tidak dapat mengganti file website di komputer Anda secara otomatis. Ganti file kamus sesuai langkah 6. Tidak ada pengiriman ke layanan penerjemah dan tidak ada publikasi otomatis.

Teks Inggris konten dibaca dari `js/data/site-content.js`; jangan membuat salinan artikel Inggris di file HTML. Contoh bentuk tabel:

| Key | English | Indonesia | 日本語 | 简体中文 | 한국어 |
| --- | --- | --- | --- | --- | --- |
| `ui.download` | Download Demo | Unduh Demo | 体験版をダウンロード | 下载试玩版 | 체험판 다운로드 |
| `ui.world` | World | Dunia | 世界観 | 世界观 | 세계관 |
| `content.worldDetails.world-1.title` | Blue Tower | Menara Biru | 青の塔 | 蓝色高塔 | 푸른 탑 |

Kamus awal berisi 138 baris. Label utama Korea sudah diisi; 16 teks panjang Korea masih kosong dan memakai fallback Inggris sampai Anda menerjemahkannya. Terjemahan awal adalah teks kerja yang dapat diganti agar sesuai istilah IP dan gaya penulisan Anda. Nama diri dapat dipertahankan sama pada beberapa kolom. Teks dalam gambar, subtitle yang sudah menyatu ke video, dan alat editor lokal tidak diterjemahkan melalui menu pengunjung.

## C. Jika ingin memakai Excel atau Google Sheets

1. Di editor, klik **Ekspor CSV**.
2. Buka CSV sebagai **UTF-8**, dipisahkan koma, dengan enam kolom saat ini: `key,en,id,ja,zh,ko`.
3. Edit kolom `id`, `ja`, `zh`, dan `ko`. Pertahankan key serta teks sumber Inggris. Jangan menerjemahkan nama kolom.
4. Simpan/unduh kembali sebagai CSV UTF-8. CSV memakai kutip agar teks yang berisi koma, kutip, dan baris baru tetap satu sel.
5. Kembali ke editor, klik **Impor CSV**, lalu pilih file itu.
6. Klik **Unduh site-translations.js** dan ganti file kamus website.

CSV adalah format kerja editor; website memuat file kamus JS. **Mengganti CSV saja tidak mengubah website.** Impor sebagian mengganti key yang disediakan dan mempertahankan baris lain. Kolom yang tidak disertakan juga dipertahankan: impor CSV lama tanpa `ko` tidak menghapus terjemahan Korea. Sel kosong pada kolom yang disertakan berarti mengosongkan terjemahan itu. Baris dengan key ganda atau struktur CSV rusak ditolak. CSV tidak dapat berisi formula untuk menghasilkan terjemahan; isi sebagai teks biasa.

## D. Menambah konten dan memperbarui terjemahan

1. Tambahkan World/karakter/berita/media melalui `site-content.js` seperti panduan konten sebelumnya.
2. Buka ulang editor terjemahan. Teks baru otomatis muncul sebagai baris dengan key dari ID konten.
3. Isi terjemahan yang diperlukan, ekspor kamus JS, lalu ganti file kamus.

Contoh key:

| Isi | Contoh key |
| --- | --- |
| Judul World | `content.worldDetails.world-1.title` |
| Penjelasan World | `content.worldDetails.world-1.body` |
| Deskripsi karakter | `content.characters.lyra.description` |
| Label video karakter | `content.characters.lyra.playStyle.label` |
| Judul berita | `content.news.tgs-2026.title` |
| Judul video | `content.videos.video-1.title` |
| Judul gambar | `content.assets.asset-1.title` |
| Pesan video belum tersedia | `labels.unavailableVideo` |

Kolom terjemahan kosong akan memakai teks Inggris untuk baris itu. Jika teks Inggris konten berubah, terjemahan lama yang dibuat dari teks berbeda **tidak digunakan**: website memakai Inggris, dan editor mengosongkan kolom terjemahan baris tersebut untuk ditinjau ulang. Ini mencegah judul baru menampilkan terjemahan judul lama.

Teks dengan `{name}`, `{title}`, atau `{number}` adalah pola label. Pertahankan placeholder tersebut pada terjemahan, misalnya `Lihat detail {name}`. Jangan mengganti ID, `factionId`, `category`, path gambar/video, URL, atau `published` ketika menerjemahkan.

Main dan halaman detail membaca satu repository yang sudah dilokalkan. Mengganti judul World pada tabel berlaku untuk ringkasan Main dan halaman World dalam bahasa yang sama; tidak perlu menerjemahkan Main secara terpisah.

## E. Pengaturan bahasa yang tersedia

Di `js/data/site-settings.js`, cari `language`:

```js
language: {
  enabled:true,
  default:'en',
  storageKey:'btc.language.v1',
  available:[
    {code:'en',label:'English'},
    {code:'id',label:'Bahasa Indonesia'},
    {code:'ja',label:'日本語'},
    {code:'zh',label:'简体中文'},
    {code:'ko',label:'한국어'}
  ]
}
```

- Ubah `default` untuk bahasa awal pengunjung yang belum memilih bahasa.
- Ubah `label` untuk nama bahasa pada menu.
- Susunan `available` menentukan urutan menu; hapus satu entry untuk menyembunyikan bahasa itu.
- `enabled:false` menyembunyikan globe dan memakai bahasa default.
- Untuk menambah bahasa lain, tambahkan entry pada `available`, misalnya `{code:'fr',label:'Français'}`. Buka ulang editor: kolom `fr` otomatis tersedia. Isi terjemahan, unduh kamus JS, lalu ganti file kamus. Tidak perlu mengubah HTML atau class untuk bahasa tambahan.
- Untuk menyembunyikan Indonesia, hapus `{code:'id',label:'Bahasa Indonesia'}` dari `available`. Kolom dan terjemahan lama tetap tersimpan di editor agar dapat dipakai lagi. Bila default memakai bahasa yang dihapus, ubah default menjadi bahasa yang masih tersedia.
- Kode harus unik, misalnya `ko`, `fr`, atau `pt-BR`. CSV selalu diawali `key,en`, diikuti kode bahasa. Urutan kolom lama dipertahankan; bahasa baru ditambahkan di akhir.
- Default sekarang `en`; tidak ada deteksi lokasi/IP atau terjemahan otomatis. Preferensi yang pernah dipilih pengunjung dapat mendahului default.

## F. Pembagian OOP dan file

| Bagian | File / class | Tanggung jawab |
| --- | --- | --- |
| Q. Data tabel dan CSV | `js/core/localization.js` → `TranslationTable` | Validasi kolom bahasa dinamis/key unik, gabung CSV tanpa kehilangan kolom lain, ekspor JS, dan daftar baris dari konten |
| Q. Pilihan bahasa | `js/core/localization.js` → `LocaleService` | URL/preferensi/default, fallback, salinan konten terlokalisasi, serta settings pesan |
| V. CTA header | `js/components/header-panel.js` → `HeaderPanel` | Label utama header mengikuti ui.download/ui.playtest sesuai mode bersama |
| R. Tampilan | `js/components/language-controller.js` → `LanguageController` | Dropdown globe, akses keyboard, label menu/tombol/header/footer |
| S. Kamus | `js/data/site-translations.js` | Tabel manual yang dibaca service; hasil unduhan editor mengganti file ini |
| T. Editor | `translation-editor.html`, `js/pages/translation-editor.js` | Tabel input, pencarian, filter belum lengkap, impor CSV, dan unduhan |
| Helper label | `js/core/component.js` → `BTC.t` | Membaca teks UI dan mengisi placeholder; fallback Inggris tetap ada |
| Navigasi | `js/core/models.js` → `SiteRouter` | Membawa lang bersama ID item, dengan rute dan ID yang sama |
| Komposisi aplikasi | `js/app.js` → `SiteApplication` | Membuat service sekali sebelum repository dan menyuntikkannya ke router/controller |

ID konten, kategori teknis, file media, dan data Inggris asli tidak dimutasi oleh LocaleService. Event analytics tetap memakai ID yang sama di setiap bahasa. Template dan animasi memakai komponen yang sudah ada; tidak dibuat salinan halaman per bahasa.

## G. Batas dan pemeriksaan

18 skenario otomatis bahasa/tabel lulus, ditambah 59 skenario sebelumnya (total 77). Pengujian tambahan mencakup Korea, bahasa baru dari settings, impor CSV lama, penyembunyian bahasa, header/kode tidak valid, dan CSV Unicode. Browser memverifikasi lima pilihan, perpindahan Main ke World dengan lang=ko, judul 푸른 탑, kolom 한국어, serta edit dan unduh kamus. Pengujian bahasa sebelumnya mencakup Jepang/Mandarin/Indonesia, profil/play style, News/Media, dan menu mobile dengan keyboard.

Pengujian dilakukan pada preview lokal; penerapan di hosting serta pemeriksaan seluruh teks secara editorial oleh penutur asli belum dilakukan. Paket tidak mengganti `index.html` sementara atau menerbitkan website.
