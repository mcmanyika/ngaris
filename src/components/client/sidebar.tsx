"use client";

import { FolderKanban, Home, UserRound } from "lucide-react";

import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/sidebar";

const items: DashboardNavItem[] = [
  { href: "/client", label: "Home", icon: Home, exact: true },
  { href: "/client/projects", label: "Projects", icon: FolderKanban },
  { href: "/client/profile", label: "Profile", icon: UserRound },
];

export function ClientShell({
  email,
  children,
}: {
  email: string | null;
  children: React.ReactNode;
}) {
  return (
    <DashboardShell
      email={email}
      homeHref="/client"
      logoutRedirect="/client/login"
      items={items}
    >
      {children}
    </DashboardShell>
  );
}
