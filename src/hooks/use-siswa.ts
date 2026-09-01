"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type {
  PaginatedResult,
  PublikSiswa,
  RiwayatKelas,
  Siswa,
  SiswaDetail,
  SiswaFilters,
  StatRingkasan,
} from "@/lib/types";

const KEYS = {
  list: (filters: SiswaFilters) => ["siswa", "list", filters] as const,
  detail: (id: string) => ["siswa", "detail", id] as const,
  byNisn: (nisn: string) => ["siswa", "nisn", nisn] as const,
  ringkasan: ["siswa", "ringkasan"] as const,
  alumni: (filters: Record<string, string | number | undefined>) =>
    ["alumni", filters] as const,
};

export interface ImportResult {
  sukses: number;
  gagal: number;
  pesan: string[];
}

export interface NaikKelasResult {
  jumlah: number;
  jadiAlumni: number;
}

function buildQuery(filters: SiswaFilters): string {
  const sp = new URLSearchParams();
  if (filters.search) sp.set("q", filters.search);
  if (filters.kelas) sp.set("kelas", filters.kelas);
  if (filters.jurusan) sp.set("jurusan", filters.jurusan);
  if (filters.status && filters.status !== "AKTIF") sp.set("status", filters.status);
  if (filters.tahunMasuk) sp.set("tahunMasuk", filters.tahunMasuk);
  if (filters.sortBy) sp.set("sortBy", filters.sortBy);
  if (filters.sortDir) sp.set("sortDir", filters.sortDir);
  sp.set("page", String(filters.page ?? 1));
  sp.set("pageSize", String(filters.pageSize ?? 10));
  return sp.toString();
}

export function useSiswaList(filters: SiswaFilters) {
  return useQuery({
    queryKey: KEYS.list(filters),
    queryFn: () =>
      api.get<PaginatedResult<Siswa>>(`/api/siswa?${buildQuery(filters)}`),
    placeholderData: (prev) => prev,
  });
}

export function useSiswaDetail(id: string) {
  return useQuery({
    queryKey: KEYS.detail(id),
    queryFn: () => api.get<SiswaDetail>(`/api/siswa/${id}`),
    enabled: !!id,
  });
}

export function useRingkasan() {
  return useQuery({
    queryKey: KEYS.ringkasan,
    queryFn: () => api.get<StatRingkasan>("/api/ringkasan"),
  });
}

export function useSiswaByNisn(nisn: string) {
  return useQuery({
    queryKey: KEYS.byNisn(nisn),
    queryFn: () =>
      api.get<PaginatedResult<Siswa>>(`/api/siswa?q=${nisn}&pageSize=1`),
    enabled: nisn.length >= 3,
    select: (res) => res.data[0],
  });
}

export interface CreateSiswaInput {
  nama: string;
  nisn: string;
  jenisKelamin: "L" | "P";
  kelas: string;
  jurusan: string | null;
  alamat: string | null;
  tanggalLahir: string | null;
  tahunMasuk: number;
  fotoUrl: string | null;
}

export function useCreateSiswa() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateSiswaInput) =>
      api.post<Siswa>("/api/siswa", data),
    onSuccess: (siswa) => {
      qc.invalidateQueries({ queryKey: ["siswa"] });
      qc.invalidateQueries({ queryKey: ["alumni"] });
      toast.success("Data siswa berhasil disimpan");
      return siswa;
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateSiswa() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateSiswaInput> }) =>
      api.put<Siswa>(`/api/siswa/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["siswa"] });
      qc.invalidateQueries({ queryKey: ["alumni"] });
      toast.success("Perubahan berhasil disimpan");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteSiswa() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.del<Siswa>(`/api/siswa/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["siswa"] });
      qc.invalidateQueries({ queryKey: ["alumni"] });
      toast.success("Data siswa berhasil dihapus");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useNaikKelasMassal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: {
      tahunAjaran: string;
      kelasAsal: string;
      kelasTujuan: string;
      siswaIds: string[];
    }) => api.post<NaikKelasResult>("/api/siswa/naik-kelas", args),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["siswa"] });
      qc.invalidateQueries({ queryKey: ["alumni"] });
      if (res.jadiAlumni > 0) {
        toast.success(
          `${res.jumlah} siswa diproses, ${res.jadiAlumni} menjadi alumni`
        );
      } else {
        toast.success(`${res.jumlah} siswa berhasil dinaikkan kelasnya`);
      }
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useNaikKelasIndividual() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, tahunAjaran }: { id: string; tahunAjaran: string }) =>
      api.post<SiswaDetail>(`/api/siswa/${id}/naik-kelas`, { tahunAjaran }),
    onSuccess: (siswa) => {
      qc.invalidateQueries({ queryKey: ["siswa"] });
      qc.invalidateQueries({ queryKey: ["alumni"] });
      if (siswa.status === "ALUMNI") {
        toast.success("Siswa lulus dan dipindahkan ke data alumni");
      } else {
        toast.success("Kelas siswa berhasil dinaikkan");
      }
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useRiwayatKelas(id: string) {
  return useQuery({
    queryKey: KEYS.detail(id),
    queryFn: () => api.get<SiswaDetail>(`/api/siswa/${id}`),
    enabled: !!id,
    select: (data) => (data?.riwayatKelas ?? []) as RiwayatKelas[],
  });
}

export function useAlumniList(filters: {
  search?: string;
  jurusan?: string;
  tahunLulus?: string;
  page?: number;
}) {
  const sp = new URLSearchParams();
  if (filters.search) sp.set("q", filters.search);
  if (filters.jurusan) sp.set("jurusan", filters.jurusan);
  if (filters.tahunLulus) sp.set("tahunLulus", filters.tahunLulus);
  sp.set("page", String(filters.page ?? 1));
  return useQuery({
    queryKey: KEYS.alumni({ ...filters }),
    queryFn: () => api.get<PaginatedResult<Siswa>>(`/api/alumni?${sp}`),
    placeholderData: (prev) => prev,
  });
}

export function useUploadFoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => {
      const form = new FormData();
      form.append("foto", file);
      return api.post<{ fotoUrl: string }>(`/api/siswa/${id}/foto`, form);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["siswa"] });
      toast.success("Foto berhasil diperbarui");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useImportCsv() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { rows: CreateSiswaInput[]; mode: string }) =>
      api.post<ImportResult>("/api/siswa/import", args),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["siswa"] });
      qc.invalidateQueries({ queryKey: ["alumni"] });
    },
  });
}

/** Pencarian publik — hanya mengembalikan foto, nama, dan kelas. */
export function useCariPublik(query: string) {
  return useQuery({
    queryKey: ["publik", "cari", query] as const,
    queryFn: () =>
      api.get<{ data: PublikSiswa[]; total: number }>(
        `/api/publik?q=${encodeURIComponent(query)}`
      ),
    enabled: query.trim().length >= 3,
  });
}
