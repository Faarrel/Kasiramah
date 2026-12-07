<p align="center">
  <img src="public/logo-192.png" width="96" alt="Logo Lapakasir" />
</p>

<h1 align="center">Lapakasir</h1>

<p align="center">
  Aplikasi kasir (POS) <b>offline</b> untuk UMKM Indonesia: kafe, warung, toko, dan usaha jasa.<br/>
  Jalan langsung di browser, bisa di-install seperti aplikasi, dan semua data tersimpan di perangkat sendiri.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-0050f3" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-strict-0050f3" alt="TypeScript" />
  <img src="https://img.shields.io/badge/PWA-offline-0050f3" alt="PWA offline" />
  <img src="https://img.shields.io/badge/status-demo-fab10e" alt="Status demo" />
</p>

<p align="center">
  <b><a href="https://lapakasir.pages.dev">Coba demo: lapakasir.pages.dev</a></b>
</p>

![Halaman Kasir](docs/screenshots/03-kasir.png)

> **Status:** versi web ini adalah **demo**. Versi aplikasi Windows dan Android dibuat dari kode yang sama
> (lihat [Aplikasi Desktop dan Android](#aplikasi-desktop-dan-android)). Data demo tersimpan di browser masing-masing
> pengunjung, jadi tidak ada data yang terlihat atau tertimpa orang lain.

---

## Daftar Isi

- [Kenapa Lapakasir](#kenapa-lapakasir)
- [Fitur](#fitur)
- [Tangkapan Layar](#tangkapan-layar)
- [Mulai Cepat](#mulai-cepat)
- [Coba di HP (jaringan yang sama)](#coba-di-hp-jaringan-yang-sama)
- [Aplikasi Desktop dan Android](#aplikasi-desktop-dan-android)
- [Hosting Demo di Cloudflare](#hosting-demo-di-cloudflare)
- [Data, Backup, dan Pindah Perangkat](#data-backup-dan-pindah-perangkat)
- [Printer dan Scanner](#printer-dan-scanner)
- [Peran Pengguna](#peran-pengguna)
- [Teknologi](#teknologi)
- [Struktur Folder](#struktur-folder)
- [Perintah](#perintah)
- [Rencana](#rencana)

## Kenapa Lapakasir

- **Tanpa internet.** Setelah dibuka sekali, aplikasi tetap jalan walau Wi-Fi mati. Cocok untuk warung dengan sinyal naik-turun.
- **Tanpa server dan tanpa biaya bulanan.** Semua data (menu, transaksi, laporan, foto) disimpan di perangkat itu sendiri.
- **Menyesuaikan jenis usaha.** Pilih Kafe, Warung, Toko, Jasa, atau Custom saat pertama kali dibuka. Fitur yang tidak dipakai disembunyikan supaya layar tetap sederhana.
- **Bahasa Indonesia dan Rupiah** dari awal sampai akhir, termasuk PPN, service charge, pembulatan, dan QRIS.

## Fitur

### Kasir
- Kartu menu bergambar dengan filter kategori, pencarian, favorit, dan sortir.
- **Opsi / varian** per menu: ukuran, es/panas, level gula, topping (bisa wajib atau opsional, pilih satu atau banyak).
- Keranjang dengan foto, catatan per item, dan tombol jumlah.
- **Jenis pesanan:** Dine In (dengan pilih meja), Take Away, dan Delivery (alamat dan nomor telepon).
- **Voucher & diskon:** maksimal 1 voucher + 1 diskon per transaksi.
  - **Diskon** dipilih kasir, misalnya "Promo 10%".
  - **Voucher** berupa kode dari pelanggan, dengan minimal belanja, masa berlaku, dan kuota pemakaian.
- Tambah menu cepat langsung dari layar kasir.
- Scanner barcode USB: scan ke kolom cari, produk langsung masuk keranjang.

### Pembayaran
- **Tunai, QRIS, dan Transfer**, dan bisa digabung dalam satu transaksi (misalnya sebagian tunai, sisanya QRIS).
- Tombol uang cepat (Uang Pas, Rp50.000, dan seterusnya) dan hitung kembalian otomatis.
- **QRIS dinamis:** unggah foto QRIS statis toko, lalu aplikasi membuat QR dengan nominal transaksi.
- Struk bisa dicetak, disimpan sebagai gambar, atau **dikirim lewat WhatsApp**.

### Pesanan (bon terbuka dan dapur)
- Simpan bon dulu, bayar belakangan.
- Status dapur: Diproses → Siap Disajikan → Selesai, lengkap dengan nomor antrian dan struk dapur.
- Pindah meja, **pisah bon**, dan **gabung bon** di meja yang sama.

### Produk dan Stok
- Kelola menu dan kategori, harga jual, modal, SKU, dan barcode.
- Stok dengan batas minimum, penanda stok menipis, serta riwayat tambah dan koreksi stok.
- Satuan desimal (per kg, liter, meter) untuk usaha timbangan.
- **Import / export CSV** untuk mengisi banyak produk sekaligus.
- Foto produk otomatis dikecilkan ke **maksimal 100 KB** (format WebP), jadi database dan backup tetap ringan.

### Laporan
- Ringkasan: penjualan, pajak, jumlah transaksi, rata-rata, pemasukan, pengeluaran, modal, dan **laba bersih**.
- Grafik penjualan per jam atau per hari, metode pembayaran, dan menu terlaris per kategori.
- Riwayat transaksi lengkap dengan pencarian dan filter.
- Catatan kas (pemasukan dan pengeluaran di luar penjualan).
- Periode: Hari Ini, Kemarin, 7 Hari, 30 Hari, Bulan Ini, atau tanggal sendiri.
- **Export** ke Excel (XLSX), CSV, PDF, atau cetak ringkasan ke printer thermal.

### Lainnya
- Shift kasir: buka dan tutup shift dengan hitungan uang kas yang seharusnya ada.
- Data pelanggan dengan isi otomatis saat mengetik nama di kasir.
- Pengaturan toko, pajak, service charge, pembulatan, rekening transfer, meja, petugas, dan catatan cepat.
- Modul bisa dinyalakan atau dimatikan kapan saja (Meja, Dapur, Stok, Barcode, dan lainnya).
- **Mode gelap**, sidebar yang bisa dilebarkan untuk menampilkan nama menu, dan tampilan responsif untuk desktop, tablet, dan HP.

## Tangkapan Layar

Semua tangkapan layar diambil di mode desktop (1440 × 900) dengan data contoh jenis usaha Kafe.

| Kasir | Pilih opsi menu |
|---|---|
| ![Kasir](docs/screenshots/03-kasir.png) | ![Opsi menu](docs/screenshots/04-opsi-menu.png) |

| Pembayaran | Beranda |
|---|---|
| ![Pembayaran](docs/screenshots/05-pembayaran.png) | ![Beranda](docs/screenshots/06-beranda.png) |

| Pesanan (bon terbuka dan dapur) | Produk |
|---|---|
| ![Pesanan](docs/screenshots/07-pesanan.png) | ![Produk](docs/screenshots/08-produk.png) |

| Laporan | Pelanggan |
|---|---|
| ![Laporan](docs/screenshots/09-laporan.png) | ![Pelanggan](docs/screenshots/10-pelanggan.png) |

| Pengaturan | Sidebar dengan nama menu |
|---|---|
| ![Pengaturan](docs/screenshots/11-pengaturan.png) | ![Sidebar dengan label](docs/screenshots/12-sidebar-label.png) |

| Mode gelap | Masuk dengan PIN |
|---|---|
| ![Mode gelap](docs/screenshots/13-mode-gelap.png) | ![Masuk](docs/screenshots/02-login.png) |

| Pertama kali dibuka (setup) |
|---|
| ![Setup](docs/screenshots/01-setup.png) |

## Mulai Cepat

Yang dibutuhkan: **Node.js 20.19 atau 22.12 ke atas**.

```bash
git clone https://github.com/Faarrel/Lapakasir.git
cd Lapakasir
npm install
npm run dev
```

Buka `http://localhost:5173`, lalu ikuti langkah setup:

1. Pilih jenis usaha (Kafe, Warung, Toko, Jasa, atau Custom).
2. Isi nama toko, nama pemilik, dan PIN 6 angka.
3. Atur pajak, meja, dan modul.
4. Pilih **Coba dengan data contoh** untuk langsung melihat menu, transaksi, dan laporan contoh,
   atau mulai dari data kosong.

Dengan data contoh, akun **Kasir 1** memakai PIN `111111`. PIN pemilik adalah yang kamu buat saat setup.

## Coba di HP (jaringan yang sama)

```bash
npm run dev -- --host
```

Terminal akan menampilkan alamat seperti `http://192.168.1.9:5173`. Buka alamat itu di browser HP yang terhubung ke Wi-Fi yang sama.

Supaya bisa di-install dan jalan offline sepenuhnya, gunakan versi build (HTTPS atau `localhost`):

```bash
npm run build
npm run preview
```

## Aplikasi Desktop dan Android

Versi aplikasi dibungkus dengan [Tauri 2](https://v2.tauri.app): kode React yang sama ditampilkan di jendela native, dengan installer Windows sekitar 5–10 MB. Datanya tetap tersimpan di perangkat dan bisa dipindah dengan Export/Import Backup seperti versi web.

### Unduh hasil build

Workflow [`.github/workflows/build-apps.yml`](.github/workflows/build-apps.yml) berjalan otomatis setiap push ke `main` (bisa juga dijalankan manual dari tab **Actions → Build aplikasi → Run workflow**).

1. Buka tab **Actions**, pilih run terakhir yang berhasil.
2. Di bagian **Artifacts**, unduh:
   - `lapakasir-windows` berisi installer `.exe` (NSIS), `.msi`, dan `Lapakasir-portable.exe` yang langsung jalan tanpa instalasi. Versi portable butuh WebView2, yang sudah ada di Windows 11 dan Windows 10 yang ter-update; datanya tetap tersimpan di PC tempat ia dijalankan, jadi pindahkan dengan Export/Import Backup.
   - `lapakasir-android` berisi `Lapakasir.apk` (untuk HP/tablet ARM, yaitu hampir semua perangkat Android).
3. Untuk APK: salin ke HP, buka, lalu izinkan "Instal aplikasi tak dikenal".

Artifact hanya bisa diunduh oleh akun GitHub yang login dan hilang setelah 90 hari. Untuk unduhan publik, buat tag versi; hasil build otomatis dilampirkan ke halaman **Releases**:

```bash
git tag v0.1.0
git push origin v0.1.0
```

### Kunci tanda tangan Android

Android hanya mau meng-update aplikasi yang ditandatangani dengan kunci yang **sama**. Tanpa pengaturan, workflow memakai kunci sementara yang berbeda setiap build, sehingga versi baru harus di-uninstall dulu (dan **datanya ikut terhapus**). Buat kunci tetap sekali saja:

```bash
keytool -genkeypair -v -keystore lapakasir.jks -alias lapakasir -keyalg RSA -keysize 2048 -validity 10000
```

Lalu di GitHub: **Settings → Secrets and variables → Actions → New repository secret**, tambahkan:

| Secret | Isi |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Isi file `lapakasir.jks` dalam base64 (PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("lapakasir.jks"))`, Linux/Mac: `base64 -w0 lapakasir.jks`) |
| `ANDROID_KEYSTORE_PASSWORD` | Password keystore |
| `ANDROID_KEY_ALIAS` | `lapakasir` (alias di perintah di atas) |

Simpan `lapakasir.jks` dan password-nya baik-baik dan **jangan di-commit**. Kalau hilang, aplikasi yang sudah terpasang tidak bisa di-update lagi.

### Build sendiri

Kebutuhan umum: Node.js dan `npm install` seperti di [Mulai Cepat](#mulai-cepat), lalu [Rust](https://rustup.rs) (stable).

**Windows (.exe / .msi)**

1. Pasang [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) dengan workload **Desktop development with C++** (termasuk Windows SDK). WebView2 sudah ada di Windows 10/11.
2. Jalankan:

   ```bash
   npm run tauri dev     # jendela aplikasi dengan hot reload
   npm run tauri build   # installer di src-tauri/target/release/bundle/
   ```

Untuk Mac dan Linux, ikuti [prasyarat Tauri](https://v2.tauri.app/start/prerequisites/); perintahnya sama. Installer Mac harus di-build di Mac.

**Android (.apk)**

1. Pasang JDK 17 dan [Android Studio](https://developer.android.com/studio). Di **SDK Manager**, pasang Android SDK Platform, Build-Tools, Command-line Tools, dan **NDK (Side by side)**.
2. Atur environment variable (contoh PowerShell, sesuaikan versi NDK yang terpasang):

   ```powershell
   [Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Android\Android Studio\jbr", "User")
   [Environment]::SetEnvironmentVariable("ANDROID_HOME", "$env:LOCALAPPDATA\Android\Sdk", "User")
   [Environment]::SetEnvironmentVariable("NDK_HOME", "$env:LOCALAPPDATA\Android\Sdk\ndk\27.2.12479018", "User")
   ```

3. Buka terminal baru, lalu:

   ```bash
   npm run tauri android init                              # sekali saja, membuat src-tauri/gen/android
   npm run tauri icon "public/Lapakasir Logo.png"          # pasang ikon Lapakasir ke proyek Android
   npm run tauri android dev                               # jalankan di HP (USB debugging) atau emulator
   npm run tauri android build -- --apk --target aarch64 armv7
   ```

   APK release ada di `src-tauri/gen/android/app/build/outputs/apk/` dan masih perlu ditandatangani (`apksigner`), atau buka folder `src-tauri/gen/android` di Android Studio lalu **Build → Generate Signed App Bundle / APK**.

iOS juga didukung Tauri, tetapi hanya bisa di-build di Mac dengan Xcode.

### Batasan versi aplikasi

- **Printer Bluetooth belum bisa** di aplikasi Windows dan Android, karena WebView-nya tidak menyediakan Web Bluetooth. Untuk sementara pakai versi web di Chrome/Edge, atau printer kabel di Windows.
- **Cetak lewat dialog print** jalan di Windows, tetapi tidak di Android.
- Data aplikasi terpisah dari data versi web di browser. Pindahkan dengan Export/Import Backup.

## Hosting Demo di Cloudflare

Demo di [lapakasir.pages.dev](https://lapakasir.pages.dev) di-hosting gratis di **Cloudflare Pages** yang tersambung ke repo ini: setiap push ke `main` otomatis di-build dan di-deploy ulang dalam satu sampai dua menit. Push ke branch lain mendapat alamat preview sendiri, misalnya `nama-branch.lapakasir.pages.dev`.

Untuk membuatnya di akun Cloudflare sendiri (misalnya setelah fork):

1. Dashboard Cloudflare → **Workers & Pages** → **Create application** → **Continue to Pages** → **Import an existing Git repository**, lalu pilih repo ini.
2. Isi pengaturan build:

   | Pengaturan | Nilai |
   |---|---|
   | Framework preset | None |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Environment variable | `NODE_VERSION` = `22` |

3. Klik **Save and Deploy**. Alamatnya menjadi `nama-proyek.pages.dev`; domain sendiri bisa ditambah di tab **Custom domains** proyek.

Tidak perlu file konfigurasi tambahan: Pages otomatis mengarahkan alamat seperti `/kasir` ke aplikasi, dan HTTPS-nya membuat versi web bisa di-install sebagai aplikasi (PWA).

## Data, Backup, dan Pindah Perangkat

- Data disimpan di **IndexedDB** browser (lewat [Dexie](https://dexie.org)), bukan di server. Setiap perangkat punya datanya sendiri.
- **Export Backup** (Pengaturan → Data dan Backup) menyimpan seluruh data ke satu file `.json`, **termasuk semua foto** (dalam bentuk base64).
- **Pindah perangkat:** Export Backup di perangkat lama, kirim filenya, lalu Import Backup di perangkat baru.

> **Perhatian:** Import **mengganti seluruh data** di perangkat tujuan, bukan menggabungkan.
> Jangan import ke perangkat yang sudah punya transaksi yang ingin disimpan.

## Printer dan Scanner

| Perangkat | Cara pakai |
|---|---|
| Printer thermal **kabel (USB)** | Pilih printer "Cetak" di pengaturan. Struk dikirim lewat dialog print sistem; driver printer harus sudah terpasang di Windows/Mac. |
| Printer thermal **Bluetooth** | Hanya printer Bluetooth Low Energy (BLE), di Chrome/Edge Android dan desktop. Tidak didukung di iPhone, dan belum di aplikasi desktop/Android. |
| Scanner barcode **USB** | Tidak perlu pengaturan. Scanner mengetik kode ke kolom cari lalu menekan Enter. |

Kertas struk 58 mm dan 80 mm didukung. Header, footer, dan isi struk bisa diatur di Pengaturan → Printer.

## Peran Pengguna

| Hak akses | Pemilik | Kasir |
|---|:---:|:---:|
| Transaksi, pesanan, pelanggan | ✓ | ✓ |
| Tandai favorit, tambah menu cepat | ✓ | — |
| Lihat laba, ubah harga modal | ✓ | — |
| Ubah atau hapus produk | ✓ | — |
| Batalkan pesanan yang sudah dibayar | ✓ | — |
| Export laporan, kelola catatan kas | ✓ | — |
| Pengaturan, kelola pengguna, backup | ✓ | — |

Setiap pengguna masuk dengan PIN 6 angka.

## Teknologi

| Bagian | Yang dipakai |
|---|---|
| Antarmuka | React 19, TypeScript, Tailwind CSS v4, Radix UI, ikon Lucide, font Geist |
| Data | Dexie (IndexedDB), Zustand |
| Build dan offline | Vite, vite-plugin-pwa (service worker) |
| Aplikasi desktop dan Android | Tauri 2 (Rust), GitHub Actions |
| Hosting demo | Cloudflare Pages |
| Export dan QR | SheetJS (XLSX), qrcode, jsQR, html-to-image |
| Pengujian | Vitest, Testing Library, fake-indexeddb |

## Struktur Folder

```text
src/
├── components/     # Komponen UI bersama (tombol, dialog, layout, sidebar)
├── db/             # Skema database, data contoh, dan repositori (orders, settings)
├── features/       # Satu folder per halaman: kasir, pesanan, produk, laporan, ...
├── hooks/          # Hook React (pengaturan, modul, media query)
├── lib/            # Utilitas kecil (id, gambar, waktu)
├── services/       # Logika bisnis: uang, pajak, QRIS, struk, backup, export, printer
├── store/          # State keranjang dan sesi login
└── styles/         # Token warna, font, dan gaya global
docs/screenshots/   # Gambar untuk README ini
public/             # Logo, favicon, dan ikon aplikasi
src-tauri/          # Pembungkus aplikasi desktop dan Android (Tauri)
.github/workflows/  # Build otomatis .exe dan .apk
```

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server pengembangan |
| `npm run dev -- --host` | Sama, tapi bisa dibuka dari HP di jaringan yang sama |
| `npm run build` | Cek tipe lalu build versi produksi ke folder `dist/` |
| `npm run preview` | Menjalankan hasil build |
| `npm test` | Menjalankan semua tes |
| `npm run typecheck` | Cek tipe TypeScript saja |
| `npm run tauri dev` | Menjalankan aplikasi desktop (butuh Rust) |
| `npm run tauri build` | Membuat installer desktop |
| `npm run tauri android build` | Membuat APK Android (butuh Android SDK dan NDK) |

## Rencana

- [x] Bungkus menjadi aplikasi **desktop** dan **Android** dengan Tauri, tanpa menulis ulang kode.
- [ ] Build **iOS** (butuh Mac).
- [ ] Pindah penyimpanan ke **SQLite** di versi aplikasi supaya data lebih awet.
- [ ] Plugin printer Bluetooth native agar bisa dipakai di aplikasi desktop, Android, dan iPhone.
- [ ] Sinkronisasi antar perangkat (misalnya HP kasir dan laptop pemilik), yang membutuhkan server.
