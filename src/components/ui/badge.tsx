import type { StatusSiswa } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<StatusSiswa, string> = {
  AKTIF: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  ALUMNI: "bg-sky-50 text-sky-700 ring-sky-600/20",
  PINDAH: "bg-amber-50 text-amber-700 ring-amber-600/20",
  DO: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

const STATUS_LABEL: Record<StatusSiswa, string> = {
  AKTIF: "Aktif",
  ALUMNI: "Alumni",
  PINDAH: "Pindah",
  DO: "DO",
};

export function StatusBadge({ status }: { status: StatusSiswa }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        STATUS_STYLE[status]
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

export function KelasBadge({ kelas }: { kelas: string }) {
  return (
    <span className="inline-flex items-center rounded-md bg-surface-100 px-2 py-0.5 text-xs font-semibold text-surface-700 ring-1 ring-inset ring-surface-200">
      {kelas}
    </span>
  );
}
