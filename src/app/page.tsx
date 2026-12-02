import type { Metadata } from "next";

import { CoreFeatures } from "@/components/landing/core-features";
import { DiasporaCta } from "@/components/landing/diaspora-cta";
import { Hero } from "@/components/landing/hero";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { VerifiedContractors } from "@/components/landing/verified-contractors";
import {
  OrganizationJsonLd,
  WebsiteJsonLd,
} from "@/components/seo/json-ld";
import { siteConfig } from "@/lib/seo";

export const instant = false;

export const metadata: Metadata = {
  title: {
    absolute: `${siteConfig.name} — ${siteConfig.tagline}`,
  },
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    url: "/",
  },
};

export default function HomePage() {
  return (
    <>
      <OrganizationJsonLd />
      <WebsiteJsonLd />
      <SiteHeader />
      <main>
        <Hero />
        <CoreFeatures />
        <VerifiedContractors />
        <DiasporaCta />
      </main>
      <SiteFooter />
    </>
  );
}
