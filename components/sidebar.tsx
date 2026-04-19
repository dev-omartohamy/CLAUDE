"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  CalendarDays,
  Layers,
  ClipboardList,
  FileText,
  Pencil,
  type LucideIcon,
} from "lucide-react";

type NavItem = { href: string; label: string; icon: LucideIcon };

const NAV: Record<string, NavItem[]> = {
  admin: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/students", label: "Students", icon: Users },
    { href: "/admin/professors", label: "Professors", icon: GraduationCap },
    { href: "/admin/departments", label: "Departments", icon: Building2 },
    { href: "/admin/courses", label: "Courses", icon: BookOpen },
    { href: "/admin/semesters", label: "Semesters", icon: CalendarDays },
    { href: "/admin/sections", label: "Sections", icon: Layers },
  ],
  professor: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/professor/sections", label: "My Sections", icon: Layers },
  ],
  student: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/student/register", label: "Register", icon: ClipboardList },
    { href: "/student/enrollments", label: "My Enrollments", icon: Pencil },
    { href: "/student/transcript", label: "Transcript", icon: FileText },
  ],
};

export function Sidebar({ role }: { role: "admin" | "professor" | "student" }) {
  const pathname = usePathname();
  const items = NAV[role];
  return (
    <aside className="w-60 shrink-0 border-r bg-card no-print">
      <div className="h-14 flex items-center gap-2 px-4 border-b">
        <GraduationCap className="h-6 w-6 text-primary" />
        <span className="font-bold">CHMS</span>
      </div>
      <nav className="p-2 space-y-1">
        {items.map((it) => {
          const active = pathname === it.href || pathname.startsWith(it.href + "/");
          const Icon = it.icon;
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {it.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
