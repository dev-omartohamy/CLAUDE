import { requireUser } from "@/lib/rbac";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="flex h-screen">
      <Sidebar role={user.role} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar name={user.name ?? "User"} role={user.role} />
        <main className="flex-1 overflow-auto p-6 print-container">{children}</main>
      </div>
    </div>
  );
}
