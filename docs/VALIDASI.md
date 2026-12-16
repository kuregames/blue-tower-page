# Validasi versi OOP

## Pemeriksaan otomatis

Perintah: `node tests/models.test.cjs`.

Hasil: 22 skenario lulus.

1. Dua anggota faction: Next/Previous mengganti Rei dan Lyra.
2. Satu anggota: arrow tidak aktif.
3. Faction kosong: tidak menampilkan semua karakter sebagai pengganti.
4. Penambahan faction dan karakter pada data diterima tanpa perubahan handler/HTML.
5. Lebih dari tiga anggota: pilihan aktif selalu berada dalam jendela thumbnail 1/2/3 item.
6. Perpindahan faction memilih anggota faction yang benar.
7. ID salah tidak merusak pilihan yang valid.
8. URL View More memuat ID karakter yang dipilih; rute Main dapat diganti saat migrasi.
9. Carousel kosong/tunggal aman.
10. ID duplikat dan referensi faction yang hilang terdeteksi.
11. Transisi lama dibatalkan saat ada pilihan baru sebelum animasi selesai.
12. Efek none/reduced motion memperbarui tampilan tanpa menunggu animasi.
13. Modul nonaktif dikeluarkan dari rencana; urutan modul lain tidak berubah.
14. Type feature baru dapat didaftarkan tanpa mengubah PageComposer.
15. ID modul ganda dan type yang belum terdaftar terdeteksi.
16. Section Main nonaktif tidak otomatis menonaktifkan halaman detail.
17. Halaman nonaktif menolak navigasi aplikasi.
18. Characters dapat menjadi section Main meskipun file halaman terpisah dimatikan.
19. Penambahan profil lengkap tidak menghapus entri section Main lain.
20. Override navigasi dapat mempertahankan halaman Characters terpisah.
21. Directory feature melepas instance yang dihentikan.
22. Profil pengganti pada target lama memakai anchor DOM yang benar.

Semua file JavaScript produksi juga diperiksa dengan `node --check`.

## Pemeriksaan browser

Browser pengujian: Chrome. Pengujian memakai preview lokal, bukan website produksi.

