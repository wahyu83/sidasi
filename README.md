# SIDASI — Sistem Informasi Data Siswa

Aplikasi web internal untuk staf administrasi sekolah dalam mengelola data
siswa: CRUD lengkap, impor CSV massal, manajemen foto profil, kenaikan kelas,
dan data alumni.

Dibangun dengan **Next.js 15 (App Router)**, **PostgreSQL**, dan **Prisma ORM**.

## Fitur

- **CRUD Data Siswa** — tambah, lihat (dengan pagination/sorting/filter),
  edit, dan hapus (soft delete) dengan validasi NISN unik
- **Impor CSV** — upload massal dengan mode Tambah / Update / Campuran,
  preview data, dan ringkasan hasil per baris
- **Foto Profil** — upload maksimal 200 KB (JPEG/PNG/WebP), disimpan di
  `public/uploads`, format nama `siswa_{NISN}_{timestamp}.{ext}`
- **Kenaikan Kelas** — massal (dengan pengecualian per siswa) dan individual,
  tercatat di riwayat kelas; siswa kelas tertinggi otomatis menjadi **Alumni**
- **Alumni** — daftar dan filter berdasarkan jurusan / tahun lulus
- **Dashboard** — statistik siswa aktif, alumni, sebaran kelas & jurusan,
  dan aktivitas kenaikan kelas terbaru

## Tech Stack

| Komponen      | Teknologi                                         |
| ------------- | ------------------------------------------------- |
| Frontend      | Next.js 15 (App Router), React 19, Tailwind CSS 4 |
| Backend       | Next.js Route Handlers (`/api/*`)                 |
| Database      | PostgreSQL 14+                                    |
| ORM           | Prisma 7 (driver adapter `@prisma/adapter-pg`)    |
| State         | TanStack Query                                    |
| Form/Validasi | React Hook Form + Zod                             |
| CSV           | PapaParse (frontend)                              |
| Notifikasi    | Sonner                                            |

## Struktur API

| Method | Endpoint                    | Deskripsi                           |
| ------ | --------------------------- | ----------------------------------- |
| GET    | `/api/siswa`                | List siswa (filter, sort, paginate) |
| POST   | `/api/siswa`                | Tambah siswa                        |
| GET    | `/api/siswa/:id`            | Detail siswa + riwayat kelas        |
| PUT    | `/api/siswa/:id`            | Update data siswa                   |
| DELETE | `/api/siswa/:id`            | Hapus siswa (soft delete)           |
| POST   | `/api/siswa/import`         | Impor CSV massal                    |
| POST   | `/api/siswa/naik-kelas`     | Kenaikan kelas massal               |
| POST   | `/api/siswa/:id/naik-kelas` | Kenaikan kelas individual           |
| POST   | `/api/siswa/:id/foto`       | Upload / ganti foto                 |
| DELETE | `/api/siswa/:id/foto`       | Hapus foto                          |
| GET    | `/api/alumni`               | List alumni                         |
| GET    | `/api/ringkasan`            | Statistik dashboard                 |

## Menjalankan di Lokal

Prasyarat: Node.js 20+, PostgreSQL 14+ berjalan di `localhost:5432`.

```bash
# 1. Install dependencies
npm install

# 2. Buat database & konfigurasi env
psql -U postgres -c "CREATE ROLE sidasi WITH LOGIN PASSWORD 'sidasi';"
psql -U postgres -c "CREATE DATABASE sidasi OWNER sidasi;"
cp .env.example .env   # sesuaikan DATABASE_URL

# 3. Migrasi + seed data contoh
npx prisma migrate dev
npx prisma db seed

# 4. Jalankan
npm run dev
# buka http://localhost:3000
```

## Skrip

| Perintah                 | Kegunaan                     |
| ------------------------ | ---------------------------- |
| `npm run dev`            | Dev server (Turbopack)       |
| `npm run build`          | Production build             |
| `npm start`              | Jalankan hasil build         |
| `npm run lint`           | ESLint                       |
| `npx prisma migrate dev` | Migrasi skema database       |
| `npx prisma db seed`     | Isi data contoh (51 siswa)   |
