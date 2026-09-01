"use client";

import { useEffect } from "react";

/** Daftarkan service worker (hanya di production). */
export function PwaRegister() {
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }
    navigator.serviceWorker
      .register("/sw.js")
      .catch((err) => console.error("SW registration gagal:", err));
  }, []);

  return null;
}
