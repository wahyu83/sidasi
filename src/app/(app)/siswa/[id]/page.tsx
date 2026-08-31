"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  useDeleteSiswa,
  useNaikKelasIndividual,
  useSiswaDetail,
} from "@/hooks";
import { TAHUN_AJARAN, TARGET_NAIK_KELAS } from "@/lib/constants";
import { formatTanggal } from "@/lib/utils";
import {
  Avatar,
  Button,
  Card,
  CardBody,
  CardHeader,
  KelasBadge,
  Modal,
  Select,
  Spinner,
  StatusBadge,
} from "@/components/ui";

export default function DetailSiswaPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: siswa, isLoading } = useSiswaDetail(id);
  const deleteMutation = useDeleteSiswa();
  const naikKelas = useNaikKelasIndividual();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [naikOpen, setNaikOpen] = useState(false);
  const [tahunAjaran, setTahunAjaran] = useState<string>(TAHUN_AJARAN[0]);

  if (isLoading || !siswa) {
    return (
      <div className="flex h-64 items-center justify-center">
        {isLoading ? (
          <Spinner className="size-8 text-primary-600" />
        ) : (
          <Card className="px-6 py-4 text-sm text-surface-600">
            Data siswa tidak ditemukan.
          </Card>
        )}
      </div>
    );
  }

  const canNaik = siswa.status === "AKTIF" && siswa.kelas !== "12";

  const infoItems: { label: string; value: React.ReactNode }[] = [
    { label: "NISN", value: siswa.nisn },
    { label: "Jenis Kelamin", value: siswa.jenisKelamin === "L" ? "Laki-laki" : "Perempuan" },
    { label: "Kelas", value: <KelasBadge kelas={siswa.kelas} /> },
    { label: "Jurusan", value: siswa.jurusan ?? "-" },
    { label: "Tahun Masuk", value: siswa.tahunMasuk },
    {
      label: "Tanggal Lahir",
      value: formatTanggal(siswa.tanggalLahir),
    },
    {
      label: "Tahun Lulus",
      value: siswa.tahunLulus ?? "-",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href="/siswa"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-surface-500 transition-colors hover:text-surface-800"
      >
        <ArrowLeft className="size-4" />
        Kembali ke Data Siswa
      </Link>

      <Card>
        <div className="flex flex-col gap-5 px-6 py-5 sm:flex-row sm:items-start">
          <Avatar
            src={siswa.fotoUrl}
            alt={siswa.nama}
            className="size-20 rounded-full"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-surface-900">
                {siswa.nama}
              </h1>
              <StatusBadge status={siswa.status} />
            </div>
            <div className="mt-2 grid grid-cols-1 gap-x-8 gap-y-1.5 text-sm sm:grid-cols-2">
              {infoItems.map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <span className="w-28 shrink-0 text-surface-500">
                    {item.label}
                  </span>
                  <span className="font-medium text-surface-800">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
            {siswa.alamat && (
              <p className="mt-2 flex items-start gap-2 text-sm text-surface-600">
                <MapPin className="mt-0.5 size-4 shrink-0 text-surface-400" />
                {siswa.alamat}
              </p>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {canNaik && (
              <Button variant="secondary" size="sm" onClick={() => setNaikOpen(true)}>
                <ArrowUpRight className="size-4" />
                Naik Kelas
              </Button>
            )}
            <Link href={`/siswa/${siswa.id}/edit`}>
              <Button variant="outline" size="sm">
                <Pencil className="size-4" />
                Edit
              </Button>
            </Link>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="size-4" />
              Hapus
            </Button>
          </div>
        </div>
      </Card>

      <Card className="mt-4">
        <CardHeader
          title="Riwayat Kenaikan Kelas"
          description="Catatan perpindahan kelas siswa."
        />
        <CardBody>
          {siswa.riwayatKelas.length === 0 ? (
            <p className="py-6 text-center text-sm text-surface-500">
              Belum ada riwayat kenaikan kelas.
            </p>
          ) : (
            <ol className="relative space-y-5 border-l-2 border-surface-100 pl-6">
              {siswa.riwayatKelas.map((r) => (
                <li key={r.id} className="relative">
                  <span className="absolute -left-[31px] top-1 flex size-3 items-center justify-center rounded-full bg-primary-600 ring-4 ring-white" />
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-medium text-surface-800">
                      {r.dariKelas === "LULUS" ? "Lulus" : `Kelas ${r.dariKelas}`}
                    </span>
                    <ArrowRight className="size-3.5 text-surface-400" />
                    {r.keKelas === "LULUS" ? (
                      <StatusBadge status="ALUMNI" />
                    ) : (
                      <span className="font-medium text-surface-800">
                        Kelas {r.keKelas}
                      </span>
                    )}
                    <span className="text-xs text-surface-500">
                      • {r.tahunAjaran}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-surface-500">
                    {r.dilakukanOleh} • {formatTanggal(r.tanggal)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </CardBody>
      </Card>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Hapus Data Siswa?"
        description="Data akan dihapus secara soft delete dan tidak muncul di daftar."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Batal
            </Button>
            <Button
              variant="danger"
              loading={deleteMutation.isPending}
              onClick={() =>
                deleteMutation.mutate(siswa.id, {
                  onSuccess: () => {
                    setDeleteOpen(false);
                    router.push("/siswa");
                  },
                })
              }
            >
              Ya, Hapus
            </Button>
          </>
        }
      >
        <div className="space-y-1 text-sm text-surface-600">
          <p>
            NISN:{" "}
            <span className="font-mono text-surface-800">{siswa.nisn}</span>
          </p>
          <p>
            Kelas: <span className="font-medium">{siswa.kelas}</span>
          </p>
          <p>
            Jumlah riwayat kelas yang ikut terhapus:{" "}
            <span className="font-medium">{siswa.riwayatKelas.length}</span>
          </p>
        </div>
      </Modal>

      <Modal
        open={naikOpen}
        onClose={() => setNaikOpen(false)}
        title={`Naik Kelas — ${siswa.nama}`}
        description="Pilih tahun ajaran untuk mencatat kenaikan kelas."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setNaikOpen(false)}>
              Batal
            </Button>
            <Button
              loading={naikKelas.isPending}
              onClick={() =>
                naikKelas.mutate(
                  { id: siswa.id, tahunAjaran },
                  {
                    onSuccess: () => setNaikOpen(false),
                  }
                )
              }
            >
              Konfirmasi
            </Button>
          </>
        }
      >
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 text-sm font-medium text-surface-700">
            Kelas {siswa.kelas}
          </span>
          <ArrowRight className="size-4 text-surface-400" />
          <KelasBadge kelas={TARGET_NAIK_KELAS[siswa.kelas]} />
        </div>
        <div className="mt-4">
          <Select
            value={tahunAjaran}
            onChange={(e) => setTahunAjaran(e.target.value)}
            aria-label="Tahun ajaran"
          >
            {TAHUN_AJARAN.map((t) => (
              <option key={t} value={t}>
                Tahun Ajaran {t}
              </option>
            ))}
          </Select>
        </div>
      </Modal>
    </div>
  );
}
