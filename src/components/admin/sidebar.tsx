"use client";

import {
  Building2,
  FileText,
  FolderKanban,
  Home,
  Inbox,
  Library,
  Receipt,
  Users,
} from "lucide-react";

import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/sidebar";

const items: DashboardNavItem[] = [
  { href: "/admin", label: "Home", icon: Home, exact: true },
  { href: "/admin/leads", label: "Leads", icon: Inbox },
  { href: "/admin/providers", label: "Contractors", icon: Building2 },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/quotes", label: "Quotes", icon: Receipt },
  { href: "/admin/documents", label: "Documents", icon: FileText },
  { href: "/admin/resources", label: "Resources", icon: Library },
  { href: "/admin/users", label: "Users", icon: Users },
];

export function AdminShell({
  email,
  children,
}: {
  email: string | null;
  isAdmin?: boolean;
  children: React.ReactNode;
}) {
  return (
    <DashboardShell
      email={email}
      homeHref="/admin"
      logoutRedirect="/admin/login"
      items={items}
    >
      {children}
    </DashboardShell>
  );
}
