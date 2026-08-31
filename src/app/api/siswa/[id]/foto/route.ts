import { NextRequest, NextResponse } from "next/server";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";

const MAX_SIZE = 200 * 1024; // 200 KB
const ALLOWED = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const siswa = await prisma.siswa.findFirst({ where: { id, isDeleted: false } });
  if (!siswa) {
    return NextResponse.json({ error: "Siswa tidak ditemukan" }, { status: 404 });
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Form data tidak valid" }, { status: 400 });
  }

  const file = formData.get("foto");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File foto tidak ditemukan" }, { status: 400 });
  }

  if (!ALLOWED.has(file.type)) {
    return NextResponse.json(
      { error: "Format foto harus JPEG, PNG, atau WebP" },
      { status: 400 }
    );
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: "Ukuran foto tidak boleh melebihi 200 KB" },
      { status: 413 }
    );
  }

  const ext = ALLOWED.get(file.type)!;
  const filename = `siswa_${siswa.nisn}_${Date.now()}${ext}`;
  const filepath = path.join(UPLOAD_DIR, filename);
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(filepath, Buffer.from(await file.arrayBuffer()));

  // hapus foto lama dari storage
  if (siswa.fotoUrl) {
    const oldPath = path.join(process.cwd(), "public", siswa.fotoUrl.replace(/^\//, ""));
    unlink(oldPath).catch(() => {});
  }

  const fotoUrl = `/uploads/${filename}`;
  await prisma.siswa.update({ where: { id }, data: { fotoUrl } });

  return NextResponse.json({ fotoUrl });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const siswa = await prisma.siswa.findFirst({ where: { id, isDeleted: false } });
  if (!siswa) {
    return NextResponse.json({ error: "Siswa tidak ditemukan" }, { status: 404 });
  }

  if (siswa.fotoUrl) {
    const oldPath = path.join(process.cwd(), "public", siswa.fotoUrl.replace(/^\//, ""));
    unlink(oldPath).catch(() => {});
  }

  await prisma.siswa.update({ where: { id }, data: { fotoUrl: null } });
  return NextResponse.json({ fotoUrl: null });
}
