import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const row = (
  id: string,
  nama: string,
  nisn: string,
  jenisKelamin: "L" | "P",
  kelas: string,
  jurusan: string | null,
  alamat: string | null,
  tanggalLahir: string,
  tahunMasuk: number,
  status: "AKTIF" | "ALUMNI" | "PINDAH" | "DO" = "AKTIF",
  tahunLulus: number | null = null
) => ({
  id,
  nama,
  nisn,
  jenisKelamin,
  kelas,
  jurusan,
  alamat,
  tanggalLahir: new Date(tanggalLahir),
  fotoUrl: null as string | null,
  status,
  tahunMasuk,
  tahunLulus,
  createdAt: new Date("2023-07-01"),
});

const siswaData = [
  row("s01", "Budi Santoso", "0012345678", "L", "10", "RPL", "Jl. Merdeka No. 1, Bandung", "2008-01-15", 2023),
  row("s02", "Ani Rahayu", "0012345679", "P", "10", "TKJ", "Jl. Melati No. 2, Bandung", "2008-03-22", 2023),
  row("s03", "Citra Lestari", "0012345680", "P", "11", "RPL", "Jl. Kenanga No. 3, Cimahi", "2007-05-10", 2022),
  row("s04", "Dedi Kurniawan", "0012345681", "L", "11", "MM", "Jl. Mawar No. 4, Bandung", "2007-08-19", 2022),
  row("s05", "Eka Prasetya", "0012345682", "L", "12", "RPL", "Jl. Anggrek No. 5, Bandung", "2006-02-28", 2021),
  row("s06", "Fitri Handayani", "0012345683", "P", "12", "AKL", "Jl. Dahlia No. 6, Cimahi", "2006-11-07", 2021),
  row("s07", "Galih Saputra", "0012345684", "L", "9", "IPA", "Jl. Flamboyan No. 7, Bandung", "2009-04-12", 2024),
  row("s08", "Hana Marlina", "0012345685", "P", "9", "IPS", "Jl. Cemara No. 8, Bandung", "2009-09-30", 2024),
  row("s09", "Indra Wijaya", "0012345686", "L", "8", "IPA", "Jl. Pinus No. 9, Cimahi", "2010-06-25", 2024),
  row("s10", "Joko Susilo", "0012345687", "L", "8", "IPA", "Jl. Bambu No. 10, Bandung", "2010-12-01", 2024),
  row("s11", "Kartika Sari", "0012345688", "P", "7", "IPA", "Jl. Akasia No. 11, Bandung", "2011-02-14", 2025),
  row("s12", "Lina Marlina", "0012345689", "P", "7", "IPA", "Jl. Teratai No. 12, Cimahi", "2011-07-21", 2025),
  row("s13", "Maman Abdurrahman", "0012345690", "L", "10", "TBSM", "Jl. Palem No. 13, Bandung", "2008-10-03", 2023),
  row("s14", "Nina Zuliana", "0012345691", "P", "11", "BDP", "Jl. Kamboja No. 14, Bandung", "2007-01-27", 2022),
  row("s15", "Oki Firmansyah", "0012345692", "L", "12", "TKJ", "Jl. Seruni No. 15, Cimahi", "2006-04-09", 2021),
  row("s16", "Putri Amelia", "0012345693", "P", "10", "DKV", "Jl. Lavender No. 16, Bandung", "2008-12-18", 2023),
  row("s17", "Rizky Ramadhan", "0012345694", "L", "11", "TKJ", "Jl. Melati No. 17, Bandung", "2007-06-11", 2022),
  row("s18", "Sari Dewi", "0012345695", "P", "9", "IPA", "Jl. Anggrek No. 18, Cimahi", "2009-08-08", 2024),
  row("s19", "Taufik Hidayat", "0012345696", "L", "8", "IPA", "Jl. Mawar No. 19, Bandung", "2010-03-16", 2024),
  row("s20", "Umar Fauzi", "0012345697", "L", "7", "IPA", "Jl. Kenanga No. 20, Bandung", "2011-11-05", 2025),
  row("s21", "Vina Agustina", "0012345698", "P", "12", "MM", "Jl. Cemara No. 21, Cimahi", "2006-09-13", 2021),
  row("s22", "Wawan Setiawan", "0012345699", "L", "11", "DKV", "Jl. Pinus No. 22, Bandung", "2007-03-02", 2022),
  row("s23", "Yulia Puspita", "0012345700", "P", "10", "RPL", "Jl. Bambu No. 23, Cimahi", "2008-05-26", 2023),
  row("s24", "Agus Salim", "0012345701", "L", "9", "IPS", "Jl. Akasia No. 24, Bandung", "2009-10-19", 2024),
  row("s25", "Rina Wahyuni", "0012345702", "P", "11", "AKL", "Jl. Teratai No. 25, Bandung", "2007-11-23", 2022),
  row("s26", "Hendra Gunawan", "0012345703", "L", "10", "TKR", "Jl. Palem No. 26, Cimahi", "2008-07-31", 2023),
  row("s27", "Dewi Lestari", "0012345704", "P", "12", "RPL", "Jl. Kamboja No. 27, Bandung", "2006-01-08", 2021),
  row("s28", "Bambang Pamungkas", "0012345705", "L", "8", "IPA", "Jl. Seruni No. 28, Bandung", "2010-08-04", 2024),
  row("s29", "Siti Nurhaliza", "0012345706", "P", "10", "BDP", "Jl. Lavender No. 29, Cimahi", "2008-04-15", 2023),
  row("s30", "Adi Nugroho", "0012345707", "L", "7", "IPA", "Jl. Melati No. 30, Bandung", "2011-01-29", 2025),
  row("s31", "Maya Anggraini", "0012345708", "P", "11", "MM", "Jl. Anggrek No. 31, Bandung", "2007-02-20", 2022),
  row("s32", "Yoga Pratama", "0012345709", "L", "9", "IPA", "Jl. Mawar No. 32, Cimahi", "2009-12-07", 2024),
  row("s33", "Intan Permata", "0012345710", "P", "8", "IPA", "Jl. Kenanga No. 33, Bandung", "2010-05-17", 2024),
  row("s34", "Fajar Siddiq", "0012345711", "L", "10", "TKJ", "Jl. Cemara No. 34, Bandung", "2008-09-09", 2023),
  row("s35", "Nabila Zahra", "0012345712", "P", "7", "IPA", "Jl. Pinus No. 35, Cimahi", "2011-04-03", 2025),
  row("s36", "Rendi Maulana", "0012345713", "L", "12", "TBSM", "Jl. Bambu No. 36, Bandung", "2006-06-22", 2021),
  row("s37", "Tiara Maharani", "0012345714", "P", "11", "DKV", "Jl. Akasia No. 37, Bandung", "2007-09-14", 2022),
  row("s38", "Arif Budiman", "0012345715", "L", "9", "IPA", "Jl. Teratai No. 38, Cimahi", "2009-03-11", 2024),
  row("s39", "Dina Novita", "0012345716", "P", "8", "IPA", "Jl. Palem No. 39, Bandung", "2010-10-26", 2024),
  row("s40", "Bayu Segara", "0012345717", "L", "7", "IPA", "Jl. Kamboja No. 40, Bandung", "2011-08-08", 2025),
  row("s41", "Ahmad Fauzi", "0012345718", "L", "12", "RPL", "Jl. Seruni No. 41, Bandung", "2005-03-18", 2020, "ALUMNI", 2023),
  row("s42", "Sri Wahyuni", "0012345719", "P", "12", "AKL", "Jl. Lavender No. 42, Cimahi", "2005-07-05", 2020, "ALUMNI", 2023),
  row("s43", "Deni Kurnia", "0012345720", "L", "12", "TKJ", "Jl. Melati No. 43, Bandung", "2005-11-12", 2020, "ALUMNI", 2023),
  row("s44", "Ratna Sari", "0012345721", "P", "12", "MM", "Jl. Anggrek No. 44, Bandung", "2005-01-25", 2020, "ALUMNI", 2024),
  row("s45", "Eko Yulianto", "0012345722", "L", "12", "RPL", "Jl. Mawar No. 45, Cimahi", "2004-08-30", 2019, "ALUMNI", 2023),
  row("s46", "Lilis Suryani", "0012345723", "P", "12", "BDP", "Jl. Kenanga No. 46, Bandung", "2004-12-14", 2019, "ALUMNI", 2022),
  row("s47", "Andi Firmanto", "0012345724", "L", "12", "TBSM", "Jl. Cemara No. 47, Bandung", "2004-05-02", 2019, "ALUMNI", 2023),
  row("s48", "Dewi Anggraini", "0012345725", "P", "12", "AKL", "Jl. Pinus No. 48, Cimahi", "2003-09-17", 2018, "ALUMNI", 2022),
  row("s49", "Rudi Hartono", "0012345726", "L", "12", "TKJ", "Jl. Bambu No. 49, Bandung", "2003-02-21", 2018, "ALUMNI", 2022),
  row("s50", "Sinta Dewi", "0012345727", "P", "12", "MM", "Jl. Akasia No. 50, Bandung", "2005-10-09", 2020, "PINDAH"),
  row("s51", "Joko Santoso", "0012345728", "L", "11", "TKR", "Jl. Teratai No. 51, Bandung", "2007-04-28", 2022, "DO"),
];

