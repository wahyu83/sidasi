import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { TARGET_NAIK_KELAS } from "@/lib/constants";

const schema = z.object({
  tahunAjaran: z.string().min(1),
});

export async function POST(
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

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const s = await prisma.siswa.findFirst({ where: { id, isDeleted: false } });
  if (!s) {
    return NextResponse.json({ error: "Siswa tidak ditemukan" }, { status: 404 });
  }

  const tujuan = TARGET_NAIK_KELAS[s.kelas];
  if (!tujuan || tujuan === s.kelas) {
    return NextResponse.json(
      { error: `Kelas ${s.kelas} tidak dapat dinaikkan` },
      { status: 400 }
    );
  }

  const { tahunAjaran } = parsed.data;
  await prisma.$transaction(async (tx) => {
    await tx.riwayatKelas.create({
      data: {
        siswaId: s.id,
        dariKelas: s.kelas,
        keKelas: tujuan,
        tahunAjaran,
        tanggal: new Date(),
        dilakukanOleh: "Admin Sekolah (Kenaikan Kelas)",
      },
    });

    if (tujuan === "LULUS") {
      await tx.siswa.update({
        where: { id: s.id },
        data: {
          status: "ALUMNI",
          tahunLulus: Number(tahunAjaran.slice(0, 4)),
        },
      });
    } else {
      await tx.siswa.update({ where: { id: s.id }, data: { kelas: tujuan } });
    }
  });

  const updated = await prisma.siswa.findFirst({
    where: { id, isDeleted: false },
    include: { riwayatKelas: { orderBy: { tanggal: "desc" } } },
  });

  return NextResponse.json(updated);
}