| Kasus | Hasil yang diamati |
| --- | --- |
| Main → pilih Character Two → View More | URL profil memuat `character=character-two`; judul profil sesuai. |
| Blue Door → Next | Profil berubah dari Rei ke Lyra. |
| Black Door | Profil Selva tampil; arrow tidak aktif karena satu anggota. |
| Others | Pesan faction kosong tampil; tidak ada thumbnail. |
| Faction tambahan pada fixture QA | Tombol faction muncul otomatis dan profil anggota dapat dibuka. |
| Lebih dari tiga anggota pada fixture QA | Arrow dapat mencapai anggota setelah posisi ketiga; thumbnail mengikutinya. |
| Mobile 390 px | Mode mobile aktif; profil memakai satu thumbnail; menu dapat dibuka dan menavigasi ke Characters. |
| Tablet 768 px | Mode tablet aktif; jendela profil menampilkan dua thumbnail bila anggota mencukupi. |
| Desktop 1920 px | Copy profil dan selector berada di area sebelum rail faction; selector tidak memakai koordinat kiri tetap di luar layar. |
| Main desktop sekitar 1363 px | Offset dan ukuran 11 area utama cocok dengan source awal; tidak ditemukan perbedaan pada perbandingan tersebut. |
| Main mobile | Tombol demo berada di dalam lebar halaman; lebar konten tidak melebihi area viewport yang tersedia pada pemeriksaan akhir. |
| World → Next | Judul aktif berubah menjadi Entrance Lobby. |
| News → Notices | Tiga kartu kategori Notices ditampilkan. |
| More + saat semua item terlihat | Tombol nonaktif. |
| Klik kartu berita tanpa body | Dialog menyampaikan isi lengkap belum tersedia. |
| Media → Visuals | Dua kartu awal sesuai kategori; klik membuka gambar yang sesuai. |
| Video tanpa source | Dialog menyampaikan video belum tersedia; tidak mencoba file dummy yang hilang. |
| Download Demo | Dialog memuat pilihan Windows dan Android. |
| Escape pada dialog | Dialog ditutup dan fokus kembali ke pemicu. |
| World/News/Media Main nonaktif pada fixture | Ketiganya tersembunyi dengan tinggi 0; Hero dan Characters tetap bekerja. |
| Penggantian World dengan ContentFeature | Section pengganti tampil; urutan mengikuti daftar konfigurasi. |
| Penambahan section content | Elemen dibuat tanpa mengedit HTML Main dan muncul pada posisi yang dipilih. |
| Parts profil: faction/share nonaktif | Keduanya tidak tampil; pemilih dan arrow profil tetap bekerja. |
| Halaman World nonaktif | Menu disembunyikan; akses langsung menampilkan keadaan tidak tersedia. |
| Target section bawaan tidak ditemukan | Composer melewati modul tersebut; pemilih karakter lain tetap bekerja. |
| Default setelah penambahan composer | Ukuran/posisi 11 area utama Main tetap cocok dengan source awal. |
| Main hanya berisi profil lengkap | Profil serta arrow bekerja; section Main lama tersembunyi sesuai konfigurasi fixture. |
| Main lama ditambah profil lengkap | Kelima section lama tetap tampil; View More memilih Character Two di Main tanpa berpindah file. |
| Navigasi profil Main | Tujuan menu Characters menjadi rute Main dengan anchor profil. |
| Profil lengkap pada News | Profil dan arrow bekerja dengan root lokal pada halaman News. |
| Profil lengkap Main mobile | Pada viewport 390 px, lebar modul sesuai area konten dan satu thumbnail ditampilkan; arrow bekerja. |
| Halaman Characters bawaan setelah adapter | Arrow tetap mengganti Rei ke Lyra. |

Tidak ditemukan error aplikasi pada console preview dalam pemeriksaan akhir. Pesan extension browser bukan bagian dari aplikasi.

## Batas pengujian

- File video dan audio asli belum tersedia, sehingga pemutaran file produksi belum diuji.
- URL berkas demo dipertahankan dari source halaman sementara; keberhasilan unduhan/file tersebut belum diverifikasi ulang.
- Isi artikel lengkap dan tujuan social/legal/playtest belum diberikan pada data awal.
- Belum dilakukan pengujian lintas browser Safari/Firefox atau perangkat fisik.
- Fixture QA hanya berada pada area preview sementara; tidak masuk ke paket website.
- Pemeriksaan desktop Main membandingkan ukuran/posisi area utama, bukan klaim kesamaan setiap pixel pada seluruh browser.
- `css/style.css` dan seluruh gambar sumber yang disertakan disalin tanpa perubahan byte.
- `index.html` sementara tidak ada di paket dan tidak diubah. Tidak ada perubahan pada Drive atau website online.

## Analytics — 21 November 2026

- 15 skenario analytics lulus (`node tests/analytics.test.cjs`), ditambah 22 skenario model/modul sebelumnya yang tetap lulus. Semua script lolos `node --check`.
- Pengujian dengan environment tiruan membuktikan: produksi menunggu consent, penolakan menghentikan pencatatan, DNT/disabled/ID salah tidak memuat tag, host mirip tidak diterima, serta payload membuang email/query mentah. Perintah GA4 memakai ID yang diberikan dan campaign bersih. Ini tidak membuktikan penerimaan event oleh server GA4.
- Browser lokal: tiga pembukaan halaman menghasilkan tiga page view; perpindahan pilihan karakter memakai replaceState tanpa page view tambahan. Satu klik Windows pada fixture berkas teks lokal menghasilkan satu event klik download.
- Browser lokal mencatat View More, pilihan/faction/arrow, section terlihat, scroll, engagement, filter, media dibuka, dan status video belum tersedia. Atribusi kampanye tetap terbawa dari Main ke Characters dan Media.
- Ekspor CSV melalui UI berhasil. Meter memperlihatkan 26 event dalam satu sesi uji; angka ini hanya fixture pemeriksaan dan tidak disertakan sebagai data pemasaran.
- Main mobile tetap memiliki kelima section; Google tag dan panel consent tidak dimuat di preview. Arrow Characters pada viewport 390 px tetap mengganti Rei ke Lyra.
- Pengiriman produksi/Realtime, panel consent di domain produksi, dan pemutaran video asli belum diuji pada browser produksi. Pengaturan stream Enhanced Measurement dan publikasi belum dilakukan.

