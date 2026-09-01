"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, Lock, LogIn, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      toast.error("Username dan password wajib diisi");
      return;
    }

    setLoading(true);
    // Autentikasi penuh belum tersedia (roadmap PRD).
    // Simulasi login: username "admin" dan password apa pun yang tidak kosong.
    setTimeout(() => {
      setLoading(false);
      if (username.trim().toLowerCase() === "admin") {
        toast.success("Login berhasil");
        router.push("/dashboard");
      } else {
        toast.error("Username atau password salah");
      }
    }, 600);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-50 px-4">
      <Link href="/" className="mb-8 flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm">
          <GraduationCap className="size-6" />
        </div>
        <div className="leading-tight">
          <p className="text-base font-bold tracking-tight text-surface-900">
            SIDASI
          </p>
          <p className="text-xs text-surface-500">
            Sistem Informasi Data Siswa
          </p>
        </div>
      </Link>

      <div className="w-full max-w-sm rounded-2xl border border-surface-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <Lock className="size-6" />
          </div>
          <h1 className="mt-3 text-lg font-bold text-surface-900">
            Masuk ke Sistem
          </h1>
          <p className="mt-1 text-sm text-surface-500">
            Khusus admin dan staf sekolah.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-surface-700">
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-surface-400" />
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                className="h-11 w-full rounded-lg border border-surface-300 bg-white pl-10 pr-3 text-sm text-surface-900 placeholder:text-surface-500 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-surface-700">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-surface-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="h-11 w-full rounded-lg border border-surface-300 bg-white pl-10 pr-3 text-sm text-surface-900 placeholder:text-surface-500 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" loading={loading}>
            <LogIn className="size-4" />
            Masuk
          </Button>
        </form>
      </div>

      <p className="mt-6 text-xs text-surface-500">
        Ingin melihat data siswa?{" "}
        <Link
          href="/"
          className="font-semibold text-primary-600 hover:text-primary-700 hover:underline"
        >
          Kembali ke halaman publik
        </Link>
      </p>
    </div>
  );
}
