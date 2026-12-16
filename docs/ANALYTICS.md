# Analytics — panduan pemilik website

Measurement ID sudah diisi: **G-RLSX6VBMPZ**. Perubahan ini tersedia dalam paket pengembangan; website online belum diganti dan pengiriman ke properti GA4 belum diuji langsung.

## A. Dua tempat melihat angka

| Tempat | Data yang terlihat | Cara membuka |
| --- | --- | --- |
| Google Analytics 4 | Event pengunjung produksi yang menyetujui analytics dan berhasil terkirim | Properti yang memiliki ID di atas |
| `analytics-preview.html` | Buffer uji pada tab/browser ini saja, maksimum 1.000 event | Buka lewat server lokal, klik Buka Main, lakukan interaksi, lalu buka meter kembali di tab yang sama |

Meter lokal bukan dashboard admin untuk semua pengunjung. Jangan memakai angkanya sebagai hasil kampanye. Dashboard ini tidak memuat Google tag dan tidak menampilkan data properti GA4. Jangan memasukkan credential/API secret ke HTML atau JavaScript publik.

## B. Yang sudah dikonfigurasi

Pada `js/data/site-settings.js`, cari `analytics`:

```js
analytics: {
  enabled:true,
  provider:'ga4',
  measurementId:'G-RLSX6VBMPZ',
  productionHosts:['kuregames.com','www.kuregames.com'],
  // Pengaturan tambahan tetap mengikuti file aslinya.
}
```

- GA4 hanya digunakan pada HTTPS dengan hostname tepat dalam `productionHosts`.
- `localhost`, alamat preview, dan `file://` memakai buffer lokal; tidak mengirim event ke properti GA4.
- Di produksi, panel persetujuan kecil muncul di bagian bawah. Google tag baru dimuat setelah **Allow analytics**. **Decline** menghentikan pencatatan produksi. Pilihan dapat dibuka kembali melalui **Analytics preferences** di footer.
- Pilihan persetujuan tersimpan pada sesi tab. Membuka tab/sesi baru dapat menampilkan pilihan lagi.
- Preferensi Do Not Track/Global Privacy Control dihormati. Pengunjung yang menolak, pemblokir, atau kegagalan jaringan membuat jumlah GA4 tidak mewakili seluruh akses server.
- `enabled:false` mematikan service. `debugProduction:false` menjaga event produksi tidak dimasukkan ke buffer uji.

Jangan menambahkan snippet Google tag kedua atau menjalankan `gtag` langsung dari komponen lain. Semua pencatatan melalui `AnalyticsService`.

## C. Pengaturan satu kali di GA4 sebelum publikasi

Langkah ini belum dijalankan di akun Google Anda:

1. Buka properti yang benar dan **Admin → Data streams → stream website**. Pastikan ID stream cocok dengan `G-RLSX6VBMPZ`.
2. Pada **Enhanced measurement**, matikan pencatatan otomatis untuk stream paket ini. Event page view, scroll, klik download, dan video sudah dikendalikan kode ini. Secara khusus, jangan aktifkan **Page changes based on browser history events**: pemilihan karakter memakai `replaceState` untuk memperbarui URL dan tidak boleh dianggap sebagai halaman baru.
3. Jika ada pemasangan GA/GTM lama pada template/hosting, pastikan tidak ada tag tambahan yang mencatat event yang sama. Paket ini tidak mengubah konfigurasi hosting.
4. Untuk membandingkan section dan karakter di laporan, buat custom dimensions dengan scope **Event** untuk parameter `page_id`, `feature_id`, `character_id`, `faction_id`, `media_id`, dan `platform`. Tambahkan `campaign`/`content` bila ingin melihat label kampanye mentah yang sudah dibersihkan. Jangan membuat semuanya jika tidak dibutuhkan.
5. Bila klik demo menjadi target pemasaran, tandai `btc_demo_download_click` sebagai **key event**. Nama laporan harus tetap menyebut **klik download**, bukan unduhan selesai atau pemain baru.
6. Setelah paket diterbitkan pada domain produksi: buka website, setujui analytics, lalu periksa **Realtime** sambil membuka halaman dan memilih karakter. Verifikasi `page_view` dan `btc_character_select`; periksa klik Windows/Android jika memang ingin membuka unduhan.

