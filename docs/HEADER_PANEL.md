# Panel header bersama: Download Demo atau Apply for CBT

Tombol utama header pada Main, World, Characters, News, dan Media memakai satu class `HeaderPanel` dan satu pengaturan. Paket sekarang memakai **Download Demo** pada kelima halaman. Kliknya membuka dialog pilihan Windows/Android dari daftar `downloads` yang sudah ada.

## A. Cara mengganti tombol tanpa mengedit lima HTML

1. Buka `js/data/site-settings.js` memakai editor teks.
2. Cari `header` pada bagian V.
3. Atur blok ini:

```js
header: { cta: { enabled:true, mode:'downloads' } },
```

4. Simpan file, lalu muat ulang halaman yang sedang diperiksa. Pengaturan yang sama dibaca seluruh halaman.

| Yang ingin ditampilkan | Nilai `mode` | Hasil klik | Tempat mengisi tujuan |
| --- | --- | --- | --- |
| Download Demo | `'downloads'` | Dialog pilihan platform | Daftar `downloads` pada site-settings.js |
| Apply for CBT | `'playtest'` | Halaman pendaftaran | `playtestUrl` pada site-settings.js |

Untuk menyembunyikan tombol, ubah `enabled:true` menjadi `enabled:false`. Data URL tetap tersimpan. Mode yang kosong atau salah ketik kembali ke Download Demo. Jika mode playtest dipakai tetapi URL belum diisi, klik menampilkan pesan bahwa pendaftaran belum tersedia.

`mode` memilih label sekaligus aksinya. Anda tidak perlu mengganti tulisan tombol pada masing-masing HTML. Tombol Download Demo pada banner Main tetap merupakan tombol unduhan banner tersendiri.

## B. Mengubah tautan unduhan

Masih di `site-settings.js`, cari `downloads`. Setiap item berisi nama platform dan URL:

```js
downloads: [
  { label:'Windows', url:'https://example.com/demo-windows.zip' },
  { label:'Android', url:'https://example.com/demo-android.apk' }
],
```

URL pada contoh di atas adalah contoh penulisan: isi URL file demo Anda yang sebenarnya. Satu perubahan pada daftar ini dipakai oleh dialog unduhan dari semua halaman. Klik tombol header membuka dialog; file baru diunduh setelah pengunjung memilih platform.

## C. Terjemahan tombol

Buka `translation-editor.html`, cari key yang sesuai, lalu edit kolom bahasa tujuan:

| Mode | Key tabel |
| --- | --- |
| downloads | `ui.download` |
| playtest | `ui.playtest` |

Unduh `site-translations.js` dan ganti `js/data/site-translations.js`. Label header memakai pilihan bahasa yang sama dengan halaman. Terjemahan kosong memakai fallback Inggris. Langkah lengkap ada di `BAHASA_DAN_TABEL_TERJEMAHAN.md`.

## D. Penjelasan OOP per script

| Bagian | File / class | Tugas |
| --- | --- | --- |
| V. Konfigurasi | `js/data/site-settings.js` → `header.cta` | Menyimpan mode serta status tampil; tempat yang biasanya diedit pemilik website |
| V. Panel | `js/components/header-panel.js` → `HeaderPanel extends Component` | Membaca konfigurasi; memasang label terjemahan, `data-action`, dan status tombol pada slot header |
| E. Aksi klik | `js/components/site-ui.js` → `SiteActions` | Membaca `data-action`; memanggil dialog unduhan atau membuka URL playtest |
| E. Dialog | `js/components/site-ui.js` → `ContentDialog` | Menampilkan pilihan platform, mengelola fokus, dan menutup dialog |
| Q. Bahasa | `LocaleService` dan helper `BTC.t()` | Menyediakan teks sesuai bahasa pengunjung |
| R. Menu bahasa | `LanguageController` | Mengatur globe dan label lain; tidak menimpa label CTA yang dimiliki HeaderPanel |
| J. Perakitan | `js/app.js` → `SiteApplication` | Membuat HeaderPanel sekali per halaman, dengan dependency settings, sebelum memasang SiteActions |
| Struktur | Kelima HTML → `[data-header-cta]` | Menyediakan slot tombol dengan class/desain semula dan memuat script yang sama |

Pada class HeaderPanel, `constructor()` menerima root header dan settings dari aplikasi. `mount()` memanggil `render()`. `render()` memasangkan label dan aksi dari mode yang sama; status tersembunyi juga menonaktifkan tombol dan menghapus aksi kliknya. Class ini memakai lifecycle `Component`; ia tidak membuat listener unduhan kedua. Menu navigasi, ikon sosial, dan menu bahasa tetap dikelola class masing-masing.

CSS tidak perlu diubah untuk mengganti mode tombol. Posisi header dan perilaku responsif mengikuti desain yang sudah ada. Paket ini tidak mengubah index.html sementara atau menerbitkan perubahan ke hosting.
