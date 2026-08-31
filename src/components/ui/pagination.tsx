"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);
  for (let i = start; i <= end; i++) pages.push(i);

  const btn =
    "flex size-8 items-center justify-center rounded-lg text-sm font-medium transition-colors";

  return (
    <nav
      className="flex items-center justify-between gap-2 px-4 py-3"
      aria-label="Paginasi"
    >
      <p className="text-xs text-surface-500">
        Halaman <span className="font-semibold text-surface-700">{page}</span> dari{" "}
        {totalPages}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Halaman sebelumnya"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className={cn(
            btn,
            "text-surface-600 hover:bg-surface-100 disabled:pointer-events-none disabled:opacity-40"
          )}
        >
          <ChevronLeft className="size-4" />
        </button>
        {start > 1 && <span className="px-1 text-xs text-surface-500">…</span>}
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            aria-current={p === page ? "page" : undefined}
            onClick={() => onChange(p)}
            className={cn(
              btn,
              p === page
                ? "bg-primary-600 text-white shadow-sm"
                : "text-surface-600 hover:bg-surface-100"
            )}
          >
            {p}
          </button>
        ))}
        {end < totalPages && (
          <span className="px-1 text-xs text-surface-500">…</span>
        )}
        <button
          type="button"
          aria-label="Halaman berikutnya"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          className={cn(
            btn,
            "text-surface-600 hover:bg-surface-100 disabled:pointer-events-none disabled:opacity-40"
          )}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </nav>
  );
}
