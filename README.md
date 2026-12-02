# RuangPeduli

### Pendataan & Dukungan Siswa
**SMKN 8 Malang**

## 1. Deskripsi Aplikasi

RuangPeduli merupakan aplikasi berbasis web yang digunakan untuk melakukan pendataan kondisi siswa serta membantu petugas dalam memantau dan memberikan tindak lanjut terhadap pengajuan siswa.

Aplikasi ini dibuat sebagai proyek asesmen kelas XI RPL C.

## 2. Fitur Aplikasi

### A. Siswa
- Login dan logout.
- Melihat dashboard siswa.
- Mengisi formulir kondisi siswa.
- Mengubah data pengajuan.
- Melihat status pengajuan.
- Melihat pesan tindak lanjut dari petugas.

### B. Petugas
- Login dan logout.
- Melihat dashboard petugas.
- Melihat daftar pengajuan siswa.
- Melihat detail pengajuan.
- Memperbarui status pengajuan.
- Memberikan pesan kepada siswa.
- Menambahkan catatan internal.
- Melihat audit log.
- Mengekspor data pengajuan ke PDF.
- Mengekspor data pengajuan ke Excel.

## 3. Teknologi yang Digunakan

- HTML — membuat struktur halaman web.
- CSS — mengatur tampilan dan desain aplikasi.
- JavaScript — mengatur interaksi pada halaman web.
- Node.js — menjalankan JavaScript pada server.
- Express.js — mengelola server dan API.
- MySQL — menyimpan data aplikasi.
- bcrypt — melakukan hashing password.
- express-session — mengelola sesi login pengguna.
- PDFKit — membuat dokumen PDF.
- ExcelJS — membuat dokumen Excel.

## 4. Struktur Folder

Berikut merupakan susunan folder dan file pada aplikasi RuangPeduli:

- `config` : menyimpan konfigurasi koneksi database.
- `controllers` : mengatur proses dan fungsi aplikasi.
- `database` : menyimpan file SQL database.
- `middleware` : mengatur pemeriksaan login dan hak akses.
- `public` : menyimpan file CSS, JavaScript, dan gambar.
- `routes` : mengatur alamat API aplikasi.
- `views` : menyimpan halaman HTML siswa dan petugas.
- `server.js` : file utama untuk menjalankan aplikasi.
- `seed.js` : digunakan untuk membuat akun pengguna.

## 5. Cara Instalasi

1. Pastikan Node.js dan MySQL sudah terinstal.
2. Buka folder proyek RuangPeduli.
3. Buka terminal di dalam folder proyek.
4. Jalankan perintah berikut:

```bash
npm install
```

5. Buat database dengan nama `asesmen`.
6. Import file `database/skema.sql` ke database.
7. Sesuaikan konfigurasi database pada file `.env`.

## 6. Cara Menjalankan Aplikasi

1. Pastikan MySQL sudah aktif melalui Laragon.
2. Buka terminal di folder proyek.
3. Jalankan perintah untuk membuat akun demo:

```bash
node seed.js
```

4. Jalankan aplikasi dengan perintah:

```bash
node server.js
```

5. Buka browser dan akses alamat:

`http://localhost:3001`

## 7. Akun Demo

Aplikasi memiliki dua jenis akun, yaitu siswa dan petugas.

**Akun siswa:**
- Username: `aura`
- Password: `281104`

**Akun petugas:**
- Username: `alifia`
- Password: `826340`

## 8. Penutup

Aplikasi RuangPeduli dibuat untuk membantu proses pendataan kondisi siswa dan mempermudah petugas dalam memberikan tindak lanjut.

Dengan adanya aplikasi ini, diharapkan proses pendataan dan pemantauan siswa dapat dilakukan dengan lebih mudah dan terstruktur.