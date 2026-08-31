"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Siswa } from "@/lib/types";
import { DAFTAR_JURUSAN, DAFTAR_KELAS } from "@/lib/constants";
import { FORMAT_FOTO, MAX_FOTO_SIZE, siswaSchema } from "@/lib/validations";
import type { SiswaFormValues } from "@/lib/validations";
import { formatTanggalInput } from "@/lib/utils";
import { useCreateSiswa, useSiswaByNisn, useUpdateSiswa, useUploadFoto } from "@/hooks";
import {
  Avatar,
  Button,
  Card,
  Field,
  Input,
  Select,
  Textarea,
} from "@/components/ui";

export function SiswaForm({
  mode,
  initial,
}: {
  mode: "create" | "edit";
  initial?: Siswa;
}) {
  const router = useRouter();
  const createMutation = useCreateSiswa();
  const updateMutation = useUpdateSiswa();
  const uploadFoto = useUploadFoto();
  const [fotoPreview, setFotoPreview] = useState<string | null>(
    initial?.fotoUrl ?? null
  );
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SiswaFormValues>({
    resolver: zodResolver(siswaSchema),
    defaultValues: {
      nama: initial?.nama ?? "",
      nisn: initial?.nisn ?? "",
      jenisKelamin: initial?.jenisKelamin ?? "L",
      kelas: initial?.kelas ?? "",
      jurusan: initial?.jurusan ?? "",
      alamat: initial?.alamat ?? "",
      tanggalLahir: initial?.tanggalLahir
        ? formatTanggalInput(initial.tanggalLahir)
        : "",
      tahunMasuk: initial?.tahunMasuk ?? new Date().getFullYear(),
      fotoUrl: initial?.fotoUrl ?? "",
    },
  });

  const nisn = watch("nisn");
  const { data: existingByNisn } = useSiswaByNisn(nisn);
  const nisnConflict =
    mode === "create" &&
    !!existingByNisn &&
    existingByNisn.nisn === nisn &&
    nisn.length === 10;

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!FORMAT_FOTO.includes(file.type)) {
      toast.error("Format foto harus JPEG, PNG, atau WebP");
      return;
    }
    if (file.size > MAX_FOTO_SIZE) {
      toast.error("Ukuran foto tidak boleh melebihi 200 KB");
      return;
    }
    const url = URL.createObjectURL(file);
    setFotoPreview(url);
    setValue("fotoUrl", url, { shouldDirty: true });

    // mode edit: upload langsung ke backend, simpan URL hasil server
    if (mode === "edit" && initial) {
      setUploading(true);
      uploadFoto.mutate(
        { id: initial.id, file },
        {
          onSuccess: (res) => {
            setFotoPreview(res.fotoUrl);
            setValue("fotoUrl", res.fotoUrl, { shouldDirty: true });
          },
          onError: () => setFotoPreview(initial.fotoUrl ?? null),
          onSettled: () => setUploading(false),
        }
      );
    }
  };

  const onSubmit = async (values: SiswaFormValues) => {
    if (mode === "create") {
      const fotoUrl = values.fotoUrl || null;
      // di mode create, foto masih berupa blob URL → simpan data dulu, upload menyusul
      createMutation.mutate(
        {
          nama: values.nama,
          nisn: values.nisn,
          jenisKelamin: values.jenisKelamin,
          kelas: values.kelas,
          jurusan: values.jurusan || null,
          alamat: values.alamat || null,
          tanggalLahir: values.tanggalLahir
            ? new Date(values.tanggalLahir).toISOString()
            : null,
          tahunMasuk: values.tahunMasuk,
          fotoUrl: fotoUrl?.startsWith("blob:") ? null : fotoUrl,
        },
        {
          onSuccess: (siswa) => {
            if (fotoUrl?.startsWith("blob:") && fileInputRef.current?.files?.[0]) {
              uploadFoto.mutate({ id: siswa.id, file: fileInputRef.current.files[0] });
            }
            router.push(`/siswa/${siswa.id}`);
          },
        }
      );
    } else if (initial) {
      updateMutation.mutate(
        {
          id: initial.id,
          data: {
            nama: values.nama,
            nisn: values.nisn,
            jenisKelamin: values.jenisKelamin,
            kelas: values.kelas,
            jurusan: values.jurusan || null,
            alamat: values.alamat || null,
            tanggalLahir: values.tanggalLahir
              ? new Date(values.tanggalLahir).toISOString()
              : null,
            tahunMasuk: values.tahunMasuk,
            fotoUrl:
              values.fotoUrl?.startsWith("blob:") || values.fotoUrl === ""
                ? null
                : values.fotoUrl,
          },
        },
        {
          onSuccess: () => router.push(`/siswa/${initial.id}`),
        }
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <div className="border-b border-surface-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-surface-900">Foto Profil</h2>
          <p className="mt-0.5 text-xs text-surface-500">
            Maksimal 200 KB. Format: JPEG, PNG, WebP.
          </p>
        </div>
        <div className="flex items-center gap-4 px-5 py-4">
          <Avatar
            src={fotoPreview}
            alt="Foto profil"
            className="size-16 rounded-full"
          />
          <div className="flex flex-col gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={FORMAT_FOTO.join(",")}
              className="hidden"
              onChange={onFileChange}
            />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                loading={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera className="size-3.5" />
                {fotoPreview ? "Ganti Foto" : "Upload Foto"}
              </Button>
              {fotoPreview && !uploading && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFotoPreview(null);
                    setValue("fotoUrl", "", { shouldDirty: true });
                  }}
                >
                  <Trash2 className="size-3.5" />
                  Hapus
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="border-b border-surface-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-surface-900">
            Data Siswa
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 px-5 py-5 md:grid-cols-2">
          <Field
            label="Nama Lengkap"
            required
            error={errors.nama?.message}
            className="md:col-span-2"
          >
            <Input
              placeholder="Contoh: Budi Santoso"
              {...register("nama")}
              invalid={!!errors.nama}
            />
          </Field>

          <Field
            label="NISN"
            required
            hint="10 digit angka, bersifat unik."
            error={errors.nisn?.message || (nisnConflict ? "NISN sudah terdaftar" : undefined)}
          >
            <Input
              placeholder="0012345678"
              inputMode="numeric"
              maxLength={10}
              {...register("nisn")}
              invalid={!!errors.nisn || nisnConflict}
              disabled={mode === "edit"}
            />
          </Field>

          <Field label="Jenis Kelamin" required error={errors.jenisKelamin?.message}>
            <Select {...register("jenisKelamin")} invalid={!!errors.jenisKelamin}>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </Select>
          </Field>

          <Field label="Kelas" required error={errors.kelas?.message}>
            <Select {...register("kelas")} invalid={!!errors.kelas}>
              <option value="">Pilih kelas...</option>
              {DAFTAR_KELAS.map((k) => (
                <option key={k} value={k}>
                  Kelas {k}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Jurusan" error={errors.jurusan?.message}>
            <Select {...register("jurusan")}>
              <option value="">Tidak ada / Umum</option>
              {DAFTAR_JURUSAN.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Tanggal Lahir"
            error={errors.tanggalLahir?.message}
          >
            <Input
              type="date"
              {...register("tanggalLahir")}
              invalid={!!errors.tanggalLahir}
            />
          </Field>

          <Field label="Tahun Masuk" required error={errors.tahunMasuk?.message}>
            <Input
              type="number"
              placeholder="2023"
              {...register("tahunMasuk", { valueAsNumber: true })}
              invalid={!!errors.tahunMasuk}
            />
          </Field>

          <Field
            label="Alamat"
            error={errors.alamat?.message}
            className="md:col-span-2"
          >
            <Textarea
              rows={3}
              placeholder="Alamat lengkap..."
              {...register("alamat")}
              invalid={!!errors.alamat}
            />
          </Field>
        </div>
      </Card>

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          Batal
        </Button>
        <Button
          type="submit"
          loading={isSubmitting || createMutation.isPending || updateMutation.isPending || uploading}
          disabled={nisnConflict || uploading}
        >
          {mode === "create" ? "Simpan Siswa" : "Simpan Perubahan"}
        </Button>
      </div>
    </form>
  );
}
