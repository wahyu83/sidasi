"use client";

import { z } from "zod";

export const MAX_FOTO_SIZE = 200 * 1024; // 200 KB
export const FORMAT_FOTO = ["image/jpeg", "image/png", "image/webp"];

export const siswaSchema = z.object({
  nama: z
    .string()
    .min(3, "Nama minimal 3 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  nisn: z
    .string()
    .regex(/^\d{10}$/, "NISN harus 10 digit angka"),
  jenisKelamin: z.enum(["L", "P"], { message: "Pilih jenis kelamin" }),
  kelas: z.string().min(1, "Pilih kelas"),
  jurusan: z.string().optional(),
  alamat: z
    .string()
    .max(500, "Alamat maksimal 500 karakter")
    .optional()
    .or(z.literal("")),
  tanggalLahir: z.string().optional().or(z.literal("")),
  tahunMasuk: z
    .number({ message: "Tahun harus angka" })
    .int("Tahun harus angka")
    .min(1980, "Tahun tidak valid")
    .max(2100, "Tahun tidak valid"),
  fotoUrl: z.string().optional().or(z.literal("")),
});

export type SiswaFormValues = z.infer<typeof siswaSchema>;
