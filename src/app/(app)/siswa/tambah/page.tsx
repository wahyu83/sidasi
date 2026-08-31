"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiswaForm } from "@/components/siswa/siswa-form";

export default function TambahSiswaPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/siswa"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-surface-500 transition-colors hover:text-surface-800"
      >
        <ArrowLeft className="size-4" />
        Kembali ke Data Siswa
      </Link>
      <h1 className="mb-6 text-xl font-bold tracking-tight text-surface-900">
        Tambah Siswa Baru
      </h1>
      <SiswaForm mode="create" />
    </div>
  );
}
