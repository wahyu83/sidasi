"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  ExternalLink,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Upload,
  UserRoundCheck,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/siswa", label: "Data Siswa", icon: Users },
  { href: "/impor", label: "Impor CSV", icon: Upload },
  { href: "/kenaikan-kelas", label: "Kenaikan Kelas", icon: ArrowUpRight },
  { href: "/alumni", label: "Alumni", icon: UserRoundCheck },
] as const;

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm">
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
      </div>

      <nav className="mt-2 flex-1 space-y-1 px-3">
        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-surface-500">
          Menu Utama
        </p>
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary-600 text-white shadow-sm"
                  : "text-surface-600 hover:bg-surface-100 hover:text-surface-900"
              )}
            >
              <item.icon className="size-4.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-2 border-t border-surface-100 px-3 pt-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-surface-600 transition-colors hover:bg-surface-100 hover:text-surface-900"
        >
          <ExternalLink className="size-4.5" />
          Halaman Publik
        </Link>
      </div>

      <div className="px-5 py-4">
        <div className="rounded-xl border border-surface-200 bg-surface-100/60 p-3">
          <p className="text-xs font-semibold text-surface-700">
            Aplikasi Internal
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-surface-500">
            Data siswa dikelola oleh staf administrasi sekolah.
          </p>
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-surface-200 bg-white lg:block">
      <SidebarContent />
    </aside>
  );
}

export function MobileSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="Buka menu"
        onClick={() => setOpen(true)}
        className="flex size-9 items-center justify-center rounded-lg border border-surface-200 bg-white text-surface-600 lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">
            <button
              type="button"
              aria-label="Tutup menu"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-4 flex size-8 items-center justify-center rounded-lg text-surface-500 hover:bg-surface-100"
            >
              <X className="size-5" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
