"use client";

import { Reveal } from "@/components/landing/reveal";

const features = [
  {
    title: "Verified Contractors",
    description: "Vetted contractors and trades you can trust.",
  },
  {
    title: "Select Together",
    description: "Shortlist options and decide with your team.",
  },
  {
    title: "Project Management",
    description: "Schedules, site coordination, and delivery.",
  },
  {
    title: "Client Oversight",
    description: "Approvals, spend, and updates — clear from abroad.",
  },
];

export function CoreFeatures() {
  return (
    <section id="features" className="scroll-mt-20 bg-[#EEF2F6] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-10 sm:text-center">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#EDB254] uppercase">
            How it works
          </p>
          <h2 className="mt-3 text-[clamp(1.15rem,4.2vw,2.15rem)] font-bold tracking-tight text-[#032842] whitespace-nowrap">
            Find the right team. We manage the rest.
          </h2>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delayMs={index * 80}>
              <article className="feature-card h-full p-5 sm:p-6">
                <h3 className="text-base font-bold tracking-tight text-[#032842]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#032842]/50">
                  {feature.description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
