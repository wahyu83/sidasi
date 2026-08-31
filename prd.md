Berikut adalah PRD **Final** yang telah diperbarui dengan penambahan fitur **CRUD (Create, Read, Update, Delete)** untuk data siswa secara lengkap dan terstruktur:

---

# Product Requirements Document (PRD)

**Nama Produk:** Sistem Informasi Data Siswa (SIDASI)  
**Versi Dokumen:** 3.0 (Final)  
**Tanggal:** 26 Oktober 2023  
**Penulis:** Tim Produk  
**Status:** Disetujui

---

## 1. Ringkasan Eksekutif

SIDASI adalah aplikasi web internal yang dirancang untuk memudahkan staf administrasi sekolah dalam mengelola, melihat, dan mencari data siswa secara efisien. Aplikasi ini mendukung **operasi CRUD lengkap** (Create, Read, Update, Delete) untuk data siswa, impor data massal melalui file CSV, pengelolaan foto profil siswa dengan batasan ukuran tertentu, pencarian data yang cepat dan fleksibel, serta pengelolaan kenaikan kelas dan data alumni secara terstruktur.

Dibangun menggunakan **Next.js**, **PostgreSQL**, dan **Prisma ORM**, aplikasi ini menawarkan performa tinggi, keamanan, skalabilitas, dan kemudahan maintenance.

---

## 2. Tujuan & Sasaran

- Menyediakan platform terpusat untuk mengelola data siswa aktif dan alumni.
- Mendukung operasi **CRUD lengkap** untuk manajemen data siswa secara individual.
- Mempercepat proses input data melalui impor CSV dibanding input manual.
- Memastikan manajemen foto profil yang efisien dengan batasan ukuran file.
- Menyediakan fitur pencarian dan filter yang fleksibel.
- Mengelola proses kenaikan kelas secara massal dengan efisien dan akurat.
- Memisahkan data siswa aktif dan alumni secara jelas.
- Menggunakan arsitektur modern (Next.js, Prisma, PostgreSQL) untuk memudahkan pengembangan dan pemeliharaan.

---

## 3. Persona Pengguna

| Peran | Deskripsi | Kebutuhan Utama | Hak Akses |
|-------|-----------|-----------------|-----------|
| Admin Sekolah | Mengelola seluruh data siswa, CRUD lengkap, impor CSV, foto, kenaikan kelas, dan alumni | Akses penuh ke semua fitur | Create, Read, Update, Delete |
| Guru/Staf | Mencari informasi siswa, melihat daftar kelas | Akses terbatas (read-only) | Read |
| Wali Kelas | Mengelola data siswa di kelasnya, mengusulkan kenaikan kelas | Akses terbatas ke kelas yang diampu | Read, Update (terbatas) |
| Kepala Sekolah | Melihat ringkasan statistik siswa aktif dan alumni | Dashboard dan laporan | Read |

---

## 4. Kebutuhan Fungsional

### A. CRUD Manajemen Data Siswa

#### 4.A.1 Create (Tambah Siswa Baru)

**Deskripsi:**  
Admin dapat menambahkan data siswa baru secara manual melalui formulir.

**Formulir Tambah Siswa:**
| Field | Tipe | Validasi | Wajib |
|-------|------|----------|-------|
| Nama Lengkap | Text | Min 3 karakter, max 100 karakter | ✅ |
| NISN | Text | Harus unik, 10 digit angka | ✅ |
| Jenis Kelamin | Radio/Dropdown | L/P | ✅ |
| Kelas | Dropdown | Sesuai daftar kelas yang tersedia | ✅ |
| Jurusan | Dropdown | Sesuai daftar jurusan | ❌ |
| Alamat | Textarea | Max 500 karakter | ❌ |
| Tanggal Lahir | Date Picker | Format DD/MM/YYYY | ❌ |
| Tahun Masuk | Number | Format YYYY | ✅ |
| Foto Profil | File Upload | Maks 200KB, format JPEG/PNG/WebP | ❌ |

