import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const massalSchema = z.object({
  tahunAjaran: z.string().min(1),
  kelasAsal: z.string().min(1),
  kelasTujuan: z.string().min(1),
  siswaIds: z.array(z.string()).min(1),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });
  }

  const parsed = massalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const { tahunAjaran, kelasAsal, kelasTujuan, siswaIds } = parsed.data;
  const dilakukanOleh = "Admin Sekolah";
  const now = new Date();
  let jadiAlumni = 0;

  await prisma.$transaction(async (tx) => {
    const siswaList = await tx.siswa.findMany({
      where: { id: { in: siswaIds }, isDeleted: false },
    });

    for (const s of siswaList) {
      await tx.riwayatKelas.create({
        data: {
          siswaId: s.id,
          dariKelas: s.kelas,
          keKelas: kelasTujuan,
          tahunAjaran,
          tanggal: now,
          dilakukanOleh: `${dilakukanOleh} (Kenaikan Kelas)`,
        },
      });

      if (kelasTujuan === "LULUS") {
        await tx.siswa.update({
          where: { id: s.id },
          data: {
            status: "ALUMNI",
            tahunLulus: Number(tahunAjaran.slice(0, 4)),
            kelas: "12",
          },
        });
        jadiAlumni += 1;
      } else {
        await tx.siswa.update({
          where: { id: s.id },
          data: { kelas: kelasTujuan },
        });
      }
    }
  });

  void kelasAsal;
  return NextResponse.json({ jumlah: siswaIds.length, jadiAlumni });
}
