import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export interface AuthUser {
  id: string;
  username: string;
  nama: string;
  role: string;
}

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: AuthUser;
}) {
  return (
    <div className="min-h-screen">
      <Sidebar user={user} />
      <div className="lg:pl-64">
        <Topbar user={user} />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