**Perilaku:**
- Sistem memvalidasi NISN unik sebelum menyimpan.
- Jika NISN sudah terdaftar, tampilkan pesan error "NISN sudah terdaftar".
- Setelah berhasil disimpan, tampilkan notifikasi sukses dan redirect ke halaman detail siswa.
- Data baru otomatis berstatus **Aktif**.

---

#### 4.A.2 Read (Lihat Data Siswa)

**Deskripsi:**  
Pengguna dapat melihat data siswa dalam bentuk daftar (tabel) dan detail individual.

**4.A.2.1 Lihat Daftar Siswa:**
- Sistem menampilkan data dalam tabel dengan pagination (10, 25, 50, 100 baris per halaman).
- Kolom yang ditampilkan: Foto (Thumbnail), Nama, NISN, Jenis Kelamin, Kelas, Jurusan, Status, dan Aksi.
- Default tampilan: Hanya siswa dengan status **Aktif**.
- Fitur sorting pada setiap kolom (ascending/descending).

**4.A.2.2 Lihat Detail Siswa:**
- Pengguna dapat mengklik nama siswa untuk melihat halaman detail.
- Halaman detail menampilkan:
  - Foto profil beresolusi penuh
  - Semua atribut siswa
  - Riwayat kenaikan kelas
  - Tombol Edit dan Delete

**4.A.2.3 Pencarian & Filter:**
- Pencarian berdasarkan kata kunci (Nama atau NISN).
- Filter berdasarkan: Kelas, Jurusan, Status (Aktif/Alumni), Tahun Ajaran, Tahun Masuk.
- Kombinasi multiple filter didukung.

---

#### 4.A.3 Update (Edit Data Siswa)

**Deskripsi:**  
Admin dapat mengubah data siswa yang sudah ada.

**Formulir Edit Siswa:**
- Formulir yang sama dengan tambah siswa, namun sudah terisi dengan data existing.
- Semua field dapat diubah kecuali NISN (perlu konfirmasi khusus jika ingin mengubah).
- Foto profil dapat diganti dengan yang baru.

**Perilaku:**
- Sistem menampilkan data existing saat halaman edit dibuka.
- Validasi NISN unik tetap berlaku (jika NISN diubah).
- Setelah berhasil diupdate, tampilkan notifikasi sukses.
- Perubahan data tercatat di log aktivitas (jika fitur tersedia).

**Update Khusus:**
- **Update Status:** Admin dapat mengubah status siswa (Aktif, Alumni, Pindah, DO).
- **Update Kelas Individual:** Admin dapat mengubah kelas siswa secara manual (tercatat di riwayat kelas).

---

#### 4.A.4 Delete (Hapus Data Siswa)

**Deskripsi:**  
Admin dapat menghapus data siswa dari sistem.

**Perilaku:**
- Sistem menampilkan dialog konfirmasi sebelum menghapus: "Apakah Anda yakin ingin menghapus data siswa [Nama]?"
- Dialog konfirmasi menampilkan informasi tambahan: NISN, Kelas, dan Jumlah riwayat kelas yang akan ikut terhapus.
- Jika siswa memiliki riwayat kelas, sistem memperingatkan bahwa riwayat juga akan dihapus.
- Setelah konfirmasi, data siswa dan semua data terkait (riwayat kelas, foto) dihapus dari sistem.
- Tampilkan notifikasi sukses setelah penghapusan.

**Aturan Penghapusan:**
- **Soft Delete (Rekomendasi):** Data siswa ditandai sebagai terhapus namun tetap tersimpan di database untuk keperluan audit.
- **Hard Delete:** Data benar-benar dihapus dari database (hanya untuk admin dengan hak khusus).

**Pencegahan:**
- Sistem mencegah penghapusan jika ada proses yang sedang berjalan.
- Data alumni yang sudah memiliki `tahunLulus` tidak dapat dihapus tanpa persetujuan khusus (untuk menjaga integritas data kelulusan).