## Unique Play Style karakter — 21 November 2026

- Enam skenario tambahan lulus: video per ID mengikuti pilihan faction, label/judul editable dengan ID stabil, sumber kosong tidak mengambil video karakter lain, fitur nonaktif/data lama/ID salah aman, SiteActions membuka record yang tepat, dan keadaan video kosong tetap membawa identitas karakter pada metrik. Total 43 skenario otomatis lulus.
- Browser: Rei dan Lyra membuka judul dialog yang sesuai; Others menyembunyikan tombol. Pada desktop, tombol/Share tidak menimpa selector thumbnail pada data bawaan yang diperiksa.
- Klip MP4 H.264 QA lokal berdurasi 3 detik mencapai akhir tanpa error. Menutup dialog menghapus sumber dan mengembalikan fokus tombol. Event open/start/progress25/50/75/complete terlihat pada meter lokal dengan ID karakter yang benar.
- Dialog dan tombol diperiksa pada viewport 390 px serta profil lengkap yang dipasang di Main.
- Klip QA bukan video gameplay dan tidak disertakan dalam paket. Sumber gameplay semua karakter masih kosong. Belum ada perubahan pada hosting/Drive/index.html sementara.

## Perbaikan sinkronisasi roster — 21 November 2026

Penyebab sebelumnya: Main memakai filter `featured:true`, sedangkan empat profil awal berisi false. Filter tersebut telah dihapus untuk karakter dan fieldnya dihapus dari record karakter agar tidak membingungkan editor. Featured berita tetap berlaku.

- Lima skenario regresi tambahan lulus: seluruh roster sama termasuk empat profil awal; karakter baru tanpa flag langsung muncul pada kedua tampilan; flag lama false tidak menyembunyikan karakter; setiap ID Main membuka model/faction profil yang sama; jendela thumbnail tetap menyertakan pilihan aktif pada seluruh putaran. Total 48 skenario otomatis lulus (27 model, 15 analytics, 6 video karakter). Semua JavaScript produksi lolos syntax check.
- Browser Main desktop: tujuh pilihan dapat dilalui lewat arrow dan kembali ke Rei; tiga thumbnail dipertahankan. Pemilihan titik Selva menyelaraskan nama, artwork, faction, thumbnail aktif, dan ID View More.
- View More dari Selva membuka `character.html?character=selva`, dengan profil/faction yang sesuai pada desktop dan mobile.
- Resize Main: desktop 3, tablet 2, mobile 1 thumbnail. Semua tujuh pilihan tetap dapat diakses.
- Urutan section Main tetap hero, world, characters, news, media. CSS sumber/aset/index.html sementara tidak diubah; belum dipublikasikan.

## Ringkasan World/News/Media bersama — 21 November 2026

Aturan pada bagian historis di atas tentang featured berita, daftar World terpisah, serta showInMedia digantikan oleh sumber bersama dan published.

