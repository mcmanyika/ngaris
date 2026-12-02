"use client";

import { Cpu, Handshake, Landmark, Scale } from "lucide-react";

import { Reveal } from "@/components/landing/reveal";

const management = [
  {
    icon: Scale,
    name: "Jacob Ngarivhume",
    role: "Chairperson",
    initials: "JN",
    twitter: "jngarivhume",
  },
  {
    icon: Handshake,
    name: "Amon Chengedzeni",
    role: "Negotiator",
    initials: "AC",
    twitter: null,
  },
  {
    icon: Landmark,
    name: "Peter Chengedzeni",
    role: "Accountant and Minute Secretary",
    initials: "PC",
    twitter: null,
  },
  {
    icon: Cpu,
    name: "Partson Manyika",
    role: "IT Specialist",
    initials: "PM",
    twitter: "manyikapartson",
  },
];

export function ManagementCards() {
  return (
    <section className="bg-[#F4F7FA] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-10 max-w-xl">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#EDB254] uppercase">
            Leadership
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#032842]">
            Management
          </h2>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {management.map((person, index) => (
            <Reveal key={person.name} delayMs={index * 60}>
              <article className="feature-card flex h-full flex-col p-5 sm:p-6">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#032842] text-sm font-semibold tracking-wide text-white">
                    {person.initials}
                  </div>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#032842]/[0.04] text-[#032842]/55">
                    <person.icon className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                </div>
                <h3 className="text-[15px] font-semibold tracking-tight text-[#032842]">
                  {person.name}
                </h3>
                <p className="mt-1 text-[13px] leading-snug text-[#EDB254]">
                  {person.role}
                </p>
                {person.twitter ? (
                  <a
                    href={`https://x.com/${person.twitter}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 text-[13px] font-medium text-[#032842]/55 transition-colors hover:text-[#032842]"
                  >
                    @{person.twitter}
                  </a>
                ) : null}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