---

### B. Impor Data via CSV

#### 4.B.1 Template CSV
- Sistem menyediakan tombol unduh template CSV standar.
- Kolom template: `nama`, `nisn`, `jenis_kelamin`, `kelas`, `jurusan`, `alamat`, `tanggal_lahir`, `tahun_masuk`.

#### 4.B.2 Mekanisme Upload
- Pengguna dapat mengunggah file CSV (format `.csv`).
- Sistem memvalidasi header file CSV sebelum memproses data.
- Sistem menampilkan preview data CSV sebelum disimpan ke database.

#### 4.B.3 Proses Impor
- Menggunakan transaksi database.
- Jika 1 baris error (misal NISN duplikat), sistem menandai baris tersebut dan tetap menyimpan baris valid lainnya.
- Setelah impor, tampilkan ringkasan: Jumlah data berhasil, jumlah gagal, dan alasan kegagalan.
- Data yang diimpor otomatis berstatus **Aktif**.

**Mode Impor:**
- **Mode Tambah:** Hanya menambahkan data baru, melewati NISN yang sudah ada.
- **Mode Update:** Memperbarui data existing berdasarkan NISN.
- **Mode Campuran:** Tambah data baru dan update data existing.

---

### C. Manajemen Foto Siswa

#### 4.C.1 Upload Foto
- Format yang diterima: JPEG, PNG, WebP.
- **Batasan Ukuran:** File foto **tidak boleh melebihi 200 KB**.
- Jika melebihi, sistem menolak dan menampilkan pesan error yang jelas.
- Opsi kompresi otomatis di sisi klien direkomendasikan.

#### 4.C.2 Update/Replace Foto
- Admin dapat mengganti foto siswa melalui halaman edit.
- Foto lama dihapus dari storage saat diganti dengan yang baru.

#### 4.C.3 Delete Foto
- Admin dapat menghapus foto siswa tanpa menghapus data siswa.
- Setelah foto dihapus, sistem menampilkan placeholder default.

#### 4.C.4 Penyimpanan
- Foto disimpan di storage lokal (`/public/uploads`) atau layanan cloud (misal S3).
- Path/URL foto disimpan di database PostgreSQL.
- Format nama file: `siswa_{NISN}_{timestamp}.{ext}` untuk menghindari duplikasi.

---

### D. Fitur Naik Kelas (Promosi Kelas)

#### 4.D.1 Kriteria Kenaikan Kelas
- Sistem mendukung konfigurasi level kelas (contoh: 7-9 untuk SMP, 10-12 untuk SMA/SMK).
- Aturan kenaikan: Kelas 10 → 11, 11 → 12, 12 → LULUS.

#### 4.D.2 Proses Naik Kelas Massal
- Admin memilih:
  - Tahun Ajaran baru (contoh: 2024/2025)
  - Kelas asal (contoh: Kelas 10)
  - Kelas tujuan (contoh: Kelas 11)
- Sistem menampilkan daftar siswa dari kelas asal.
- Admin dapat menghapus siswa tertentu dari proses kenaikan (misal: siswa yang tidak naik kelas).
- Setelah konfirmasi, sistem memperbarui atribut `kelas` untuk semua siswa yang dipilih.

#### 4.D.3 Kenaikan Kelas Individual
- Admin atau wali kelas dapat menaikkan kelas satu siswa secara manual melalui halaman detail siswa.
- Proses ini tercatat di riwayat kenaikan kelas.

#### 4.D.4 Riwayat Kenaikan Kelas
- Sistem mencatat riwayat kenaikan kelas (dari kelas apa ke kelas apa, tanggal, dan siapa yang melakukan).
- Riwayat dapat dilihat di halaman detail siswa.

#### 4.D.5 Aturan Khusus
- Jika siswa berada di kelas tertinggi (contoh: Kelas 12) dan dilakukan kenaikan kelas, sistem otomatis memindahkan siswa ke data **Alumni**.