- 11 skenario sinkronisasi konten lulus; total 59 skenario otomatis lulus (27 model, 15 analytics, 6 play style, 11 sinkronisasi).
- Browser Main memperlihatkan empat titik World dan tiga slot kartu; memilih Void Floors membawa world=world-4 dan carousel World membuka Void Floors. Arrow berikutnya memilih Blue Tower dan memperbarui ID URL. Alur World keempat juga bekerja pada viewport 390 px.
- Keempat berita dapat dipilih pada carousel Main dengan tiga baris ringkas. Klik Recruitment membuka News, filter notices, dan dialog artikel yang sesuai.
- Klik Blue Tower Stamp Set dari Main membuka Media, memilih kategori stamps, dan menampilkan gambar yang sama. Klik video menuju Media dan membuka judul video yang sama; seluruh lima video kini ada dalam daftar. Special Wallpaper juga dapat diakses melalui pergeseran kartu Main.
- Hero Play video tetap membuka dialog pada Main. Sumber video/artikel asli yang belum tersedia tetap menampilkan pesan status.
- Judul/gambar/kategori sumber detail lama menjadi nilai bersama. Seluruh media sumber dipertahankan; duplikasi label World Main lama diganti oleh empat item World detail. Urutan dan struktur section dipertahankan. Tidak ada perubahan pada index.html sementara/hosting.

## Empat bahasa dan editor manual — 21 November 2026

- 12 skenario baru lulus: pilihan URL/preferensi/default, penolakan kode tak dikenal, storage diblokir, URL mempertahankan ID/UTM/anchor, terjemahan tanpa mutasi ID/gambar/publikasi, fallback kosong, sumber berubah, baris konten baru, CSV multiline/Unicode, key ganda, ekspor JS literal aman, dan service fallback bila kamus rusak. Total 71 skenario otomatis lulus.
- Browser: menu globe berisi empat bahasa; Jepang mengubah navigasi dan Download Demo. Main → World world-1 mempertahankan lang=ja dan menampilkan 青の塔. Mengganti Mandarin mempertahankan world-1 dan menampilkan 蓝色高塔.
- Indonesia tetap dipakai saat menuju Characters; faction, Unique Play Style, dan pesan video belum tersedia mengikuti bahasa. Filter News/Media tampil dalam Indonesia.
- Editor menampilkan 138 baris; input terjemahan dapat diedit dan unduhan JS/CSV berhasil. Nilai uji dikembalikan sebelum pemeriksaan selesai; file kamus paket tidak berisi teks uji.
- Globe tersedia pada mobile 390 px; empat pilihan dapat dibuka/dipilih. Escape menutup menu, End memindahkan fokus ke pilihan terakhir. Struktur section dan artwork tetap ada.
- Belum dipublikasikan. Video/gambar yang memuat teks tertanam tidak diterjemahkan; terjemahan awal adalah bahan kerja editorial yang dapat disunting pemilik.

## Tautan sosial resmi — 21 November 2026

- Pemeriksaan konfigurasi memastikan keempat URL tepat sama dengan yang diberikan pemilik. Kelima HTML memuat dua slot header YouTube/X dan script SocialLinks.
- Browser Main memastikan keenam anchor (dua header, empat footer) memiliki href yang benar, SVG, target=_blank, dan tidak membawa data-action yang akan membuka dialog. World, Characters, News, dan Media masing-masing memuat dua tautan header dan empat footer dengan Discord yang sama.
- Pemeriksaan visual header mempertahankan posisi globe, dua slot ikon, musik, dan CTA. Tidak ada kunjungan/join/login ke platform luar sebagai bagian dari pemeriksaan; yang diperiksa ialah pemasangan URL dan perilaku anchor lokal.
- Seluruh JavaScript lolos syntax check. CSS sumber, artwork, index.html sementara, dan hosting tidak diubah.


## Korea dan kolom bahasa dinamis — 21 November 2026

