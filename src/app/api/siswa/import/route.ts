import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const importRowSchema = z.object({
  nama: z.string().min(3).max(100),
  nisn: z.string().regex(/^\d{10}$/),
  jenisKelamin: z.enum(["L", "P"]),
  kelas: z.string().min(1),
  jurusan: z.string().nullable().optional(),
  alamat: z.string().max(500).nullable().optional(),
  tanggalLahir: z.string().nullable().optional(),
  tahunMasuk: z.coerce.number().int().min(1980).max(2100),
});

const importSchema = z.object({
  rows: z.array(importRowSchema).min(1).max(5000),
  mode: z.enum(["TAMBAH", "UPDATE", "CAMPURAN"]),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });
  }

  const parsed = importSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const { rows, mode } = parsed.data;
  const sukses: string[] = [];
  const gagal: { baris: number; nisn: string; alasan: string }[] = [];

  // validasi NISN duplikat dalam satu file
  const seen = new Map<string, number>();
  rows.forEach((r, i) => {
    if (seen.has(r.nisn)) {
      gagal.push({ baris: i + 2, nisn: r.nisn, alasan: "NISN duplikat dalam file" });
    } else {
      seen.set(r.nisn, i);
    }
  });

  const validRows = rows.filter((r) => !gagal.some((g) => g.nisn === r.nisn));

  await prisma.$transaction(async (tx) => {
    for (const [idx, r] of validRows.entries()) {
      const barisNo = rows.findIndex((x) => x.nisn === r.nisn) + 2;
      const existing = await tx.siswa.findFirst({
        where: { nisn: r.nisn },
        select: { id: true, isDeleted: true },
      });

      const data = {
        ...r,
        tanggalLahir: r.tanggalLahir ? new Date(r.tanggalLahir) : null,
      };

      if (existing) {
        if (mode === "TAMBAH") {
          gagal.push({ baris: barisNo, nisn: r.nisn, alasan: "NISN sudah terdaftar" });
          continue;
        }
        if (existing.isDeleted) {
          await tx.siswa.update({
            where: { id: existing.id },
            data: { ...data, isDeleted: false, deletedAt: null, status: "AKTIF", tahunLulus: null },
          });
        } else {
          await tx.siswa.update({ where: { id: existing.id }, data });
        }
        sukses.push(r.nisn);
      } else {
        if (mode === "UPDATE") {
          gagal.push({ baris: barisNo, nisn: r.nisn, alasan: "NISN tidak ditemukan" });
          continue;
        }
        await tx.siswa.create({ data: { ...data, status: "AKTIF" } });
        sukses.push(r.nisn);
      }
      void idx;
    }
  });

  return NextResponse.json({
    sukses: sukses.length,
    gagal: gagal.length,
    pesan: gagal.map((g) => `Baris ${g.baris}: ${g.alasan}`),
  });
}
