"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, Search } from "lucide-react";
import { useAlumniList } from "@/hooks";
import type { Siswa } from "@/lib/types";
import { DAFTAR_JURUSAN } from "@/lib/constants";
import {
  Avatar,
  Card,
  EmptyState,
  Input,
  PageHeader,
  Pagination,
  Select,
  Spinner,
  StatusBadge,
  Table,
} from "@/components/ui";
import type { Column } from "@/components/ui";

const TAHUN_LULUS = ["2025", "2024", "2023", "2022", "2021"];

export default function AlumniPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <Spinner className="size-8 text-primary-600" />
        </div>
      }
    >
      <AlumniContent />
    </Suspense>
  );
}

function AlumniContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const params = useMemo(() => {
    const sp = new URLSearchParams(searchParams.toString());
    return {
      search: sp.get("q") ?? "",
      jurusan: sp.get("jurusan") ?? "",
      tahunLulus: sp.get("tahunLulus") ?? "",
      page: Math.max(1, Number(sp.get("page") ?? 1)),
    };
  }, [searchParams]);

  const { data, isLoading } = useAlumniList({
    search: params.search || undefined,
    jurusan: params.jurusan || undefined,
    tahunLulus: params.tahunLulus || undefined,
    page: params.page,
  });

  const setParam = (key: string, value: string) => {
    const sp = new URLSearchParams(searchParams.toString());
    if (!value) sp.delete(key);
    else sp.set(key, value);
    sp.delete("page");
    router.replace(`/alumni?${sp.toString()}`, { scroll: false });
  };

  const columns: Column<Siswa>[] = [
    {
      key: "nama",
      header: "Nama",
      cell: (s) => (
        <div className="flex items-center gap-3">
          <Avatar src={s.fotoUrl} alt={s.nama} />
          <Link
            href={`/siswa/${s.id}`}
            className="font-medium text-surface-900 hover:text-primary-600 hover:underline"
          >
            {s.nama}
          </Link>
        </div>
      ),
    },
    {
      key: "nisn",
      header: "NISN",
      cell: (s) => (
        <span className="font-mono text-xs text-surface-600">{s.nisn}</span>
      ),
    },
    {
      key: "jurusan",
      header: "Jurusan",
      cell: (s) => (
        <span className="text-sm text-surface-600">{s.jurusan ?? "-"}</span>
      ),
    },
    {
      key: "tahunMasuk",
      header: "Tahun Masuk",
      cell: (s) => <span className="text-sm text-surface-600">{s.tahunMasuk}</span>,
    },
    {
      key: "tahunLulus",
      header: "Tahun Lulus",
      cell: (s) => (
        <span className="text-sm font-semibold text-surface-800">
          {s.tahunLulus ?? "-"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (s) => <StatusBadge status={s.status} />,
    },
    {
      key: "aksi",
      header: "",
      headerClassName: "text-right",
      className: "text-right",
      cell: (s) => (
        <Link
          href={`/siswa/${s.id}`}
          aria-label={`Lihat ${s.nama}`}
          className="inline-flex size-8 items-center justify-center rounded-lg text-surface-500 transition-colors hover:bg-primary-50 hover:text-primary-600"
        >
          <Eye className="size-4" />
        </Link>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Data Alumni"
        description="Siswa yang telah lulus dari kelas tertinggi."
      />

      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-surface-100 px-4 py-3">
          <div className="relative min-w-52 flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-surface-500" />
            <Input
              value={params.search}
              onChange={(e) => setParam("q", e.target.value)}
              placeholder="Cari nama atau NISN alumni..."
              className="pl-9"
            />
          </div>
          <Select
            value={params.jurusan}
            onChange={(e) => setParam("jurusan", e.target.value)}
            className="w-auto min-w-28"
            aria-label="Filter jurusan"
          >
            <option value="">Semua Jurusan</option>
            {DAFTAR_JURUSAN.map((j) => (
              <option key={j} value={j}>
                {j}
              </option>
            ))}
          </Select>
          <Select
            value={params.tahunLulus}
            onChange={(e) => setParam("tahunLulus", e.target.value)}
            className="w-auto min-w-32"
            aria-label="Filter tahun lulus"
          >
            <option value="">Semua Tahun Lulus</option>
            {TAHUN_LULUS.map((t) => (
              <option key={t} value={t}>
                Lulus {t}
              </option>
            ))}
          </Select>
        </div>

        <Table
          columns={columns}
          data={data?.data ?? []}
          rowKey={(s) => s.id}
          loading={isLoading}
          onRowClick={(s) => router.push(`/siswa/${s.id}`)}
          empty={
            <EmptyState
              title="Tidak ada data alumni"
              description="Alumni muncul di sini setelah proses kelulusan pada kenaikan kelas."
            />
          }
        />

        {data && (
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onChange={(p) => setParam("page", String(p))}
          />
        )}
      </Card>
    </div>
  );
}
