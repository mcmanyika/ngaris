"use client";

import { FileText, FolderKanban, Home, Library, UserRound } from "lucide-react";

import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/sidebar";

const fullItems: DashboardNavItem[] = [
  { href: "/contractor", label: "Home", icon: Home, exact: true },
  { href: "/contractor/projects", label: "Projects", icon: FolderKanban },
  { href: "/contractor/documents", label: "Documents", icon: FileText },
  { href: "/contractor/resources", label: "Resources", icon: Library },
  { href: "/contractor/profile", label: "Profile", icon: UserRound },
];

const onboardingItems: DashboardNavItem[] = [
  { href: "/contractor/profile", label: "Profile", icon: UserRound },
];

export function ContractorShell({
  email,
  children,
  documentsComplete = true,
}: {
  email: string | null;
  children: React.ReactNode;
  documentsComplete?: boolean;
}) {
  return (
    <DashboardShell
      email={email}
      homeHref={documentsComplete ? "/contractor" : "/contractor/profile"}
      logoutRedirect="/contractor/login"
      items={documentsComplete ? fullItems : onboardingItems}
    >
      {children}
    </DashboardShell>
  );
}
