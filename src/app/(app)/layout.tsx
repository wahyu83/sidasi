import { AppShell } from "@/components/layout";

export default function RootPage({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
