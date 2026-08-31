import type { StatusSiswa } from "./types";

export const DAFTAR_KELAS = ["7", "8", "9", "10", "11", "12"] as const;

export const KELAS_URUTAN = ["7", "8", "9", "10", "11", "12"] as const;

export const TARGET_NAIK_KELAS: Record<string, string> = {
  "7": "8",
  "8": "9",
  "9": "10",
  "10": "11",
  "11": "12",
  "12": "LULUS",
};

export const DAFTAR_JURUSAN = [
  "RPL",
  "TKJ",
  "MM",
  "DKV",
  "AKL",
  "OTKP",
  "BDP",
  "TBSM",
  "TKR",
  "IPA",
  "IPS",
  "Bahasa",
] as const;

export const TAHUN_AJARAN = [
  "2025/2026",
  "2024/2025",
  "2023/2024",
  "2022/2023",
  "2021/2022",
] as const;

export const STATUS_OPTIONS: { value: StatusSiswa; label: string }[] = [
  { value: "AKTIF", label: "Aktif" },
  { value: "ALUMNI", label: "Alumni" },
  { value: "PINDAH", label: "Pindah" },
  { value: "DO", label: "DO" },
];