const riwayatData = [
  { siswaId: "s01", dariKelas: "9", keKelas: "10", tahunAjaran: "2023/2024", tanggal: new Date("2023-07-15T08:00:00Z") },
  { siswaId: "s03", dariKelas: "10", keKelas: "11", tahunAjaran: "2023/2024", tanggal: new Date("2023-07-15T08:05:00Z") },
  { siswaId: "s04", dariKelas: "10", keKelas: "11", tahunAjaran: "2023/2024", tanggal: new Date("2023-07-15T08:06:00Z") },
  { siswaId: "s05", dariKelas: "11", keKelas: "12", tahunAjaran: "2023/2024", tanggal: new Date("2023-07-15T08:10:00Z") },
  { siswaId: "s06", dariKelas: "11", keKelas: "12", tahunAjaran: "2023/2024", tanggal: new Date("2023-07-15T08:11:00Z") },
  { siswaId: "s17", dariKelas: "10", keKelas: "11", tahunAjaran: "2023/2024", tanggal: new Date("2023-07-15T08:20:00Z") },
  { siswaId: "s41", dariKelas: "11", keKelas: "12", tahunAjaran: "2022/2023", tanggal: new Date("2022-07-16T08:00:00Z") },
  { siswaId: "s42", dariKelas: "11", keKelas: "12", tahunAjaran: "2022/2023", tanggal: new Date("2022-07-16T08:02:00Z") },
  { siswaId: "s41", dariKelas: "12", keKelas: "LULUS", tahunAjaran: "2023/2024", tanggal: new Date("2023-07-17T09:00:00Z"), dilakukanOleh: "Admin Sekolah (Kenaikan Kelas)" },
  { siswaId: "s42", dariKelas: "12", keKelas: "LULUS", tahunAjaran: "2023/2024", tanggal: new Date("2023-07-17T09:01:00Z"), dilakukanOleh: "Admin Sekolah (Kenaikan Kelas)" },
  { siswaId: "s43", dariKelas: "12", keKelas: "LULUS", tahunAjaran: "2023/2024", tanggal: new Date("2023-07-17T09:02:00Z"), dilakukanOleh: "Admin Sekolah (Kenaikan Kelas)" },
  { siswaId: "s44", dariKelas: "12", keKelas: "LULUS", tahunAjaran: "2024/2025", tanggal: new Date("2024-07-18T09:00:00Z"), dilakukanOleh: "Admin Sekolah (Kenaikan Kelas)" },
  { siswaId: "s45", dariKelas: "12", keKelas: "LULUS", tahunAjaran: "2023/2024", tanggal: new Date("2023-07-17T09:03:00Z"), dilakukanOleh: "Admin Sekolah (Kenaikan Kelas)" },
  { siswaId: "s46", dariKelas: "12", keKelas: "LULUS", tahunAjaran: "2022/2023", tanggal: new Date("2022-07-18T09:00:00Z"), dilakukanOleh: "Admin Sekolah (Kenaikan Kelas)" },
  { siswaId: "s47", dariKelas: "12", keKelas: "LULUS", tahunAjaran: "2023/2024", tanggal: new Date("2023-07-17T09:04:00Z"), dilakukanOleh: "Admin Sekolah (Kenaikan Kelas)" },
  { siswaId: "s48", dariKelas: "12", keKelas: "LULUS", tahunAjaran: "2022/2023", tanggal: new Date("2022-07-18T09:01:00Z"), dilakukanOleh: "Admin Sekolah (Kenaikan Kelas)" },
  { siswaId: "s49", dariKelas: "12", keKelas: "LULUS", tahunAjaran: "2022/2023", tanggal: new Date("2022-07-18T09:02:00Z"), dilakukanOleh: "Admin Sekolah (Kenaikan Kelas)" },
];

async function main() {
  console.log("Menghapus data lama...");
  await prisma.riwayatKelas.deleteMany();
  await prisma.siswa.deleteMany();
  await prisma.user.deleteMany();

  console.log("Menyisipkan data siswa...");
  await prisma.siswa.createMany({ data: siswaData });
  console.log(`Siswa: ${siswaData.length} baris`);

  await prisma.riwayatKelas.createMany({ data: riwayatData });
  console.log(`Riwayat: ${riwayatData.length} baris`);

  // User admin default — password di-hash dengan scrypt (sama dengan lib/auth)
  const crypto = await import("node:crypto");
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .scryptSync("admin123", salt, 64)
    .toString("hex");
  await prisma.user.create({
    data: {
      username: "admin",
      passwordHash: `${salt}:${hash}`,
      nama: "Admin Sekolah",
      role: "ADMIN",
    },
  });
  console.log("User admin dibuat (username: admin, password: admin123)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
