import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Pencarian publik — hanya menampilkan data yang aman untuk umum:
 * foto, nama, dan kelas. NISN, alamat, tanggal lahir, dll TIDAK dikembalikan.
 *
 * Proteksi:
 * - minimal 3 karakter query (cegah dump seluruh data)
 * - maksimal 50 hasil
 */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (q.length < 3) {
    return NextResponse.json({ data: [], total: 0 });
  }
  if (q.length > 100) {
    return NextResponse.json(
      { error: "Pencarian terlalu panjang" },
      { status: 400 }
    );
  }

  const siswa = await prisma.siswa.findMany({
    where: {
      isDeleted: false,
      status: "AKTIF",
      nama: { contains: q, mode: "insensitive" },
    },
    orderBy: { nama: "asc" },
    take: 50,
    select: {
      id: true,
      nama: true,
      kelas: true,
      fotoUrl: true,
    },
  });

  return NextResponse.json({ data: siswa, total: siswa.length });
}
