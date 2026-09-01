"use client";

import Link from "next/link";
import { Bell, Search } from "lucide-react";
import { MobileSidebar } from "./sidebar";
import type { AuthUser } from "./app-shell";

export function Topbar({ user }: { user?: AuthUser }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-surface-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <MobileSidebar user={user} />

      <div className="relative hidden max-w-md flex-1 sm:block">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-surface-500" />
        <Link
          href="/siswa"
          className="block w-full rounded-lg border border-surface-200 bg-surface-50 py-2 pl-9 pr-3 text-sm text-surface-500 transition-colors hover:border-surface-300 hover:bg-white"
        >
          Cari siswa berdasarkan nama atau NISN...
        </Link>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          aria-label="Notifikasi"
          className="relative flex size-9 items-center justify-center rounded-lg border border-surface-200 bg-white text-surface-600 transition-colors hover:bg-surface-50"
        >
          <Bell className="size-4.5" />
          <span className="absolute right-2 top-2 size-2 rounded-full bg-primary-600 ring-2 ring-white" />
        </button>
        <Link
          href="/siswa/tambah"
          className="hidden rounded-lg bg-primary-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-700 sm:block"
        >
          + Tambah Siswa
        </Link>
      </div>
    </header>
  );
}
