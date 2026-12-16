# Standar OOP website

## 1. Pembagian tanggung jawab

| Lapisan | Isi | Batas tugas |
| --- | --- | --- |
| Data | `site-content.js` | Menyimpan record; tidak mengakses DOM. |
| Settings | `site-settings.js` | Menyimpan pilihan perilaku/tampilan; tidak merender kartu. |
| Model / Repository | `models.js` | Validasi, pencarian data, dan state pilihan; tidak memakai CSS atau DOM. |
| Komponen | `component.js`, `site-ui.js`, `carousels.js` | Interaksi yang dipakai ulang; tidak menyalin data konten. |
| Modul / Composer | `core/features.js` | Memilih feature aktif, menata urutan, dan membuat komponen melalui registry. |
| Halaman / View | `pages/*.js` | Menyusun komponen atau memperbarui tampilan halaman tertentu. |
| Composition root | `app.js` | Membuat dependency dan memilih controller sesuai halaman. |
| Tampilan | HTML + CSS | Struktur dan desain; tidak menyimpan daftar karakter kedua. |

```mermaid
flowchart TD
    D["Data konten"] --> R["ContentRepository"]
    R --> M["Model pilihan"]
    R --> C["Controller halaman"]
    M --> C
    S["Settings"] --> C
    C --> V["View dan komponen"]
    V --> H["HTML dan CSS"]
```

## 2. Aturan penamaan dan struktur

- Class memakai `PascalCase`; method dan properti memakai `camelCase`.
- ID konten memakai huruf kecil dan tanda hubung, misalnya `blue-door`.
- ID bersifat stabil; mengganti nama yang ditampilkan tidak harus mengganti ID.
- Konstruktor menerima dependency dari luar. Komponen tidak membuat repository baru sendiri.
- Model tidak mencari elemen HTML. View tidak menghitung aturan anggota faction.
- Teks dari data dipasang menggunakan `textContent`, bukan disisipkan sebagai HTML yang dapat dieksekusi.
- Template dekoratif tetap dapat dibuat dari string tetap; konten editor diisi sesudahnya.
- Setiap komponen menyediakan `mount()` dan `destroy()`.
- Listener yang dipasang melalui `listen()` dilepas otomatis oleh `destroy()`.
- Durasi dan breakpoint dibaca dari settings, bukan disalin sebagai angka berbeda di tiap controller.
- Inheritance hanya dipakai untuk perilaku yang sama. Komponen lain dirangkai lewat composition.
- Tidak ada framework, bundler, atau dependency runtime tambahan.

## 3. Daftar class

| Class | Tanggung jawab | Input | Output |
| --- | --- | --- | --- |
| `ContentRepository` | Validasi dan akses data bersama | Objek konten | Record/daftar yang diminta |
| `SelectionModel` | Pilihan berputar untuk carousel | Daftar dan index | Item aktif |
| `CharacterSelection` | Menjaga faction dan karakter tetap sesuai | Repository dan ID | Anggota, karakter aktif, jendela thumbnail |
| `SiteRouter` | Membentuk dan membuka tujuan | Settings rute | URL halaman/profil |
| `Component` | Lifecycle dan cleanup event | Root DOM | mount/destroy/listen |
| `MotionController` | Transisi dan pembatalan render lama | Elemen, efek, durasi, callback | Render pilihan terbaru |
| `RevealController` | Teknik muncul section saat scroll | Settings reveal | Class is-visible |
| `ResponsiveController` | Mengukur ukuran layar | Breakpoint settings | data-btc-size |
| `Carousel` | Base class pilihan, arrow, titik, pager | Record dan kontrol | Pilihan serta status kontrol |
| `HeroCarousel` | Wallpaper pembuka | Data hero | Slide aktif |
| `WorldCarousel` | Kartu World di Main | worldDetails melalui repository.worlds() | Kartu sebelum/aktif/sesudah |
| `CharacterPreview` | Karakter ringkas di Main | Seluruh data characters dan faction | Artwork/thumbnail/ID tombol View More |
| `NewsCarousel` | Sorotan berita Main | Seluruh newsEntries yang published | Gambar/judul/tanggal |
| `MediaCarousel` | Baris video atau galeri | Data media | Kartu dan sumber klik yang sesuai |
| `CharacterProfileView` | Tampilan profil | Model pilihan | Profil, rail faction, thumbnail, arrow |
| `CharacterPage` | Alur halaman karakter | Repository, settings, query URL | Model + view + URL pilihan |
| `WorldPage` | Carousel dan penjelasan World | worldDetails | Kartu dan copy aktif |
| `CollectionPage` | Base class filter dan paginasi | Daftar dan kategori | Subset kartu |
| `NewsPage` | Kartu berita | Data news | Daftar berita |
| `MediaPage` | Kartu media | Video/assets | Daftar media per kategori |
| `ContentDialog` | Dialog, media, fokus, Escape | Record/URL/teks | Hasil klik yang dapat ditutup |
| `HeaderPanel` | Label, aksi, dan status CTA header bersama | Root header dan settings.header.cta | Label lokal, data-action, dan status tombol |
| `SiteNavigation` | Rute menu dan buka/tutup mobile | Router/settings | Menu yang sesuai layar |
| `SiteActions` | Menghubungkan aksi deklaratif | data-action dan service | Navigasi/dialog/share/musik |
| `HomePage` | Komposisi Main | Repository/settings | Instance komponen section |
| `SiteApplication` | Composition root | Data/settings/body | Halaman dan service yang terpasang |
| `FeatureRegistry` | Mendaftarkan type feature | Factory + selector bawaan | Definisi type yang tersedia |
| `FeaturePlan` | Validasi dan urutan modul aktif | Daftar feature per halaman | Modul yang enabled |
| `PageComposer` | Pasang/lepas/ganti modul | Registry dan rencana halaman | Komponen aktif dan urutan section |
| `CompositeFeature` | Mengelompokkan lifecycle komponen | Daftar komponen | Mount/destroy satu feature |
| `ContentFeature` | Section presentasi umum | Judul, teks, gambar, action | Section yang dapat ditambahkan lewat settings |
| `HomeNewsFeature` | Ringkasan News di Main | Repository | Berita unggulan dan daftar ringkas |
| `CharacterFeature` | Profil lengkap mandiri pada halaman mana pun | Root dan context aplikasi | Template lokal + CharacterPage |
| `FeatureDirectory` | Komunikasi antar-instance tanpa selector global | ID/type/instance feature aktif | Feature yang dapat menerima perintah |