---

### E. Manajemen Alumni

#### 4.E.1 Perpindahan ke Alumni
- Siswa yang lulus dari kelas tertinggi otomatis pindah ke data alumni saat proses kenaikan kelas.
- Admin juga dapat memindahkan siswa secara manual ke alumni melalui halaman detail siswa.

#### 4.E.2 Lihat Data Alumni
- Sistem menyediakan tab atau filter khusus untuk melihat data alumni.
- Data alumni ditampilkan dengan atribut tambahan: Tahun Lulus, Tahun Masuk.

#### 4.E.3 CRUD Data Alumni
- **Read:** Lihat daftar dan detail alumni.
- **Update:** Edit data alumni (koreksi data, update kontak).
- **Delete:** Hapus data alumni dengan konfirmasi.
- **Create:** Tidak berlaku (alumni berasal dari proses kelulusan).

#### 4.E.4 Pencarian Alumni
- Pencarian berdasarkan: Nama, NISN, Tahun Lulus, atau Jurusan.

#### 4.E.5 Aturan Data Alumni
- Data alumni tidak dapat diubah statusnya kembali menjadi siswa aktif tanpa persetujuan admin.
- Opsi "Aktifkan Kembali" tersedia untuk kasus khusus (misal: siswa yang mengulang).
- Foto siswa tetap tersimpan dan dapat diakses.

---

## 5. Kebutuhan Teknis

### A. Tech Stack

| Komponen | Teknologi |
|----------|-----------|
| Frontend | Next.js (App Router), React.js, Tailwind CSS |
| Backend | Next.js API Routes / Route Handlers |
| Database | PostgreSQL 14+ |
| ORM | Prisma |
| Parsing CSV | `papaparse` (frontend), `csv-parse` (backend) |
| Upload File | `Multer` / Formidable / Next.js Upload |
| State Management | TanStack Query |
| Image Processing | `sharp` (untuk kompresi/resize) |
| Form Validation | React Hook Form + Zod |
| Notifikasi | React Hot Toast / Sonner |

### B. Skema Database (Prisma Model)

```prisma
model Siswa {
  id             String   @id @default(cuid())
  nama           String
  nisn           String   @unique
  jenisKelamin   String   // L/P
  kelas          String   // Kelas saat ini
  jurusan        String?
  alamat         String?
  tanggalLahir   DateTime?
  fotoUrl        String?  // Path ke file foto
  status         StatusSiswa @default(AKTIF)
  tahunMasuk     Int
  tahunLulus     Int?     // Untuk alumni
  isDeleted      Boolean  @default(false) // Soft delete
  deletedAt      DateTime? // Waktu penghapusan
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  
  riwayatKelas   RiwayatKelas[]
}

model RiwayatKelas {
  id           String   @id @default(cuid())
  siswaId      String
  siswa        Siswa    @relation(fields: [siswaId], references: [id])
  dariKelas    String
  keKelas      String
  tahunAjaran  String   // Contoh: "2023/2024"
  tanggal      DateTime @default(now())
  dilakukanOleh String? // Nama admin/staff
}

enum StatusSiswa {
  AKTIF
  ALUMNI
  PINDAH
  DO // Drop Out
}
```

### C. API Endpoints (REST)

| Method | Endpoint | Deskripsi | Hak Akses |
|--------|----------|-----------|-----------|
| GET | `/api/siswa` | List siswa dengan filter/pagination | Read |
| GET | `/api/siswa/:id` | Detail siswa + riwayat | Read |
| POST | `/api/siswa` | Create siswa baru | Create |
| PUT | `/api/siswa/:id` | Update data siswa | Update |
| DELETE | `/api/siswa/:id` | Delete siswa (soft/hard) | Delete |
| POST | `/api/siswa/import` | Impor CSV massal | Create |
| POST | `/api/siswa/naik-kelas` | Proses kenaikan kelas massal | Update |
| POST | `/api/siswa/:id/foto` | Upload/update foto | Update |
| DELETE | `/api/siswa/:id/foto` | Hapus foto | Delete |
| GET | `/api/alumni` | List data alumni | Read |

