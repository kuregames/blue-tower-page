# Main dan Characters menjadi satu halaman

Halaman adalah tempat menyusun feature. Profil Characters merupakan satu feature mandiri: bisa tampil sebagai isi halaman Characters atau sebagai section lengkap pada Main. Data karakter tetap sama.

## A. Menambah profil lengkap ke Main, section lama tetap ada

Di `js/data/site-settings.js`, tambahkan satu entri pada akhir `features.home`. Pertahankan semua entri lama:

```js
home: [
  {id:'hero',type:'hero',enabled:true},
  {id:'world',type:'world-preview',enabled:true},
  {id:'characters',type:'character-preview',enabled:true},
  {id:'news',type:'news-preview',enabled:true},
  {id:'media',type:'media-preview',enabled:true},
  {id:'profile-main',type:'character-profile',enabled:true}
]
```

Hasil: kelima section semula tetap tampil, lalu profil Characters lengkap muncul di bawahnya. Profil lengkap mencakup artwork, nama, quote, deskripsi, faction, thumbnail, dan arrow.

Menambah entri tidak menghapus section lain. Section hilang jika entri lama dinonaktifkan atau tidak lagi dimasukkan dalam daftar komposisi.

## B. Main hanya berisi Characters dan feature baru

Jika ini susunan yang memang kamu inginkan, daftar `features.home` dapat diganti dengan:

```js
home: [
  {id:'profile-main',type:'character-profile',enabled:true},
  {
    id:'new-feature',type:'content',enabled:true,
    content:{title:'Judul feature baru',text:'Isi feature baru.'}
  }
]
```

Hasil: header → profil Characters lengkap → feature baru → footer. Hero, ringkasan World, ringkasan Characters lama, News, dan Media tidak ditampilkan pada Main karena tidak ada dalam daftar ini. Data dan halaman detailnya tidak dihapus.

Ubah teks contoh sesuai kebutuhan. `content` mendukung judul, teks, gambar, dan tautan. Feature dengan perilaku baru yang belum tersedia memerlukan class/factory tambahan.

## C. Cara kerja menu Characters dan View More

Jika ada `character-profile` aktif pada Main:

- Menu Characters otomatis mengarah ke `index2.html#profile-main` (mengikuti ID modul dan rute Main).
- Tombol View More pada ringkasan karakter memilih profil yang sama di Main, kemudian menggulir ke profil lengkap.
- Pengunjung tetap berada di halaman Main saat profil lengkap tersedia di sana.
- URL menyimpan ID karakter dan anchor section; pilihan dapat dibagikan melalui tautan.

Jika tidak ada profil lengkap pada halaman saat ini, View More memakai router. Router tetap dapat mengarah ke profil Main jika pengaturan Main memang memuatnya, atau ke halaman Characters terpisah pada susunan bawaan.

Jika profil memakai `target:'#world'` untuk menggantikan section lama, anchor otomatis mengikuti ID DOM `world` yang sudah ada.

## D. Apakah character.html masih diperlukan?

Boleh tetap tersedia. Jika ingin mematikan halaman terpisah, ubah hanya:

```js
pages:{home:true,world:true,characters:false,news:true,media:true}
```

Menu Characters masih dapat menuju profil pada Main. Membuka file `character.html` langsung akan menampilkan keadaan halaman tidak tersedia. Ini adalah pengaturan tampilan/navigasi, bukan penghapusan file server.

Saat migrasi final, ganti `routes.home` menjadi `index.html` dan rename Main seperti rencana sebelumnya. Anchor Characters otomatis menggunakan rute Main yang baru.

## E. Jika tetap ingin menu membuka halaman Characters terpisah

Pada `site-settings.js`, isi:

```js
navigation:{characters:false}
```

Nilai ini mematikan pemilihan tujuan otomatis menu Characters; tujuan kembali ke rute Characters terpisah. Untuk mengubah menu ke lokasi tertentu secara eksplisit:

```js
navigation:{characters:{page:'home',feature:'profile-main'}}
```

View More pada halaman yang sudah memiliki profil lengkap tetap dapat memilih profil di tempat. Override `navigation` menentukan tujuan router/menu ketika navigasi antarlokasi diperlukan.

## F. Dipasang pada halaman lain

Tipe `character-profile` dapat ditambahkan pada `features.world`, `features.news`, atau `features.media` dengan cara yang sama. Root markup dan pencarian elemen milik komponen bersifat lokal; tidak mengambil nama, thumbnail, atau arrow dari section lain.

Jenis yang siap membuat markup baru melalui settings pada versi ini adalah `content` dan `character-profile`. Tipe bawaan lain masih memakai markup/template bawaannya. Pemindahan fitur interaktif lain perlu memastikan template dan controller-nya memang mandiri; mengganti nama type saja tidak menciptakan implementasi baru.

Untuk satu halaman dengan beberapa profil lengkap, tujuan otomatis Characters memakai profil lengkap pertama pada daftar Main. Atur `navigation` bila menginginkan anchor lain.

## G. Standar OOP yang mengurus penggabungan

- `CharacterFeature`: menyediakan template profil mandiri dan mendelegasikan interaksi ke CharacterPage.
- `CharacterPage`: menjalankan pilihan/faction/transisi pada root profil yang diberikan.
- `CharacterProfileView`: memperbarui elemen di dalam root tersebut.
- `FeatureDirectory`: menyediakan instance feature aktif untuk komunikasi View More tanpa pencarian DOM global.
- `SiteRouter`: menentukan halaman atau anchor tujuan.
- `PageComposer`: menyusun section sesuai daftar, tanpa menghapus section lain secara otomatis.

Default paket tetap menggunakan susunan lama. Tidak ada penggabungan atau penghapusan section pada website online.
