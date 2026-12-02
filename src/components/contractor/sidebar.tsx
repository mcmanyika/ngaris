"use client";

import { FileText, FolderKanban, Home, Library, UserRound } from "lucide-react";

import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/sidebar";

const items: DashboardNavItem[] = [
  { href: "/contractor", label: "Home", icon: Home, exact: true },
  { href: "/contractor/projects", label: "Projects", icon: FolderKanban },
  { href: "/contractor/documents", label: "Documents", icon: FileText },
  { href: "/contractor/resources", label: "Resources", icon: Library },
  { href: "/contractor/profile", label: "Profile", icon: UserRound },
];

export function ContractorShell({
  email,
  children,
}: {
  email: string | null;
  children: React.ReactNode;
}) {
  return (
    <DashboardShell
      email={email}
      homeHref="/contractor"
      logoutRedirect="/contractor/login"
      items={items}
    >
      {children}
    </DashboardShell>
  );
}
