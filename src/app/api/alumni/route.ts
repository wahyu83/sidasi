import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const search = sp.get("q")?.trim() ?? "";
  const jurusan = sp.get("jurusan")?.trim() || undefined;
  const tahunLulus = sp.get("tahunLulus")?.trim() || undefined;
  const page = Math.max(1, Number(sp.get("page") ?? 1) || 1);
  const pageSize = 10;

  const where: Record<string, unknown> = {
    isDeleted: false,
    status: "ALUMNI",
  };
  if (jurusan) where.jurusan = jurusan;
  if (tahunLulus) where.tahunLulus = Number(tahunLulus);
  if (search) {
    where.OR = [
      { nama: { contains: search, mode: "insensitive" } },
      { nisn: { contains: search } },
    ];
  }

  const [total, data] = await Promise.all([
    prisma.siswa.count({ where }),
    prisma.siswa.findMany({
      where,
      orderBy: [{ tahunLulus: "desc" }, { nama: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return NextResponse.json({
    data,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
