"use client";

import { Cpu, Handshake, Landmark, Scale } from "lucide-react";
import { useState } from "react";

import { Reveal } from "@/components/landing/reveal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const management = [
  {
    icon: Scale,
    name: "Jacob Ngarivhume",
    role: "Chairperson",
    initials: "JN",
    twitter: "jngarivhume" as string | null,
    profile:
      "Jacob Ngarivhume is Chairperson of Ngaris Construction, providing governance and strategic direction for the organisation’s work with diaspora and local clients. He champions accountable contractor verification, transparent decision-making, and trusted oversight so Zimbabwe projects are delivered with integrity from first consultation through handover.",
  },
  {
    icon: Handshake,
    name: "Amon Chengedzeni",
    role: "Negotiator",
    initials: "AC",
    twitter: null as string | null,
    profile:
      "Amon Chengedzeni is Negotiator at Ngaris Construction, bridging clients and verified contractors to secure clear, fair terms on scope, timelines, and commercial arrangements. He helps owners reach aligned agreements that protect project outcomes while keeping delivery practical on the ground in Zimbabwe.",
  },
  {
    icon: Landmark,
    name: "Peter Chengedzeni",
    role: "Accountant and Minute Secretary",
    initials: "PC",
    twitter: null as string | null,
    profile:
      "Peter Chengedzeni serves as Accountant and Minute Secretary at Ngaris Construction, maintaining financial controls and formal records across client engagements. He tracks budgets, payments, and board documentation so spend stays transparent and governance decisions are accurately captured for clients and the leadership team.",
  },
  {
    icon: Cpu,
    name: "Partson Manyika",
    role: "IT Specialist",
    initials: "PM",
    twitter: "manyikapartson" as string | null,
    profile:
      "Partson Manyika is the IT Specialist at Ngaris Construction, where he designs and maintains the digital systems that connect diaspora and local clients with verified contractors across Zimbabwe. He focuses on secure project workflows, contractor verification tooling, and clear progress visibility so owners can oversee builds from anywhere with confidence.",
  },
];

type Person = (typeof management)[number];

export function ManagementCards() {
  const [selected, setSelected] = useState<Person | null>(null);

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
              <article
                className="feature-card flex h-full cursor-pointer flex-col p-5 transition-shadow hover:shadow-md sm:p-6"
                onClick={() => setSelected(person)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelected(person);
                  }
                }}
                role="button"
                tabIndex={0}
              >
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
                <p className="mt-3 text-[12px] font-medium text-[#032842]/45">
                  View profile
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="gap-0 overflow-hidden border-[#032842]/10 bg-white p-0 sm:max-w-lg">
          {selected ? (
            <>
              <DialogHeader className="gap-2 border-b border-[#032842]/8 px-5 py-5 pr-12 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#032842] text-sm font-semibold tracking-wide text-white">
                    {selected.initials}
                  </div>
                  <div>
                    <DialogTitle className="text-xl font-semibold text-[#032842]">
                      {selected.name}
                    </DialogTitle>
                    <DialogDescription className="text-[#EDB254]">
                      {selected.role}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <div className="space-y-4 px-5 py-5 sm:px-6">
                <p className="text-sm leading-relaxed text-[#032842]/70">
                  {selected.profile}
                </p>
                {selected.twitter ? (
                  <a
                    href={`https://x.com/${selected.twitter}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex text-sm font-medium text-[#032842] underline-offset-2 hover:underline"
                  >
                    @{selected.twitter}
                  </a>
                ) : null}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