Kode memakai `send_page_view:false` pada setiap halaman dan mengirim page view secara manual. Pengaturan history Enhanced Measurement perlu dimatikan terpisah; lihat [panduan resmi page view Google](https://developers.google.com/analytics/devguides/collection/ga4/views?hl=en). Field campaign mengikuti [referensi konfigurasi Google](https://developers.google.com/analytics/devguides/collection/ga4/reference/config).

## D. Daftar event dan arti angkanya

| Event | Arti | Parameter utama |
| --- | --- | --- |
| `page_view` | Satu pembukaan halaman setelah service boleh mencatat | `page_id`, `page_path` |
| `btc_section_view` | Section terlihat setidaknya separuh area acuannya selama 1 detik, sekali per pembukaan | `feature_id` |
| `btc_scroll_depth` | Ambang scroll 25/50/75/90% tercapai, sekali per ambang | `progress_percent` |
| `btc_engagement` | Durasi tab terlihat, dicatat saat tab disembunyikan/halaman ditinggalkan, minimum 1 detik | `engagement_ms` |
| `btc_navigation_click` | Menu/brand diklik | `feature_id`, `action` |
| `btc_download_options_open` | Dialog pilihan platform dibuka | `feature_id` |
| `btc_demo_download_click` | Tautan berkas Windows/Android diklik | `platform` |
| `btc_character_play_style_open` | Tombol Unique Play Style diklik | `character_id`, `media_id`, `feature_id` |
| `btc_character_profile_open` | View More diklik | `character_id`, `feature_id` |
| `btc_character_arrow` | Arrow karakter diklik | `direction`, `feature_id` |
| `btc_character_select` | Tampilan pilihan karakter diperbarui melalui interaksi | `character_id`, `faction_id`, `feature_id` |
| `btc_faction_select` | Tombol faction diklik, termasuk faction kosong | `faction_id` |
| `btc_news_open` | Kartu artikel dibuka | `news_id` |
| `btc_media_open` | Dialog video/gambar dibuka | `media_id`, `category` |
| `btc_video_unavailable` | Video belum mempunyai sumber | `media_id` |
| `btc_video_start` | Elemen video asli mulai diputar, sekali per pembukaan dialog | `media_id` |
| `btc_video_progress` | Pemutaran melewati 25/50/75% | `media_id`, `progress_percent` |
| `btc_video_complete` | Video mencapai event ended | `media_id` |
| `btc_video_error` | Elemen video melaporkan kegagalan | `media_id` |
| `btc_filter_select` | Filter News/Media diklik | `category`, `feature_id` |
| `btc_more_click` | More diklik ketika masih aktif | `feature_id` |
| `btc_share_click` | Tombol berbagi diklik | `feature_id` |

Klik share tidak membuktikan post berhasil; klik navigasi tidak membuktikan halaman tujuan selesai dimuat. Pengukuran tab terlihat tidak membuktikan perhatian aktif. Event video hanya mengikuti elemen HTML video asli, bukan embed YouTube; sumber video paket awal masih kosong sehingga pemutaran produksi belum diuji. Melompat ke bagian akhir video dapat melewati ambang progress dan tidak membuktikan semua durasi telah ditonton.

## E. Melacak sumber konten pemasaran

Contoh tautan saat masih memakai halaman pengembangan:

```text
https://www.kuregames.com/index2.html?utm_source=x&utm_medium=social&utm_campaign=lyra-intro&utm_content=post-01
```

Gunakan nama kampanye publik, singkat, berupa huruf/angka ASCII, titik, tanda hubung, underscore, atau titik dua. Jangan isi email, nama pengunjung, atau informasi pribadi. Parameter yang tidak sesuai pola diabaikan. Setelah migrasi, ubah nama file tautan menjadi `index.html`.

Service menyimpan sumber/medium/campaign/content pertama pada sesi tab (idle 30 menit membuat sesi uji baru), mengirim field campaign GA4 dan parameter label tersebut pada event. Query dan fragment URL tidak diteruskan sebagai `page_location`; referrer yang diteruskan dibatasi ke origin. Sesi uji lokal tidak sama dengan definisi sesi/pengguna GA4 dan tidak digunakan untuk mengidentifikasi orang lintas tab/perangkat.

## F. Cara menguji tanpa mencemari angka produksi

1. Jalankan `python -m http.server 8080` dari folder paket.
2. Buka `http://localhost:8080/analytics-preview.html`, lalu **Buka Main**.
3. Coba Download Demo, pilihan karakter, View More, faction, filter, dan kartu media.
4. Kembali ke `http://localhost:8080/analytics-preview.html` di tab yang sama. Klik **Perbarui** bila perlu.
5. **Ekspor CSV** menyimpan semua event di buffer, sementara tabel hanya menampilkan 200 event terakhir.
6. **Hapus data uji tab ini** menghapus buffer dan sesi uji, bukan data properti GA4. Buka ulang halaman website untuk memulai rangkaian baru.

Buffer memakai sessionStorage. Jika browser memblokir storage, service tetap berjalan dengan memori sementara pada halaman aktif; meter pada halaman terpisah tidak dapat membaca memori halaman sebelumnya. Membuka meter melalui tab lain atau alamat origin berbeda tidak memberikan buffer yang sama.

Rasio lokal = sesi yang memiliki page view dan setidaknya satu klik download ÷ sesi yang memiliki page view dalam buffer. Buffer terbatas membuat rasio ini hanya alat pemeriksaan alur. Tidak ada klaim jumlah unduhan selesai, instalasi, atau pemain; metrik itu memerlukan data platform/game terpisah.

## G. Standar OOP dan menambah pengukuran fitur baru

| Class | Tugas | Boleh diedit pemula? |
| --- | --- | --- |
| `AnalyticsStorage` | Menangani storage gagal tanpa menghentikan website | Biasanya tidak perlu |
| `LocalAnalyticsAdapter` | Buffer uji terbatas | Ubah batas melalui settings |
| `GA4AnalyticsAdapter` | Satu pintu pengiriman ke Google tag | ID/domain di settings |
| `AnalyticsService` | Consent, sesi, whitelist parameter, pemilihan adapter | Gunakan method `track` untuk fitur baru |
| `AnalyticsController` | Mengamati DOM modular, scroll, section, klik, durasi | Event baru dipasang terpusat bila diperlukan |
| `AnalyticsConsent` | Panel pilihan dan tombol preferences | Teks dapat diedit di class ini |
| `AnalyticsReport` | Ringkasan buffer dan CSV | Tidak menghitung data GA4 |

Contoh untuk developer setelah fitur baru berhasil menjalankan aksinya:

```js
this.context.analytics.track('btc_feature_open', {
  feature_id:this.root.dataset.featureId,
  action:'open'
});
```

Gunakan ID stabil. Parameter baru harus masuk whitelist `PARAMS` di `js/core/analytics.js` setelah diperiksa kebutuhannya. Jangan menyalin konfigurasi `gtag` ke setiap fitur. Section baru yang dipasang melalui PageComposer mendapat pengukuran `btc_section_view` otomatis lewat `data-feature-id`. Event perilaku khusus fitur tetap perlu ditambahkan di komponen yang menguasai aksi itu.

Video Unique Play Style membawa `character_id` pada event video, sehingga klik dan playback dapat dibedakan per karakter. Panduan pengisian: `CHARACTER_UNIQUE_PLAY_STYLE.md`.

## Ringkasan Main menuju halaman asal

`btc_world_detail_open` membawa world_id; `btc_news_detail_open` membawa news_id; `btc_media_detail_open` membawa media_id. Event ini mengukur klik ringkasan, sedangkan page_view menandai pembukaan halaman tujuan. world_id dapat didaftarkan sebagai custom dimension Event bila diperlukan. Hero Play Video dan Unique Play Style tetap memakai dialog langsung.
