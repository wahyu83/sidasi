export const STATUS_SISWA = {
  AKTIF: "AKTIF",
  ALUMNI: "ALUMNI",
  PINDAH: "PINDAH",
  DO: "DO",
} as const;

export type StatusSiswa = keyof typeof STATUS_SISWA;

export const STATUS_LABEL: Record<StatusSiswa, string> = {
  AKTIF: "Aktif",
  ALUMNI: "Alumni",
  PINDAH: "Pindah",
  DO: "DO",
};

export interface Siswa {
  id: string;
  nama: string;
  nisn: string;
  jenisKelamin: "L" | "P";
  kelas: string;
  jurusan: string | null;
  alamat: string | null;
  tanggalLahir: string | null;
  fotoUrl: string | null;
  status: StatusSiswa;
  tahunMasuk: number;
  tahunLulus: number | null;
  isDeleted: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RiwayatKelas {
  id: string;
  siswaId: string;
  dariKelas: string;
  keKelas: string;
  tahunAjaran: string;
  tanggal: string;
  dilakukanOleh: string;
  siswaNama?: string;
}

export interface SiswaDetail extends Siswa {
  riwayatKelas: RiwayatKelas[];
}

export interface SiswaFilters {
  search?: string;
  kelas?: string;
  jurusan?: string;
  status?: string;
  tahunMasuk?: string;
  sortBy?: keyof Siswa | "";
  sortDir?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface StatRingkasan {
  totalAktif: number;
  totalAlumni: number;
  totalKelas: number;
  totalJurusan: number;
  siswaBaruTahunIni: number;
  pindahDo: number;
  sebaranKelas: { kelas: string; jumlah: number }[];
  sebaranJurusan: { jurusan: string; jumlah: number }[];
  riwayatTerbaru: RiwayatKelas[];
}

/** Data aman untuk tampilan publik: hanya foto, nama, dan kelas. */
export interface PublikSiswa {
  id: string;
  nama: string;
  kelas: string;
  fotoUrl: string | null;
}