## 4. Pewarisan yang dipakai

`Carousel` diturunkan menjadi `HeroCarousel`, `WorldCarousel`, `CharacterPreview`, `NewsCarousel`, `MediaCarousel`, dan `WorldPage`. Base class mengurus state/kontrol; subclass mengurus isi tampilan. Tidak ada rantai pewarisan panjang.

`CollectionPage` diturunkan menjadi `NewsPage` dan `MediaPage`. Base class mengurus filter/paginasi; subclass mengurus bentuk kartu.

Komponen yang memerlukan listener memakai `Component`. Controller menerima repository, router, dan settings melalui konstruktor. `HomePage` merupakan composer untuk daftar feature Main; PageComposer juga dipakai halaman lain.

## 5. Alur kasus utama

**View More:** CharacterPreview menyimpan `data-character-id` pada tombol → SiteActions menerima klik → SiteRouter membuka URL profil → CharacterPage membaca query → CharacterSelection memilih record yang sama → View menampilkan profil.

**Arrow profil:** klik Next → CharacterPage meminta `selection.move(1)` → model memilih anggota berikutnya pada faction aktif → MotionController membatalkan transisi lama → View memperbarui profil dan thumbnail → URL diperbarui.

**Tambah faction:** editor menambah satu object faction dan mengisi factionId pada karakter → repository memvalidasi → View membuat tombol faction dari daftar. Tidak perlu menulis handler baru atau menyalin tombol HTML.

## 6. Cara menambah perilaku

1. Tentukan apakah perubahan termasuk data, settings, model, komponen, atau halaman.
2. Jika perilaku dipakai ulang, buat class komponen dengan satu tanggung jawab.
3. Terima dependency lewat konstruktor dan daftarkan factory pada `createFeatureRegistry()`.
4. Pasang event pada `mount()` melalui `listen()`.
5. Lepas timer/resource pada `destroy()`.
6. Tambahkan pengujian skenario yang menguji hasil, bukan sekadar menyalin implementasi.
7. Jangan mengubah class CSS lama tanpa memeriksa semua halaman yang memakainya.

## 7. Format penjelasan script

Setiap script memuat RESPONSIBILITY, DOES NOT, INBOUND, dan OUTBOUND. Method yang memiliki alur penting dijelaskan dekat kodenya. Data dan settings diberi penanda huruf untuk editor pemula.

Namespace `window.BTC` menyimpan class dan satu instance aplikasi. `window.BTC_CONTENT` dan `window.BTC_SETTINGS` menjadi input deklaratif. Tidak ada variabel index global yang saling bertabrakan antarhalaman.

## 8. Pengukuran sebagai service terpisah

