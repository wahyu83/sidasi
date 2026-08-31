import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { StatusSiswa } from "@/generated/prisma/enums";

const PAGE_SIZES = [10, 25, 50, 100];

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;

  const search = sp.get("q")?.trim() ?? "";
  const kelas = sp.get("kelas")?.trim() || undefined;
  const jurusan = sp.get("jurusan")?.trim() || undefined;
  const status = sp.get("status")?.trim() || "AKTIF";
  const tahunMasuk = sp.get("tahunMasuk")?.trim() || undefined;
  const sortBy = sp.get("sortBy")?.trim() || "nama";
  const sortDir = sp.get("sortDir") === "desc" ? "desc" : "asc";
  const page = Math.max(1, Number(sp.get("page") ?? 1) || 1);
  const pageSize = PAGE_SIZES.includes(Number(sp.get("pageSize")))
    ? Number(sp.get("pageSize"))
    : 10;

  const where: Record<string, unknown> = {
    isDeleted: false,
  };

  if (status !== "SEMUA") where.status = status as StatusSiswa;
  if (kelas) where.kelas = kelas;
  if (jurusan) where.jurusan = jurusan;
  if (tahunMasuk) where.tahunMasuk = Number(tahunMasuk);

  if (search) {
    where.OR = [
      { nama: { contains: search, mode: "insensitive" } },
      { nisn: { contains: search } },
    ];
  }

  const orderBy: Record<string, string>[] = [
    { [sortBy]: sortDir },
    { id: "asc" },
  ];

  const [total, data] = await Promise.all([
    prisma.siswa.count({ where }),
    prisma.siswa.findMany({
      where,
      orderBy,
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

const createSchema = z.object({
  nama: z.string().min(3).max(100),
  nisn: z.string().regex(/^\d{10}$/),
  jenisKelamin: z.enum(["L", "P"]),
  kelas: z.string().min(1),
  jurusan: z.string().nullable().optional(),
  alamat: z.string().max(500).nullable().optional(),
  tanggalLahir: z.string().nullable().optional(),
  tahunMasuk: z.coerce.number().int().min(1980).max(2100),
  fotoUrl: z.string().nullable().optional(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const exists = await prisma.siswa.findUnique({
    where: { nisn: data.nisn },
    select: { id: true },
  });
  if (exists && !(await prisma.siswa.findFirst({ where: { nisn: data.nisn, isDeleted: true } }))) {
    return NextResponse.json({ error: "NISN sudah terdaftar" }, { status: 409 });
  }
  // jika NISN pernah di-soft-delete, aktifkan kembali alih-alih duplikat
  const softDeleted = await prisma.siswa.findFirst({
    where: { nisn: data.nisn, isDeleted: true },
  });
  if (softDeleted) {
    const restored = await prisma.siswa.update({
      where: { id: softDeleted.id },
      data: {
        ...data,
        tanggalLahir: data.tanggalLahir ? new Date(data.tanggalLahir) : null,
        isDeleted: false,
        deletedAt: null,
        status: "AKTIF",
        tahunLulus: null,
      },
    });
    return NextResponse.json(restored, { status: 201 });
  }

  const siswa = await prisma.siswa.create({
    data: {
      ...data,
      tanggalLahir: data.tanggalLahir ? new Date(data.tanggalLahir) : null,
      status: "AKTIF",
    },
  });

  return NextResponse.json(siswa, { status: 201 });
}
