<<<<<<< HEAD
# Geetapan Na POS

Aplikasi kasir berbasis HTML, CSS, dan JavaScript. Tidak memerlukan instalasi paket, build, PHP, atau database server.

## Menjalankan aplikasi

1. Buka folder `C:\laragon\www\sistem aplikasi kasir`.
2. Buka `index.html` dengan browser untuk langsung menggunakan aplikasi.
3. Jika Apache Laragon sedang aktif, aplikasi juga dapat dibuka melalui `http://localhost/sistem%20aplikasi%20kasir/`.

## Penyimpanan data

Menu, kategori, stok, pengaturan biaya layanan, dan transaksi tersimpan otomatis di `localStorage` browser yang digunakan. Data tidak tersinkron ke browser atau perangkat lain. Gunakan tombol unduh di kanan atas untuk membuat cadangan JSON secara berkala. Ekspor transaksi CSV/JSON tersedia pada halaman Laporan.

## Alur utama

- **Kasir:** pilih menu dan jumlah, tambahkan catatan item, pilih tipe pesanan serta metode bayar, lalu selesaikan transaksi. Tambahkan kategori melalui tombol **+ Kategori** di filter menu; kategori baru tersimpan otomatis di `localStorage`, ikut dalam cadangan JSON, dan tersedia pada dropdown menu serta editor/Quick Gallery. Kategori bawaan Minuman, Camilan, Makanan, dan Es krim tetap tersedia. Kanal GoFood, GrabFood, dan ShopeeFood otomatis memakai metode `Platform Online`; WhatsApp tetap dapat memakai Tunai, QRIS, E-Wallet, atau Transfer.
- **QRIS:** pilih metode QRIS di panel kasir, lalu unggah gambar QRIS resmi dari bank/PJP Geetapan Na. Gambar tersimpan di browser perangkat ini dan ditampilkan bersama total pesanan.
- **Antrean dapur:** gerakkan status pesanan dari Menunggu sampai Selesai; cetak tiket dapur dari kartu pesanan.
- **Menu & stok:** tambah/edit/hapus menu, atur stok dan ambang stok menipis, atau nonaktifkan ketersediaan. Pilih **Edit Gambar** pada kartu Kasir atau tabel Menu & Stok untuk mengunggah JPG/PNG/WEBP (maks. 5 MB), mengatur zoom/posisi/rotasi, memperbarui detail, lalu menyimpan otomatis ke `localStorage`. Gambar dipotong menjadi JPEG 640×390; tanpa foto, ilustrasi menu tetap digunakan. **Edit Menu & Gambar** membuka editor lengkap untuk pengelolaan katalog.
- **Laporan:** filter rentang tanggal untuk melihat omzet, transaksi, menu terlaris, pembayaran, kanal, dan riwayat.

Data awal dimuat otomatis saat pertama kali aplikasi dibuka. Hindari menghapus data situs/browser sebelum mencadangkan transaksi yang ingin disimpan.
=======
# aplikasi-kasir
>>>>>>> a973daba064b2a33eaa22799b92ffadc6ea34eeb