### D. Performa & Keamanan

- **Indexing:** Kolom `nama`, `nisn`, `status`, `kelas`, dan `isDeleted` harus di-index di PostgreSQL.
- **Validasi File CSV:** Batas ukuran file CSV maksimal 5 MB.
- **Ukuran Foto:** Hard-limit di backend. Jika file > 200KB, API mengembalikan HTTP 413 atau error validasi 400.
- **Kompresi Gambar:** Gunakan library `sharp` untuk kompresi/resize otomatis saat upload.
- **Transaksi:** Operasi kenaikan kelas massal harus dibungkus dalam transaksi database.
- **Soft Delete:** Data yang dihapus tidak hilang permanen, hanya ditandai `isDeleted = true`.
- **Rate Limiting:** Batasi request API untuk mencegah abuse (misal: 100 request/menit per IP).

---

## 6. Alur Kerja (User Flow)

### 6.1 Flow CRUD Siswa

#### Create (Tambah Siswa)
1. User membuka menu **"Data Siswa"** → klik **"Tambah Siswa"**.
2. Sistem menampilkan formulir kosong.
3. User mengisi data dan upload foto (opsional).
4. User klik **"Simpan"**.
5. Sistem memvalidasi data (termasuk NISN unik).
6. Jika valid → data tersimpan → notifikasi sukses → redirect ke detail siswa.
7. Jika tidak valid → tampilkan pesan error.

#### Read (Lihat Siswa)
1. User membuka menu **"Data Siswa"**.
2. Sistem menampilkan tabel data siswa (default: siswa aktif).
3. User dapat mencari, filter, dan sorting data.
4. User mengklik nama siswa → halaman detail terbuka.

#### Update (Edit Siswa)
1. User membuka halaman detail siswa.
2. User mengklik tombol **"Edit"**.
3. Sistem menampilkan formulir terisi data existing.
4. User mengubah data dan klik **"Simpan"**.
5. Sistem memvalidasi dan menyimpan perubahan.
6. Notifikasi sukses ditampilkan.

#### Delete (Hapus Siswa)
1. User membuka halaman detail siswa atau tabel data.
2. User mengklik tombol **"Hapus"**.
3. Sistem menampilkan dialog konfirmasi.
4. User mengonfirmasi penghapusan.
5. Sistem melakukan soft delete.
6. Notifikasi sukses ditampilkan dan data hilang dari daftar.

---

### 6.2 Flow Impor CSV
1. User membuka menu **"Impor Data"**.
2. User mengunduh template CSV (jika belum punya).
3. User mengisi data ke template.
4. User mengklik **"Upload CSV"** dan memilih file.
5. Sistem memproses file.
6. Sistem menampilkan hasil: *Preview Data → Konfirmasi → Sukses/Daftar Error*.

### 6.3 Flow Upload Foto
1. User membuka detail siswa atau form tambah/edit siswa.
2. User mengklik area upload foto.
3. Sistem membuka dialog file.
4. User memilih file.
5. Sistem memeriksa ukuran file (>200KB = Error).
6. Jika valid, sistem menampilkan thumbnail dan menyimpan saat form disubmit.

### 6.4 Flow Naik Kelas Massal
1. User membuka menu **"Kenaikan Kelas"**.
2. User memilih: Tahun Ajaran baru, Kelas asal, Kelas tujuan.
3. Sistem menampilkan daftar siswa dari kelas asal.
4. User menandai/menghapus siswa yang tidak naik kelas.
5. User mengklik **"Proses Kenaikan Kelas"**.
6. Sistem menampilkan konfirmasi (ringkasan jumlah siswa).
7. User mengonfirmasi.
8. Sistem memperbarui data dan menampilkan hasil.

