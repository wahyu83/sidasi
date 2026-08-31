import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const siswa = await prisma.siswa.findFirst({
    where: { id, isDeleted: false },
    include: {
      riwayatKelas: { orderBy: { tanggal: "desc" } },
    },
  });

  if (!siswa) {
    return NextResponse.json({ error: "Siswa tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json(siswa);
}

const updateSchema = z.object({
  nama: z.string().min(3).max(100).optional(),
  nisn: z.string().regex(/^\d{10}$/).optional(),
  jenisKelamin: z.enum(["L", "P"]).optional(),
  kelas: z.string().min(1).optional(),
  jurusan: z.string().nullable().optional(),
  alamat: z.string().max(500).nullable().optional(),
  tanggalLahir: z.string().nullable().optional(),
  tahunMasuk: z.coerce.number().int().min(1980).max(2100).optional(),
  tahunLulus: z.number().int().nullable().optional(),
  fotoUrl: z.string().nullable().optional(),
  status: z.enum(["AKTIF", "ALUMNI", "PINDAH", "DO"]).optional(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const existing = await prisma.siswa.findFirst({
    where: { id, isDeleted: false },
  });
  if (!existing) {
    return NextResponse.json({ error: "Siswa tidak ditemukan" }, { status: 404 });
  }

  const data = parsed.data;
  if (data.nisn && data.nisn !== existing.nisn) {
    const dup = await prisma.siswa.findFirst({
      where: { nisn: data.nisn, isDeleted: false, id: { not: id } },
    });
    if (dup) {
      return NextResponse.json({ error: "NISN sudah terdaftar" }, { status: 409 });
    }
  }

  const siswa = await prisma.siswa.update({
    where: { id },
    data: {
      ...data,
      tanggalLahir:
        data.tanggalLahir !== undefined
          ? data.tanggalLahir
            ? new Date(data.tanggalLahir)
            : null
          : undefined,
    },
  });

  return NextResponse.json(siswa);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const existing = await prisma.siswa.findFirst({
    where: { id, isDeleted: false },
  });
  if (!existing) {
    return NextResponse.json({ error: "Siswa tidak ditemukan" }, { status: 404 });
  }

  // Soft delete: pertahankan data + riwayat untuk audit
  const siswa = await prisma.siswa.update({
    where: { id },
    data: { isDeleted: true, deletedAt: new Date() },
  });

  return NextResponse.json(siswa);
}
