import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const aktif = await prisma.siswa.count({
    where: { isDeleted: false, status: "AKTIF" },
  });
  const alumni = await prisma.siswa.count({
    where: { isDeleted: false, status: "ALUMNI" },
  });
  const pindahDo = await prisma.siswa.count({
    where: {
      isDeleted: false,
      OR: [{ status: "PINDAH" }, { status: "DO" }],
    },
  });
  const siswaBaruTahunIni = await prisma.siswa.count({
    where: {
      isDeleted: false,
      status: "AKTIF",
      tahunMasuk: new Date().getFullYear(),
    },
  });

  const [sebaranKelasRaw, sebaranJurusanRaw, riwayatTerbaru] =
    await Promise.all([
      prisma.siswa.groupBy({
        by: ["kelas"],
        where: { isDeleted: false, status: "AKTIF" },
        _count: { _all: true },
      }),
      prisma.siswa.groupBy({
        by: ["jurusan"],
        where: { isDeleted: false, status: "AKTIF", jurusan: { not: null } },
        _count: { _all: true },
      }),
      prisma.riwayatKelas.findMany({
        orderBy: { tanggal: "desc" },
        take: 6,
        include: { siswa: { select: { nama: true } } },
      }),
    ]);

  const sebaranKelas = sebaranKelasRaw
    .map((k) => ({ kelas: k.kelas, jumlah: k._count._all }))
    .sort((a, b) => {
      const order = ["7", "8", "9", "10", "11", "12"];
      return order.indexOf(a.kelas) - order.indexOf(b.kelas);
    });

  const sebaranJurusan = sebaranJurusanRaw
    .map((j) => ({ jurusan: j.jurusan!, jumlah: j._count._all }))
    .sort((a, b) => b.jumlah - a.jumlah);

  const riwayat = riwayatTerbaru.map((r) => ({
    ...r,
    siswaNama: r.siswa.nama,
  }));

  return NextResponse.json({
    totalAktif: aktif,
    totalAlumni: alumni,
    totalKelas: sebaranKelas.length,
    totalJurusan: sebaranJurusan.length,
    siswaBaruTahunIni,
    pindahDo,
    sebaranKelas,
    sebaranJurusan,
    riwayatTerbaru: riwayat,
  });
}