### 6.5 Flow Kelulusan (Siswa Menjadi Alumni)
1. User memilih proses **"Kenaikan Kelas"** untuk kelas tertinggi.
2. Sistem mendeteksi bahwa kelas tujuan adalah "LULUS".
3. Sistem menampilkan peringatan: "Siswa dari kelas tertinggi akan dipindahkan ke data alumni."
4. User mengonfirmasi.
5. Sistem memperbarui status siswa menjadi **ALUMNI** dan mengisi `tahunLulus`.
6. Data siswa dipindahkan ke tab **Alumni**.

---

## 7. Desain UI/UX (Garis Besar)

### 7.1 Halaman Data Siswa
```
+--------------------------------------------------+
| [Logo] SIDASI  [Dashboard] [Data Siswa] [Alumni] |
|--------------------------------------------------|
| [🔍 Cari Siswa...]  [Filter: Kelas ▼] [Status ▼] |
|--------------------------------------------------|
| [+ Tambah Siswa]  [📥 Impor CSV]                  |
|--------------------------------------------------|
| Foto | Nama | NISN | Kelas | Status | Aksi       |
|------|------|------|-------|--------|------------|
| [👤] | Budi | 0012 | 10    | Aktif  | [👁][✏][🗑] |
| [👤] | Ani  | 0013 | 10    | Aktif  | [👁][✏][🗑] |
|--------------------------------------------------|
| [<] [1] [2] [3] ... [>]  (10 per halaman)        |
+--------------------------------------------------+
```

### 7.2 Halaman Detail Siswa
```
+--------------------------------------------------+
| [← Kembali]                                      |
|--------------------------------------------------|
| [Foto Besar]  Nama: Budi Santoso                 |
|               NISN: 0012345678                   |
|               Kelas: 10 RPL                      |
|               Status: Aktif                      |
|               [✏ Edit]  [🗑 Hapus]                |
|--------------------------------------------------|
| Riwayat Kenaikan Kelas:                          |
| - 2023/2024: Kelas 10 → Kelas 11                 |
+--------------------------------------------------+
```

### 7.3 Halaman Form Tambah/Edit Siswa
```
+--------------------------------------------------+
| [← Kembali]                                      |
|--------------------------------------------------|
| [Upload Foto - Maks 200KB]                       |
|--------------------------------------------------|
| Nama Lengkap: [________________]                 |
| NISN:         [________________]                 |
| Jenis Kelamin: (●) Laki-laki ( ) Perempuan       |
| Kelas:        [Dropdown ▼]                       |
| Jurusan:      [Dropdown ▼]                       |
| Alamat:       [________________]                 |
| Tanggal Lahir: [DD/MM/YYYY]                      |
| Tahun Masuk:  [____]                             |
|--------------------------------------------------|
| [💾 Simpan]  [❌ Batal]                           |
+--------------------------------------------------+
```

---

## 8. Kriteria Penerimaan (Acceptance Criteria)

### CRUD Siswa:
1. **Create:** Admin dapat menambahkan siswa baru dengan validasi NISN unik.
2. **Read:** Data siswa ditampilkan dengan pagination, sorting, dan filter yang berfungsi.
3. **Update:** Admin dapat mengubah data siswa dan perubahan tersimpan dengan benar.
4. **Delete:** Admin dapat menghapus siswa dengan konfirmasi dan data terhapus dari daftar (soft delete).
5. **Validasi:** Sistem menolak NISN duplikat dengan pesan yang jelas.

### Impor CSV:
6. **Impor CSV:** 1000 baris data diimpor dalam < 10 detik.
7. **NISN Duplikat:** Tidak menimpa data yang sudah ada saat impor (mode tambah).

### Upload Foto:
8. **Upload Foto:** File > 200KB ditolak dengan pesan jelas.
9. **Format:** Hanya JPEG, PNG, WebP yang diterima.

