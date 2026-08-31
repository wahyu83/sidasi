"use client";

import { Suspense, useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { useDeleteSiswa, useSiswaList } from "@/hooks";
import type { Siswa } from "@/lib/types";
import { DAFTAR_JURUSAN, DAFTAR_KELAS } from "@/lib/constants";
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  Input,
  KelasBadge,
  Modal,
  PageHeader,
  Pagination,
  Select,
  Spinner,
  StatusBadge,
  Table,
} from "@/components/ui";
import type { Column } from "@/components/ui";
import { cn } from "@/lib/utils";

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export default function DataSiswaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <Spinner className="size-8 text-primary-600" />
        </div>
      }
    >
      <DataSiswaContent />
    </Suspense>
  );
}

function DataSiswaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const params = useMemo(() => {
    const sp = new URLSearchParams(searchParams.toString());
    return {
      search: sp.get("q") ?? "",
      kelas: sp.get("kelas") ?? "",
      jurusan: sp.get("jurusan") ?? "",
      status: sp.get("status") ?? "AKTIF",
      tahunMasuk: sp.get("tahunMasuk") ?? "",
      sortBy: (sp.get("sortBy") ?? "") as keyof Siswa | "",
      sortDir: (sp.get("sortDir") ?? "asc") as "asc" | "desc",
      page: Math.max(1, Number(sp.get("page") ?? 1)),
      pageSize: PAGE_SIZE_OPTIONS.includes(Number(sp.get("pageSize")))
        ? Number(sp.get("pageSize"))
        : 10,
    };
  }, [searchParams]);

  const setParams = useCallback(
    (updates: Record<string, string | null>) => {
      const sp = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null || v === "") sp.delete(k);
        else sp.set(k, v);
      }
      // reset to page 1 whenever filters change
      if (!("page" in updates)) sp.delete("page");
      router.replace(`/siswa?${sp.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  const { data, isLoading, isFetching } = useSiswaList({
    search: params.search || undefined,
    kelas: params.kelas || undefined,
    jurusan: params.jurusan || undefined,
    status: params.status || undefined,
    tahunMasuk: params.tahunMasuk || undefined,
    sortBy: params.sortBy || undefined,
    sortDir: params.sortDir,
    page: params.page,
    pageSize: params.pageSize,
  });

  const [deleteTarget, setDeleteTarget] = useState<Siswa | null>(null);
  const deleteMutation = useDeleteSiswa();

  const onSort = (key: string) => {
    const same = params.sortBy === key;
    setParams({
      sortBy: key,
      sortDir: same && params.sortDir === "asc" ? "desc" : "asc",
    });
  };

  const sortState = (key: string): "asc" | "desc" | null =>
    params.sortBy === key ? params.sortDir : null;

  const hasFilter =
    params.search || params.kelas || params.jurusan || params.tahunMasuk || params.status !== "AKTIF";

  const columns: Column<Siswa>[] = [
    {
      key: "nama",
      header: "Nama",
      sortable: true,
      onSort,
      sortDir: sortState("nama"),
      cell: (s) => (
        <div className="flex items-center gap-3">
          <Avatar src={s.fotoUrl} alt={s.nama} />
          <Link
            href={`/siswa/${s.id}`}
            className="font-medium text-surface-900 hover:text-primary-600 hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            {s.nama}
          </Link>
        </div>
      ),
    },
    {
      key: "nisn",
      header: "NISN",
      sortable: true,
      onSort,
      sortDir: sortState("nisn"),
      cell: (s) => (
        <span className="font-mono text-xs text-surface-600">{s.nisn}</span>
      ),
    },
    {
      key: "jenisKelamin",
      header: "JK",
      cell: (s) => (
        <span className="text-xs text-surface-600">
          {s.jenisKelamin === "L" ? "Laki-laki" : "Perempuan"}
        </span>
      ),
    },
    {
      key: "kelas",
      header: "Kelas",
      sortable: true,
      onSort,
      sortDir: sortState("kelas"),
      cell: (s) => <KelasBadge kelas={s.kelas} />,
    },
    {
      key: "jurusan",
      header: "Jurusan",
      cell: (s) => (
        <span className="text-sm text-surface-600">{s.jurusan ?? "-"}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      onSort,
      sortDir: sortState("status"),
      cell: (s) => <StatusBadge status={s.status} />,
    },
    {
      key: "aksi",
      header: "Aksi",
      headerClassName: "text-right",
      className: "text-right",
      cell: (s) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            href={`/siswa/${s.id}`}
            aria-label={`Lihat ${s.nama}`}
            className="flex size-8 items-center justify-center rounded-lg text-surface-500 transition-colors hover:bg-primary-50 hover:text-primary-600"
          >
            <Eye className="size-4" />
          </Link>
          <Link
            href={`/siswa/${s.id}/edit`}
            aria-label={`Edit ${s.nama}`}
            className="flex size-8 items-center justify-center rounded-lg text-surface-500 transition-colors hover:bg-surface-100 hover:text-surface-800"
          >
            <Pencil className="size-4" />
          </Link>
          <button
            type="button"
            aria-label={`Hapus ${s.nama}`}
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget(s);
            }}
            className="flex size-8 items-center justify-center rounded-lg text-surface-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Data Siswa"
        description="Kelola data siswa aktif dan alumni. Klik nama siswa untuk melihat detail."
        action={
          <>
            <Link
              href="/impor"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-surface-300 bg-white px-3.5 text-sm font-semibold text-surface-700 shadow-sm transition-colors hover:bg-surface-50"
            >
              <Upload className="size-4" />
              Impor CSV
            </Link>
            <Link
              href="/siswa/tambah"
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary-600 px-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-700"
            >
              <Plus className="size-4" />
              Tambah Siswa
            </Link>
          </>
        }
      />

      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-surface-100 px-4 py-3">
          <div className="relative min-w-52 flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-surface-500" />
            <Input
              value={params.search}
              onChange={(e) => setParams({ q: e.target.value })}
              placeholder="Cari nama atau NISN..."
              className="pl-9"
            />
          </div>

          <Select
            value={params.kelas}
            onChange={(e) => setParams({ kelas: e.target.value })}
            className="w-auto min-w-28"
            aria-label="Filter kelas"
          >
            <option value="">Semua Kelas</option>
            {DAFTAR_KELAS.map((k) => (
              <option key={k} value={k}>
                Kelas {k}
              </option>
            ))}
          </Select>

          <Select
            value={params.jurusan}
            onChange={(e) => setParams({ jurusan: e.target.value })}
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
            value={params.status}
            onChange={(e) => setParams({ status: e.target.value })}
            className="w-auto min-w-28"
            aria-label="Filter status"
          >
            <option value="AKTIF">Aktif</option>
            <option value="SEMUA">Semua Status</option>
            <option value="ALUMNI">Alumni</option>
            <option value="PINDAH">Pindah</option>
            <option value="DO">DO</option>
          </Select>

          <Select
            value={params.tahunMasuk}
            onChange={(e) => setParams({ tahunMasuk: e.target.value })}
            className="w-auto min-w-32"
            aria-label="Filter tahun masuk"
          >
            <option value="">Semua Tahun</option>
            {["2025", "2024", "2023", "2022", "2021", "2020"].map((t) => (
              <option key={t} value={t}>
                Masuk {t}
              </option>
            ))}
          </Select>

          {hasFilter && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                router.replace("/siswa", { scroll: false })
              }
            >
              <X className="size-3.5" />
              Reset
            </Button>
          )}
        </div>

        <Table
          columns={columns}
          data={data?.data ?? []}
          rowKey={(s) => s.id}
          loading={isLoading || isFetching}
          onRowClick={(s) => router.push(`/siswa/${s.id}`)}
          empty={
            <EmptyState
              title="Tidak ada data siswa"
              description="Coba ubah kata kunci atau filter pencarian, atau tambahkan siswa baru."
              action={
                <Link href="/siswa/tambah">
                  <Button size="sm">+ Tambah Siswa</Button>
                </Link>
              }
            />
          }
        />

        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 border-t border-surface-100 px-4 py-3",
            !data && "invisible"
          )}
        >
          <div className="flex items-center gap-2 text-xs text-surface-500">
            <span>Menampilkan {data?.total ?? 0} siswa</span>
            <Select
              value={String(params.pageSize)}
              onChange={(e) => setParams({ pageSize: e.target.value })}
              className="h-8 w-auto px-2 py-1 text-xs"
              aria-label="Jumlah per halaman"
            >
              {PAGE_SIZE_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}/hal
                </option>
              ))}
            </Select>
          </div>
          {data && (
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onChange={(p) => setParams({ page: String(p) })}
            />
          )}
        </div>
      </Card>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Data Siswa?"
        description={
          deleteTarget
            ? `Data siswa "${deleteTarget.nama}" akan dihapus secara soft delete.`
            : undefined
        }
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Batal
            </Button>
            <Button
              variant="danger"
              loading={deleteMutation.isPending}
              onClick={() => {
                if (!deleteTarget) return;
                deleteMutation.mutate(deleteTarget.id, {
                  onSuccess: () => setDeleteTarget(null),
                });
              }}
            >
              Ya, Hapus
            </Button>
          </>
        }
      >
        {deleteTarget && (
          <div className="space-y-1 text-sm text-surface-600">
            <p>
              NISN:{" "}
              <span className="font-mono text-surface-800">
                {deleteTarget.nisn}
              </span>
            </p>
            <p>
              Kelas: <span className="font-medium">{deleteTarget.kelas}</span>
            </p>
            <p>
              Status: <StatusBadge status={deleteTarget.status} />
            </p>
            <p className="pt-2 text-xs text-surface-500">
              Data akan ditandai sebagai terhapus dan tidak muncul di daftar.
              Riwayat kelas tetap tersimpan untuk keperluan audit.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