- Korea (`ko`, 한국어) tersedia pada settings, menu globe, dan editor. Default tetap Inggris. Dari 138 baris, 16 teks panjang Korea masih kosong dan memakai fallback Inggris.
- Editor membuat kolom dari kamus dan language.available. Bahasa berikutnya cukup ditambah pada settings; menyembunyikan bahasa tidak menghapus terjemahannya. Impor CSV lama mempertahankan kolom baru yang tidak disertakan.
- 18 skenario localization lulus, termasuk enam skenario baru: Korea, bahasa tambahan dari settings saja, impor CSV lama, bahasa tersembunyi, header/kode tidak valid, dan CSV Unicode. Dengan 59 skenario sebelumnya, total 77.
- Browser: lima pilihan menu terlihat; Korea mengubah navigasi/Download Demo; Main ke World mempertahankan world-1 dan lang=ko serta menampilkan 푸른 탑. Editor memperlihatkan 한국어, menerima perubahan teks, dan berhasil mengunduh kamus; nilai uji dikembalikan sebelum selesai.
- Tata letak publik dan CSS/aset asal dipertahankan. index.html sementara serta hosting tidak diubah.


## Perbaikan autoplay banner Main — 21 November 2026

- Penyebab: HeroCarousel sebelumnya hanya mengganti slide pada klik panah/titik; tidak ada penjadwalan otomatis. CSS transisi sudah ada.
- Ditambahkan satu timeout milik HeroCarousel, default interval enam detik. Pilihan manual mengulang jeda; hover/fokus, tab tersembunyi, section di luar layar, dan reduced motion menjeda autoplay. Destroy membatalkan timer serta melepas observer/listener.
- Pengaturan baru: motion.hero.autoplay dan motion.hero.interval. Transisi/desain dan gambar asli tetap digunakan; carousel section lain tidak diubah menjadi autoplay.
- Sembilan skenario regresi HeroCarousel lulus: putaran penuh dan indikator, panah/titik dan reset timer, jeda hover/fokus bersama, visibility/offscreen, reduced motion dengan manual, off/kosong/satu gambar, interval, cleanup, dan sentuhan/tambah gambar. Seluruh enam berkas pengujian lulus: 86 skenario. JavaScript produksi lolos syntax check.
- Browser preview membuktikan perpindahan otomatis ke wallpaper-2/wallpaper-3 dan kembali ke wallpaper-1, indikator mengikuti slide, kontrol manual tetap bekerja, serta jeda saat berinteraksi dan lanjut setelah fokus/kursor di header. Computed CSS tetap opacity 0.7s dan transform 1.4s; gambar berbeda terlihat. Lima section Main tetap ada.
- Tidak ada perubahan pada index.html sementara, hosting, CSS asal, atau aset gambar. Panduan pemula menjelaskan cara mengubah jeda/efek dan mengaktifkan atau menonaktifkan autoplay; STANDAR_OOP.md menjelaskan method dan lifecycle.


## Panel header OOP dan Download Demo — 22 November 2026

- Aturan SiteActions yang memilih downloads untuk Main dan playtest untuk halaman lain dihapus. HeaderPanel sekarang menerima settings.header.cta, memilih label serta aksi bersama, dan memasangnya pada slot data-header-cta di kelima HTML.
- Default mode downloads: kelima halaman memakai Download Demo dan dialog platform yang sama. Mode playtest tersedia sebagai konfigurasi alternatif, enabled:false menyembunyikan/menonaktifkan slot, dan mode tidak dikenal memakai default downloads.
- SiteApplication membuat komponen sebelum SiteActions. LanguageController tidak lagi menimpa label CTA header; HeaderPanel mengambil terjemahan melalui BTC.t. CSS, aset, posisi header, dan perilaku responsif tidak diubah.
- Browser memeriksa Main, World, Characters, News, dan Media: setiap CTA berlabel Download Demo, data-action downloads, dan membuka dialog Download Demo dengan Windows serta Android. Di Media berbahasa Korea, label/aria-label dan judul dialog berubah menjadi 체험판 다운로드, aksi tetap downloads dan kedua platform tersedia.
- Seluruh JavaScript produksi lolos syntax check. 15 skenario analytics dan 18 skenario localization yang relevan lulus. Tidak ada klaim mengunduh file sebenarnya; pemeriksaan klik berhenti pada dialog platform.
- Petunjuk konfigurasi dan penjelasan per script tersedia di HEADER_PANEL.md serta ditautkan dari README/panduan pemula. index.html sementara dan website online belum diubah.
