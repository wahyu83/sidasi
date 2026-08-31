"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, UserRoundCheck } from "lucide-react";
import { useNaikKelasMassal, useSiswaList } from "@/hooks";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  KelasBadge,
  Modal,
  PageHeader,
  Select,
  Spinner,
  StatusBadge,
  Table,
} from "@/components/ui";
import type { Column } from "@/components/ui";
import {
  DAFTAR_KELAS,
  KELAS_URUTAN,
  TAHUN_AJARAN,
  TARGET_NAIK_KELAS,
} from "@/lib/constants";
import type { Siswa } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function KenaikanKelasPage() {
  const [tahunAjaran, setTahunAjaran] = useState<string>(TAHUN_AJARAN[0]);
  const [kelasAsal, setKelasAsal] = useState<string>(KELAS_URUTAN[0]);
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);

  const kelasTujuan = TARGET_NAIK_KELAS[kelasAsal];
  const isLulus = kelasTujuan === "LULUS";

  const { data, isLoading } = useSiswaList({
    status: "AKTIF",
    kelas: kelasAsal,
    pageSize: 100,
  });

  const selectedIds = useMemo(() => {
    return (data?.data ?? [])
      .filter((s) => !excluded.has(s.id))
      .map((s) => s.id);
  }, [data, excluded]);

  const naikKelas = useNaikKelasMassal();

  const toggleExclude = (id: string) => {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const columns: Column<Siswa>[] = [
    {
      key: "pilih",
      header: "Naik?",
      cell: (s) => (
        <span
          className={cn(
            "inline-flex size-5 items-center justify-center rounded-md border",
            excluded.has(s.id)
              ? "border-surface-300 bg-surface-100 text-surface-400"
              : "border-emerald-400 bg-emerald-50 text-emerald-600"
          )}
        >
          {excluded.has(s.id) ? null : (
            <CheckCircle2 className="size-4" />
          )}
        </span>
      ),
    },
    {
      key: "nama",
      header: "Nama",
      cell: (s) => (
        <span
          className={cn(
            "font-medium text-surface-800",
            excluded.has(s.id) && "text-surface-400 line-through"
          )}
        >
          {s.nama}
        </span>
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
      key: "kelas",
      header: "Kelas Asal",
      cell: (s) => <KelasBadge kelas={s.kelas} />,
    },
    {
      key: "jurusan",
      header: "Jurusan",
      cell: (s) => <span className="text-sm text-surface-600">{s.jurusan ?? "-"}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (s) => <StatusBadge status={s.status} />,
    },
  ];

  const summary = isLulus
    ? `${selectedIds.length} siswa akan lulus dan dipindahkan ke data alumni`
    : `${selectedIds.length} siswa akan dinaikkan dari Kelas ${kelasAsal} ke Kelas ${kelasTujuan}`;

  return (
    <div>
      <PageHeader
        title="Kenaikan Kelas"
        description="Proses kenaikan kelas secara massal untuk siswa aktif."
      />

      <Card>
        <CardBody className="flex flex-wrap items-end gap-4">
          <div className="w-44">
            <label className="mb-1.5 block text-sm font-medium text-surface-700">
              Tahun Ajaran Baru
            </label>
            <Select
              value={tahunAjaran}
              onChange={(e) => setTahunAjaran(e.target.value)}
            >
              {TAHUN_AJARAN.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>

          <div className="w-40">
            <label className="mb-1.5 block text-sm font-medium text-surface-700">
              Kelas Asal
            </label>
            <Select
              value={kelasAsal}
              onChange={(e) => {
                setKelasAsal(e.target.value);
                setExcluded(new Set());
              }}
            >
              {DAFTAR_KELAS.map((k) => (
                <option key={k} value={k}>
                  Kelas {k}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex h-9 items-center pb-0.5 text-surface-500">
            <ArrowRight className="size-5" />
          </div>

          <div className="w-40">
            <label className="mb-1.5 block text-sm font-medium text-surface-700">
              Kelas Tujuan
            </label>
            <div className="flex h-9 items-center rounded-lg border border-dashed border-surface-300 bg-surface-50 px-3 text-sm font-semibold text-surface-700">
              {isLulus ? (
                <span className="flex items-center gap-2">
                  <UserRoundCheck className="size-4 text-sky-600" />
                  LULUS → Alumni
                </span>
              ) : (
                <>Kelas {kelasTujuan}</>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {isLulus && (
        <Card className="mt-4 border-amber-200 bg-amber-50/70">
          <CardBody className="flex items-center gap-3 text-sm text-amber-800">
            <UserRoundCheck className="size-5 shrink-0" />
            Siswa dari kelas tertinggi yang diproses akan otomatis dipindahkan
            ke data alumni dan tahun lulus terisi.
          </CardBody>
        </Card>
      )}

      <Card className="mt-4">
        <CardHeader
          title={`Daftar Siswa Kelas ${kelasAsal}`}
          description="Klik baris untuk mengecualikan siswa dari proses kenaikan kelas."
          action={
            <div className="flex items-center gap-3 text-xs text-surface-500">
              <span>{data?.total ?? 0} siswa</span>
              <span className="text-emerald-600 font-medium">
                {selectedIds.length} naik
              </span>
              {excluded.size > 0 && (
                <button
                  type="button"
                  onClick={() => setExcluded(new Set())}
                  className="font-semibold text-primary-600 hover:text-primary-700"
                >
                  Pilih semua
                </button>
              )}
            </div>
          }
        />
        <Table
          columns={columns}
          data={data?.data ?? []}
          rowKey={(s) => s.id}
          loading={isLoading}
          onRowClick={(s) => toggleExclude(s.id)}
          empty={
            <EmptyState
              title={`Tidak ada siswa aktif di Kelas ${kelasAsal}`}
              description="Tidak ada data yang bisa diproses."
            />
          }
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-100 px-5 py-4">
          <p className="text-sm text-surface-600">{summary}</p>
          <Button
            disabled={selectedIds.length === 0}
            onClick={() => setConfirmOpen(true)}
          >
            Proses Kenaikan Kelas
          </Button>
        </div>
      </Card>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Konfirmasi Kenaikan Kelas"
        description={`Tahun ajaran ${tahunAjaran}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Batal
            </Button>
            <Button
              loading={naikKelas.isPending}
              onClick={() =>
                naikKelas.mutate(
                  {
                    tahunAjaran,
                    kelasAsal,
                    kelasTujuan,
                    siswaIds: selectedIds,
                  },
                  {
                    onSuccess: () => {
                      setConfirmOpen(false);
                      setExcluded(new Set());
                    },
                  }
                )
              }
            >
              Konfirmasi Proses
            </Button>
          </>
        }
      >
        <div className="space-y-2 text-sm text-surface-600">
          <p>
            Jumlah siswa diproses:{" "}
            <span className="font-semibold text-surface-900">
              {selectedIds.length}
            </span>
          </p>
          <p>
            Kelas asal: <KelasBadge kelas={kelasAsal} /> → Kelas tujuan:{" "}
            {isLulus ? (
              <StatusBadge status="ALUMNI" />
            ) : (
              <KelasBadge kelas={kelasTujuan} />
            )}
          </p>
          {excluded.size > 0 && (
            <p className="text-xs text-surface-500">
              {excluded.size} siswa dikeluarkan dari proses.
            </p>
          )}
          {isLulus && (
            <p className="pt-1 text-xs font-medium text-amber-700">
              Siswa yang diproses akan menjadi alumni dan tidak muncul di daftar
              siswa aktif.
            </p>
          )}
        </div>
      </Modal>

      {naikKelas.isPending && (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-surface-500">
          <Spinner className="size-4" /> Memproses kenaikan kelas...
        </div>
      )}
    </div>
  );
}
