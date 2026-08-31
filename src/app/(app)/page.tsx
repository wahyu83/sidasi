"use client";

import Link from "next/link";
import {
  Users,
  UserRoundCheck,
  School,
  BookOpen,
  UserPlus,
  ArrowRight,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";
import { useRingkasan } from "@/hooks";
import {
  Card,
  CardBody,
  CardHeader,
  PageHeader,
  Spinner,
  StatusBadge,
} from "@/components/ui";
import { formatTanggal } from "@/lib/utils";

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
  href,
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  accent: string;
  href: string;
}) {
  return (
    <Link href={href}>
      <Card className="group h-full transition-shadow hover:shadow-md">
        <CardBody className="flex items-center gap-4">
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${accent}`}
          >
            <Icon className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl font-bold leading-tight text-surface-900">
              {value}
            </p>
            <p className="truncate text-xs font-medium text-surface-500">
              {label}
            </p>
          </div>
        </CardBody>
      </Card>
    </Link>
  );
}

export default function DashboardPage() {
  const { data, isLoading } = useRingkasan();

  if (isLoading || !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner className="size-8 text-primary-600" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Ringkasan data siswa dan alumni sekolah."
        action={
          <Link
            href="/siswa/tambah"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary-600 px-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-700"
          >
            <UserPlus className="size-4" />
            Tambah Siswa
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Siswa Aktif"
          value={data.totalAktif}
          icon={Users}
          accent="bg-primary-100 text-primary-700"
          href="/siswa"
        />
        <StatCard
          label="Alumni"
          value={data.totalAlumni}
          icon={UserRoundCheck}
          accent="bg-sky-100 text-sky-700"
          href="/alumni"
        />
        <StatCard
          label="Tingkat Kelas"
          value={data.totalKelas}
          icon={School}
          accent="bg-amber-100 text-amber-700"
          href="/kenaikan-kelas"
        />
        <StatCard
          label="Jurusan Aktif"
          value={data.totalJurusan}
          icon={BookOpen}
          accent="bg-emerald-100 text-emerald-700"
          href="/siswa"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Sebaran Siswa per Kelas"
            description="Jumlah siswa aktif berdasarkan tingkat kelas."
          />
          <CardBody>
            {data.sebaranKelas.length === 0 ? (
              <p className="py-6 text-center text-sm text-surface-500">
                Belum ada data siswa aktif.
              </p>
            ) : (
              <div className="space-y-4">
                {data.sebaranKelas.map((x) => {
                  const pct = Math.round(
                    (x.jumlah / data.totalAktif) * 100
                  );
                  return (
                    <div key={x.kelas} className="flex items-center gap-3">
                      <span className="w-8 text-sm font-semibold text-surface-700">
                        Kelas {x.kelas}
                      </span>
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-100">
                        <div
                          className="h-full rounded-full bg-primary-500 transition-all"
                          style={{ width: `${Math.max(pct, 4)}%` }}
                        />
                      </div>
                      <span className="w-16 text-right text-xs font-medium text-surface-500">
                        {x.jumlah} siswa ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Informasi Lainnya"
            action={
              <Link
                href="/kenaikan-kelas"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700"
              >
                Kenaikan Kelas
                <ArrowRight className="size-3.5" />
              </Link>
            }
          />
          <CardBody className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-surface-100 bg-surface-50 px-3 py-2.5">
              <span className="flex items-center gap-2 text-sm text-surface-600">
                <TrendingUp className="size-4 text-emerald-600" />
                Siswa baru tahun ini
              </span>
              <span className="text-sm font-bold text-surface-900">
                {data.siswaBaruTahunIni}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-surface-100 bg-surface-50 px-3 py-2.5">
              <span className="flex items-center gap-2 text-sm text-surface-600">
                <ArrowUpRight className="size-4 text-amber-600" />
                Pindah / Drop Out
              </span>
              <span className="text-sm font-bold text-surface-900">
                {data.pindahDo}
              </span>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-surface-500">
                Top Jurusan
              </p>
              <div className="space-y-2">
                {data.sebaranJurusan.slice(0, 4).map((j) => (
                  <div
                    key={j.jurusan}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-surface-700">{j.jurusan}</span>
                    <span className="text-xs font-medium text-surface-500">
                      {j.jumlah} siswa
                    </span>
                  </div>
                ))}
                {data.sebaranJurusan.length === 0 && (
                  <p className="text-sm text-surface-500">Belum ada data.</p>
                )}
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader
          title="Aktivitas Terbaru"
          description="Riwayat kenaikan kelas terakhir."
        />
        <CardBody>
          {data.riwayatTerbaru.length === 0 ? (
            <p className="py-6 text-center text-sm text-surface-500">
              Belum ada riwayat kenaikan kelas.
            </p>
          ) : (
            <div className="divide-y divide-surface-100">
              {data.riwayatTerbaru.map((r) => (
                <div key={r.id} className="flex flex-wrap items-center gap-2 py-3">
                  <span className="flex items-center gap-2 text-sm font-medium text-surface-800">
                    <ArrowUpRight className="size-4 text-primary-600" />
                    {r.siswaNama ? `${r.siswaNama} — ` : ""}
                    Kelas {r.dariKelas}
                    <ArrowRight className="size-3.5 text-surface-400" />
                    {r.keKelas === "LULUS" ? (
                      <StatusBadge status="ALUMNI" />
                    ) : (
                      <>Kelas {r.keKelas}</>
                    )}
                  </span>
                  <span className="text-xs text-surface-500">
                    • {r.tahunAjaran} • {r.dilakukanOleh} •{" "}
                    {formatTanggal(r.tanggal)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
