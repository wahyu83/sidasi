"use client";

import { useMemo, useRef, useState } from "react";
import Papa from "papaparse";
import { Download, FileUp, Upload, X } from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  PageHeader,
  Select,
  StatusBadge,
  Table,
} from "@/components/ui";
import type { Column } from "@/components/ui";
import { useImportCsv } from "@/hooks";
import type { CreateSiswaInput } from "@/hooks";

interface BarisPreview {
  rowNumber: number;
  nama: string;
  nisn: string;
  jenisKelamin: string;
  kelas: string;
  jurusan: string;
  alamat: string;
  tanggalLahir: string;
  tahunMasuk: string;
  error?: string;
}

const HEADERS = [
  "nama",
  "nisn",
  "jenis_kelamin",
  "kelas",
  "jurusan",
  "alamat",
  "tanggal_lahir",
  "tahun_masuk",
];

const TEMPLATE_CSV = `${HEADERS.join(",")}\nBudi Santoso,0012345678,L,10,RPL,Jl. Merdeka No. 1,2008-01-15,2023\nAni Rahayu,0012345679,P,10,TKJ,Jl. Melati No. 2,2008-03-22,2023`;

export default function ImporCsvPage() {
  const importCsv = useImportCsv();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<BarisPreview[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [mode, setMode] = useState<"TAMBAH" | "UPDATE" | "CAMPURAN">("TAMBAH");
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{
    sukses: number;
    gagal: number;
    pesan: string[];
  } | null>(null);

  const validCount = useMemo(() => rows.filter((r) => !r.error).length, [rows]);

  const downloadTemplate = () => {
    const blob = new Blob([TEMPLATE_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template_siswa.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast.error("File harus berformat CSV");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran file CSV maksimal 5 MB");
      return;
    }

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const parsed = res.data;
        if (parsed.length === 0) {
          toast.error("File CSV kosong");
          return;
        }

        const headerOk = HEADERS.every((h) => h in parsed[0]);
        if (!headerOk) {
          toast.error("Header CSV tidak sesuai template");
          setRows([]);
          setFileName("");
          return;
        }

        const preview: BarisPreview[] = parsed.map((row, idx) => {
          const nisn = (row.nisn ?? "").trim();
          const nama = (row.nama ?? "").trim();
          const error = !/^\d{10}$/.test(nisn)
            ? "NISN harus 10 digit"
            : nama.length < 3
              ? "Nama minimal 3 karakter"
              : undefined;
          return {
            rowNumber: idx + 2,
            nama,
            nisn,
            jenisKelamin: (row.jenis_kelamin ?? "").toUpperCase(),
            kelas: (row.kelas ?? "").trim(),
            jurusan: (row.jurusan ?? "").trim(),
            alamat: (row.alamat ?? "").trim(),
            tanggalLahir: (row.tanggal_lahir ?? "").trim(),
            tahunMasuk: (row.tahun_masuk ?? "").trim(),
            error,
          };
        });

        setRows(preview);
        setFileName(file.name);
        setResult(null);
      },
    });
  };

  const runImport = async () => {
    setImporting(true);

    const payload: CreateSiswaInput[] = rows
      .filter((r) => !r.error)
      .map((r) => ({
        nama: r.nama,
        nisn: r.nisn,
        jenisKelamin: r.jenisKelamin === "P" ? ("P" as const) : ("L" as const),
        kelas: r.kelas || "10",
        jurusan: r.jurusan || null,
        alamat: r.alamat || null,
        tanggalLahir: r.tanggalLahir
          ? new Date(r.tanggalLahir).toISOString()
          : null,
        tahunMasuk: Number(r.tahunMasuk) || new Date().getFullYear(),
        fotoUrl: null,
      }));

    importCsv.mutate(
      { rows: payload, mode },
      {
        onSuccess: (res) => {
          setResult({
            sukses: res.sukses,
            gagal: res.gagal,
            pesan: res.pesan,
          });
          toast.success("Impor CSV selesai diproses");
        },
        onError: (err: Error) => {
          toast.error(err.message);
          setResult({
            sukses: 0,
            gagal: payload.length,
            pesan: [err.message],
          });
        },
        onSettled: () => setImporting(false),
      }
    );
  };

  const resetAll = () => {
    setRows([]);
    setFileName("");
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const columns: Column<BarisPreview>[] = [
    {
      key: "row",
      header: "#",
      cell: (r) => (
        <span className="text-xs text-surface-500">{r.rowNumber}</span>
      ),
    },
    { key: "nama", header: "Nama", cell: (r) => <span className="font-medium text-surface-800">{r.nama}</span> },
    {
      key: "nisn",
      header: "NISN",
      cell: (r) => <span className="font-mono text-xs text-surface-600">{r.nisn}</span>,
    },
    {
      key: "kelas",
      header: "Kelas",
      cell: (r) => <span className="text-sm text-surface-600">{r.kelas}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (r) =>
        r.error ? (
          <span className="text-xs font-medium text-red-600">{r.error}</span>
        ) : (
          <StatusBadge status="AKTIF" />
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Impor Data CSV"
        description="Impor data siswa secara massal menggunakan file CSV."
        action={
          <Button variant="outline" onClick={downloadTemplate}>
            <Download className="size-4" />
            Unduh Template
          </Button>
        }
      />

      {rows.length === 0 ? (
        <Card>
          <CardBody className="flex flex-col items-center gap-4 px-6 py-14 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
              <FileUp className="size-7" />
            </div>
            <div>
              <p className="text-sm font-semibold text-surface-800">
                Upload file CSV
              </p>
              <p className="mt-1 max-w-sm text-sm text-surface-500">
                Gunakan template yang disediakan. Format: nama, nisn,
                jenis_kelamin, kelas, jurusan, alamat, tanggal_lahir,
                tahun_masuk. Maksimal 5 MB.
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={onFile}
            />
            <Button size="lg" onClick={() => fileInputRef.current?.click()}>
              <Upload className="size-4" />
              Pilih File CSV
            </Button>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Preview Data"
              description={`File: ${fileName} — ${rows.length} baris terdeteksi, ${validCount} valid.`}
              action={
                <Button variant="ghost" size="sm" onClick={resetAll}>
                  <X className="size-3.5" />
                  Ganti File
                </Button>
              }
            />
            <Table
              columns={columns}
              data={rows.slice(0, 50)}
              rowKey={(r) => String(r.rowNumber)}
              empty={<EmptyState title="Tidak ada data" />}
            />
            {rows.length > 50 && (
              <p className="border-t border-surface-100 px-4 py-2 text-xs text-surface-500">
                Menampilkan 50 baris pertama dari {rows.length} baris.
              </p>
            )}
          </Card>

          <Card>
            <CardHeader
              title="Konfigurasi Impor"
              description="Pilih mode impor sesuai kebutuhan."
            />
            <CardBody className="flex flex-wrap items-end gap-4">
              <div className="w-56">
                <label className="mb-1.5 block text-sm font-medium text-surface-700">
                  Mode Impor
                </label>
                <Select
                  value={mode}
                  onChange={(e) =>
                    setMode(e.target.value as typeof mode)
                  }
                >
                  <option value="TAMBAH">Tambah (lewati yang sudah ada)</option>
                  <option value="UPDATE">Update (perbarui yang sudah ada)</option>
                  <option value="CAMPURAN">Campuran (tambah + update)</option>
                </Select>
              </div>
              <Button
                size="lg"
                loading={importing}
                disabled={validCount === 0}
                onClick={runImport}
              >
                <Upload className="size-4" />
                Proses Impor ({validCount} baris)
              </Button>
            </CardBody>
          </Card>

          {result && (
            <Card
              className={
                result.gagal === 0
                  ? "border-emerald-200 bg-emerald-50/60"
                  : "border-amber-200 bg-amber-50/60"
              }
            >
              <CardBody>
                <p className="text-sm font-semibold text-surface-900">
                  Ringkasan Impor
                </p>
                <p className="mt-1 text-sm text-surface-700">
                  {result.sukses} baris berhasil diproses • {result.gagal}{" "}
                  baris gagal
                </p>
                {result.pesan.length > 0 && (
                  <ul className="mt-3 list-inside list-disc space-y-1 text-xs text-surface-600">
                    {result.pesan.slice(0, 10).map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                    {result.pesan.length > 10 && (
                      <li>... dan {result.pesan.length - 10} lainnya</li>
                    )}
                  </ul>
                )}
              </CardBody>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
