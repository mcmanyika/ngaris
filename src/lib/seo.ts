export const siteConfig = {
  name: "Ngaris Construction",
  shortName: "Ngaris",
  tagline: "Build in Zimbabwe. Manage from Anywhere.",
  description:
    "Ngaris Construction helps diaspora and local clients identify verified contractors in Zimbabwe, select the right team together, and manage construction and property projects from anywhere.",
  locale: "en_ZW",
  keywords: [
    "Ngaris Construction",
    "Zimbabwe construction",
    "diaspora building Zimbabwe",
    "verified contractors Zimbabwe",
    "project management Zimbabwe",
    "Harare contractors",
    "build in Zimbabwe from abroad",
  ],
} as const;

export function getSiteUrl() {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
  return raw.replace(/\/$/, "");
}

export function absoluteUrl(path = "/") {
  const base = getSiteUrl();
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Keep auth portals and dashboards out of search indexes. */
export const noIndexRobots = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
} as const;