`AnalyticsService` menerima settings dan environment. `LocalAnalyticsAdapter` menangani preview; `GA4AnalyticsAdapter` menangani Google tag sesudah consent pada host produksi. `AnalyticsController` dan `AnalyticsConsent` mewarisi Component untuk cleanup listener/timer/observer. `AnalyticsReport` menghitung ringkasan buffer dan CSV. Komponen menerima service melalui dependency injection; tidak memanggil gtag secara langsung. Lihat `ANALYTICS.md` untuk tanggung jawab setiap class dan contoh event fitur baru.

## 9. Video Unique Play Style

Video per karakter mengikuti alur repository → view → SiteActions → ContentDialog. Method `characterPlayStyle(id)` mengubah data karakter menjadi record media; View hanya mengatur tombol, sedangkan dialog tetap menjadi pemilik lifecycle video. Tidak ada salinan pemutar untuk halaman Characters maupun profil yang di-embed. Daftar tanggung jawab tiap script dan cara edit tersedia di `CHARACTER_UNIQUE_PLAY_STYLE.md`.

## 10. Satu roster karakter untuk kedua tampilan

`ContentRepository.mainCharacters()` mengembalikan daftar characters yang sama dengan profil; tidak memfilter `featured`. `SelectionModel.visibleItems(count)` menyediakan jendela thumbnail murni tanpa DOM. `CharacterPreview` membaca jumlah thumbnail dan breakpoint melalui dependency settings.responsive, memperbarui jendela saat resize, serta mempertahankan ID global item untuk klik dan View More. Arrow dan titik tetap mengakses seluruh roster.

## 11. Ringkasan Main dari halaman asal

WorldCarousel dan WorldPage menerima repository.worlds(); NewsCarousel/HomeNewsFeature dan NewsPage menerima newsEntries(); kedua Media memakai mediaEntries(). Publikasi diperiksa sekali melalui repository.published(name). Main membatasi slot tampilan, bukan membuat salinan database. URL membawa ID, WorldPage memilih index awal, dan CollectionPage.revealItem memilih kategori/paginasi sebelum News/Media membuka dialog. Rincian tiap script ada di ISI_KONTEN_DAN_RINGKASAN_MAIN.md.

## 12. Bahasa dan tabel manual

TranslationTable bertugas memvalidasi/mengonversi kolom bahasa dinamis dan menggabungkan CSV tanpa menghapus kolom yang tidak disertakan, LocaleService bertugas memilih bahasa dan membuat data terlokalisasi, LanguageController bertugas pada dropdown/label DOM, dan SiteRouter mempertahankan lang. SiteApplication membuat service sebelum repository; data Inggris dan ID tetap utuh. Editor tabel terpisah dari website publik dan mengekspor file kamus yang dipasang manual. Tanggung jawab tiap script dan contoh tabel ada pada BAHASA_DAN_TABEL_TERJEMAHAN.md.

## 13. Tautan sosial bersama

Class `SocialLinks` mewarisi Component dan menerima settings melalui konstruktor. URL berasal dari socialLinks, urutan footer berasal dari footerSocials, dan ikon berasal dari template SVG tetap. SiteApplication memasang komponen ini sebelum SiteActions. SiteActions melewati anchor header data-social-key agar klik sosial tetap memakai perilaku browser asli. Penjelasan bagian U dan cara edit terdapat di PANDUAN_EDIT_PEMULA.md.


## 14. Timer carousel banner Main

`HeroCarousel` di `js/components/carousels.js` mewarisi pilihan/kontrol dari `Carousel`. Method `select()` tetap memakai model induk, lalu mengulang timer melalui `scheduleAutoplay()`. Method `setPaused()` mencatat alasan jeda dalam Set agar hover, fokus, visibility, dan reduced motion tidak saling membatalkan. `mount()` memasang listener dan IntersectionObserver; `destroy()` membatalkan timeout serta melepas observer/listener. Hanya ada satu timeout aktif per hero; carousel World/Characters/News/Media tidak mendapat autoplay tambahan. Data gambar tetap di site-content.js, perilaku di settings.motion.hero, dan efek visual di CSS asal. Header file menjelaskan tanggung jawab, input/output, dan batas class.


## 15. Panel header dengan satu konfigurasi

`HeaderPanel` menerima root dan settings melalui konstruktor. Mode downloads/playtest menyatukan label serta aksi; render memasang data-action yang dijalankan SiteActions. Tidak ada aturan berdasarkan halaman untuk menentukan CTA lagi. SiteApplication memasang HeaderPanel sebelum SiteActions, dan LanguageController tidak menimpa label slot data-header-cta. Class tetap memakai Component dan tidak menggandakan listener/dialog. Perubahan mode di settings berlaku pada kelima halaman. Tanggung jawab setiap script dan contoh pengisian tersedia di HEADER_PANEL.md.
