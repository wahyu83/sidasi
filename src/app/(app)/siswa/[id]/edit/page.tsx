"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useSiswaDetail } from "@/hooks";
import { SiswaForm } from "@/components/siswa/siswa-form";
import { Card, Spinner } from "@/components/ui";

export default function EditSiswaPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useSiswaDetail(id);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner className="size-8 text-primary-600" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Card className="px-6 py-4 text-sm text-surface-600">
          Data siswa tidak ditemukan.
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href={`/siswa/${data.id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-surface-500 transition-colors hover:text-surface-800"
      >
        <ArrowLeft className="size-4" />
        Kembali ke Detail Siswa
      </Link>
      <h1 className="mb-6 text-xl font-bold tracking-tight text-surface-900">
        Edit Data Siswa
      </h1>
      <SiswaForm mode="edit" initial={data} />
    </div>
  );
}
