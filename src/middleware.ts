import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

const PUBLIC_PATHS = ["/", "/login", "/publik", "/_next", "/favicon.ico"];
const PUBLIC_API_PREFIXES = ["/api/publik", "/api/auth"];
const ADMIN_API_PREFIXES = ["/api/siswa", "/api/alumni", "/api/ringkasan"];
const ADMIN_PAGES = ["/dashboard", "/siswa", "/impor", "/kenaikan-kelas", "/alumni"];

function isPublic(pathname: string): boolean {
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return true;
  }
  if (pathname.startsWith("/api/")) {
    return PUBLIC_API_PREFIXES.some((p) => pathname.startsWith(p));
  }
  return false;
}

function isAdminApi(pathname: string): boolean {
  return ADMIN_API_PREFIXES.some((p) => pathname.startsWith(p));
}

function isAdminPage(pathname: string): boolean {
  return ADMIN_PAGES.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (isPublic(pathname)) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  // API admin tanpa session -> 401
  if (isAdminApi(pathname)) {
    if (!session) {
      return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
    }
    return NextResponse.next();
  }

  // Halaman admin tanpa session -> redirect ke /login
  if (isAdminPage(pathname)) {
    if (!session) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // API routes
    "/api/:path*",
    // halaman admin
    "/dashboard/:path*",
    "/siswa/:path*",
    "/impor/:path*",
    "/kenaikan-kelas/:path*",
    "/alumni/:path*",
  ],
};
