import type { Metadata } from "next";

import { AboutIntro } from "@/components/landing/about-intro";
import { DiasporaCta } from "@/components/landing/diaspora-cta";
import { ManagementCards } from "@/components/landing/management-cards";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { OrganizationJsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/lib/seo";

const aboutDescription =
  "Meet the Ngaris Construction leadership — verifying contractors, selecting with clients, and managing Zimbabwe projects for diaspora and local owners.";

export const metadata: Metadata = {
  title: "About us",
  description: aboutDescription,
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: `About us · ${siteConfig.name}`,
    description: aboutDescription,
    url: "/about",
  },
  twitter: {
    title: `About us · ${siteConfig.name}`,
    description: aboutDescription,
  },
};

export default function AboutPage() {
  return (
    <>
      <OrganizationJsonLd />
      <SiteHeader />
      <main>
        <AboutIntro />
        <ManagementCards />
        <div className="bg-[#F4F7FA]">
          <DiasporaCta />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
