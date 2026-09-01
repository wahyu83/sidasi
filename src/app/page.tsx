"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { GraduationCap, Lock, Search, Users } from "lucide-react";
import { useCariPublik } from "@/hooks";
import type { PublikSiswa } from "@/lib/types";
import { KelasBadge, Spinner } from "@/components/ui";

export default function PublikPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Spinner className="size-8 text-primary-600" />
        </div>
      }
    >
      <PublikContent />
    </Suspense>
  );
}

function PublikContent() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [submitted, setSubmitted] = useState(searchParams.get("q") ?? "");

  const { data, isLoading } = useCariPublik(submitted);
  const hasil = data?.data ?? [];
  const total = data?.total ?? 0;

  useEffect(() => {
    const q = searchParams.get("q") ?? "";
    setQuery(q);
    setSubmitted(q);
  }, [searchParams]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q.length >= 3) setSubmitted(q);
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface-50">
      <header className="border-b border-surface-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-3 px-4">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary-600 text-white">
            <GraduationCap className="size-5" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-surface-900">
              SIDASI
            </p>
            <p className="text-[11px] text-surface-500">
              Sistem Informasi Data Siswa
            </p>
          </div>
          <div className="ml-auto">
            <Link
              href="/login"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-surface-300 bg-white px-4 text-sm font-semibold text-surface-700 shadow-sm transition-colors hover:bg-surface-50"
            >
              <Lock className="size-4" />
              Login
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-surface-900">
            Cari Data Siswa
          </h1>
          <p className="mt-2 text-sm text-surface-500">
            Masukkan minimal 3 huruf nama siswa. Hanya foto, nama, dan kelas
            yang ditampilkan.
          </p>
        </div>

        <form onSubmit={onSearch} className="mx-auto mt-6 max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-surface-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama siswa..."
              className="h-12 w-full rounded-xl border border-surface-300 bg-white pl-11 pr-28 text-sm text-surface-900 placeholder:text-surface-500 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
            <button
              type="submit"
              disabled={query.trim().length < 3}
              className="absolute right-1.5 top-1/2 flex h-9 -translate-y-1/2 items-center gap-1.5 rounded-lg bg-primary-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-700 disabled:pointer-events-none disabled:opacity-40"
            >
              Cari
            </button>
          </div>
        </form>

        <div className="mt-8">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <Spinner className="size-7 text-primary-600" />
            </div>
          ) : submitted.trim().length >= 3 ? (
            hasil.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-16 text-center">
                <Users className="size-10 text-surface-300" />
                <p className="text-sm font-semibold text-surface-700">
                  Tidak ditemukan
                </p>
                <p className="text-sm text-surface-500">
                  Tidak ada siswa dengan nama &ldquo;{submitted}&rdquo;.
                </p>
              </div>
            ) : (
              <>
                <p className="mb-3 text-xs font-medium text-surface-500">
                  {total} hasil untuk &ldquo;{submitted}&rdquo;
                </p>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {hasil.map((s) => (
                    <CardSiswa key={s.id} siswa={s} />
                  ))}
                </div>
              </>
            )
          ) : (
            <p className="py-16 text-center text-sm text-surface-400">
              Ketik minimal 3 huruf untuk mulai mencari.
            </p>
          )}
        </div>
      </main>

      <footer className="border-t border-surface-200 bg-white py-4">
        <p className="text-center text-xs text-surface-500">
          © {new Date().getFullYear()} SIDASI — Sistem Informasi Data Siswa
        </p>
      </footer>
    </div>
  );
}

function CardSiswa({ siswa }: { siswa: PublikSiswa }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-surface-200 bg-white p-4 text-center shadow-sm">
      {siswa.fotoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- foto siswa publik
        <img
          src={siswa.fotoUrl}
          alt={`Foto ${siswa.nama}`}
          className="size-20 rounded-full object-cover"
        />
      ) : (
        <div className="flex size-20 items-center justify-center rounded-full bg-primary-100 text-primary-600">
          <Users className="size-8" />
        </div>
      )}
      <div>
        <p className="text-sm font-semibold text-surface-900">{siswa.nama}</p>
        <div className="mt-1">
          <KelasBadge kelas={siswa.kelas} />
        </div>
      </div>
    </div>
  );
}
