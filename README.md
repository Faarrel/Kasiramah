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

![Halaman Kasir](docs/screenshots/03-kasir.png)

> **Status:** versi web ini adalah **demo**. Rencananya Lapakasir akan dibuat menjadi aplikasi mobile dan desktop
> dengan kode yang sama (lihat [Rencana](#rencana)).

---

## Daftar Isi

- [Kenapa Lapakasir](#kenapa-lapakasir)
- [Fitur](#fitur)
- [Tangkapan Layar](#tangkapan-layar)
- [Mulai Cepat](#mulai-cepat)
- [Coba di HP (jaringan yang sama)](#coba-di-hp-jaringan-yang-sama)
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
| Printer thermal **Bluetooth** | Hanya printer Bluetooth Low Energy (BLE), di Chrome/Edge Android dan desktop. Tidak didukung di iPhone. |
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

## Rencana

- [ ] Bungkus menjadi aplikasi **Android/iOS** dengan Capacitor dan **desktop** (Windows/Mac) dengan Tauri, tanpa menulis ulang kode.
- [ ] Pindah penyimpanan ke **SQLite** di versi aplikasi supaya data lebih awet.
- [ ] Plugin printer Bluetooth native agar bisa dipakai di iPhone.
- [ ] Sinkronisasi antar perangkat (misalnya HP kasir dan laptop pemilik), yang membutuhkan server.
