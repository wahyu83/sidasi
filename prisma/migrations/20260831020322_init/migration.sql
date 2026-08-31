-- CreateEnum
CREATE TYPE "StatusSiswa" AS ENUM ('AKTIF', 'ALUMNI', 'PINDAH', 'DO');

-- CreateTable
CREATE TABLE "Siswa" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "nisn" TEXT NOT NULL,
    "jenisKelamin" TEXT NOT NULL,
    "kelas" TEXT NOT NULL,
    "jurusan" TEXT,
    "alamat" TEXT,
    "tanggalLahir" TIMESTAMP(3),
    "fotoUrl" TEXT,
    "status" "StatusSiswa" NOT NULL DEFAULT 'AKTIF',
    "tahunMasuk" INTEGER NOT NULL,
    "tahunLulus" INTEGER,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Siswa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RiwayatKelas" (
    "id" TEXT NOT NULL,
    "siswaId" TEXT NOT NULL,
    "dariKelas" TEXT NOT NULL,
    "keKelas" TEXT NOT NULL,
    "tahunAjaran" TEXT NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dilakukanOleh" TEXT,

    CONSTRAINT "RiwayatKelas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Siswa_nisn_key" ON "Siswa"("nisn");

-- CreateIndex
CREATE INDEX "Siswa_nama_idx" ON "Siswa"("nama");

-- CreateIndex
CREATE INDEX "Siswa_status_isDeleted_idx" ON "Siswa"("status", "isDeleted");

-- CreateIndex
CREATE INDEX "Siswa_kelas_status_idx" ON "Siswa"("kelas", "status");

-- CreateIndex
CREATE INDEX "Siswa_jurusan_idx" ON "Siswa"("jurusan");

-- CreateIndex
CREATE INDEX "RiwayatKelas_siswaId_idx" ON "RiwayatKelas"("siswaId");

-- AddForeignKey
ALTER TABLE "RiwayatKelas" ADD CONSTRAINT "RiwayatKelas_siswaId_fkey" FOREIGN KEY ("siswaId") REFERENCES "Siswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