### Naik Kelas & Alumni:
10. **Naik Kelas Massal:** 500 siswa diproses dalam < 5 detik.
11. **Alumni:** Siswa lulus otomatis pindah ke data alumni dengan `tahunLulus` terisi.
12. **Riwayat:** Setiap perpindahan kelas tercatat di riwayat.
13. **Pemisahan Data:** Siswa berstatus alumni tidak muncul di daftar siswa aktif.

### Umum:
14. **Pencarian:** Hasil pencarian nama muncul dalam < 2 detik.
15. **Kompatibilitas Browser:** Berfungsi baik di Chrome, Firefox, Edge.
16. **Responsive:** Tampilan tetap baik di layar desktop dan tablet.

---

## 9. Keterbatasan & Asumsi

- **Asumsi:** Pengguna aplikasi memiliki akses ke komputer (bukan mobile-first design).
- **Keterbatasan Foto:** Ukuran maksimal 200KB dapat mengurangi kualitas gambar; kompresi cerdas direkomendasikan.
- **Autentikasi:** Belum termasuk fitur login (perlu ditambahkan jika di-deploy ke publik).
- **Kenaikan Kelas:** Mengasumsikan semua siswa naik kelas otomatis kecuali ditandai sebaliknya (tidak ada integrasi nilai akademik).
- **Soft Delete:** Data yang dihapus masih tersimpan di database (tidak hilang permanen).

---

## 10. Roadmap Pengembangan Masa Depan

- **Autentikasi Pengguna:** Login multi-peran (Admin, Guru, Wali Kelas).
- **Export Data:** Fitur export ke Excel/PDF.
- **Log Aktivitas:** Mencatat siapa yang mengimpor atau mengubah data.
- **API Publik:** REST API untuk integrasi dengan sistem lain.
- **Integrasi Nilai:** Menghubungkan kenaikan kelas dengan nilai akademik.
- **Notifikasi:** Kirim notifikasi email/WhatsApp saat siswa naik kelas atau lulus.
- **Bulk Delete:** Hapus massal berdasarkan filter tertentu.
- **Restore Data:** Fitur untuk mengembalikan data yang telah dihapus (soft delete).

---

## Lampiran

### Lampiran A: Contoh Format CSV
```csv
nama,nisn,jenis_kelamin,kelas,jurusan,alamat,tanggal_lahir,tahun_masuk
Budi Santoso,0012345678,L,10,RPL,Jl. Merdeka 1,2008-01-15,2023
Ani Rahayu,0012345679,P,10,TKJ,Jl. Melati 2,2008-03-22,2023
```

### Lampiran B: Alur Proses Kenaikan Kelas
```
Siswa Aktif Kelas 10 → Kenaikan Kelas → Siswa Aktif Kelas 11
Siswa Aktif Kelas 11 → Kenaikan Kelas → Siswa Aktif Kelas 12
Siswa Aktif Kelas 12 → Kenaikan Kelas → Alumni (status: ALUMNI, tahunLulus: 2025)
```

### Lampiran C: Matriks Hak Akses CRUD

| Fitur | Admin | Guru/Staf | Wali Kelas | Kepala Sekolah |
|-------|-------|-----------|------------|----------------|
| Create Siswa | ✅ | ❌ | ❌ | ❌ |
| Read Siswa | ✅ | ✅ | ✅ | ✅ |
| Update Siswa | ✅ | ❌ | ✅ (kelas sendiri) | ❌ |
| Delete Siswa | ✅ | ❌ | ❌ | ❌ |
| Impor CSV | ✅ | ❌ | ❌ | ❌ |
| Upload Foto | ✅ | ❌ | ✅ (kelas sendiri) | ❌ |
| Naik Kelas | ✅ | ❌ | ✅ (usulan) | ✅ (persetujuan) |
| Kelola Alumni | ✅ | ❌ | ❌ | ❌ |

---

**Dokumen ini telah disetujui dan menjadi acuan resmi untuk pengembangan Sistem Informasi Data Siswa (SIDASI) versi 3.0 dengan dukungan CRUD lengkap.**