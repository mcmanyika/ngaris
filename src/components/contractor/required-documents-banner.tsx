"use client";

import { Check } from "lucide-react";
import Link from "next/link";

import {
  providerDocumentCategoryLabels,
  requiredProviderDocumentCategories,
  type RequiredProviderDocumentCategory,
} from "@/lib/validations/provider-document";

export function RequiredDocumentsBanner({
  missing,
  complete,
}: {
  missing: RequiredProviderDocumentCategory[];
  complete: boolean;
}) {
  const total = requiredProviderDocumentCategories.length;
  const done = total - missing.length;
  const percent = Math.round((done / total) * 100);
  const missingSet = new Set(missing);

  if (complete) {
    return (
      <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-emerald-900">
            Supporting documents complete
          </p>
          <span className="text-xs font-medium text-emerald-800">
            {done}/{total}
          </span>
        </div>
        <div
          className="h-2.5 overflow-hidden rounded-full bg-emerald-200/70"
          role="progressbar"
          aria-valuenow={100}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Supporting documents progress"
        >
          <div className="h-full w-full rounded-full bg-emerald-600" />
        </div>
        <p className="text-sm text-emerald-900">
          <Link
            href="/contractor"
            className="font-semibold underline-offset-2 hover:underline"
          >
            Continue to dashboard
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl border border-[#EDB254]/45 bg-[#FFF8EC] px-4 py-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#032842]">
            Upload supporting documents to continue
          </h2>
          <p className="mt-1 text-sm text-[#032842]/65">
            Before you can use the contractor dashboard, upload each required
            document below.
          </p>
        </div>
        <p className="text-sm font-semibold text-[#032842]">
          {done}/{total} · {percent}%
        </p>
      </div>

      <div
        className="h-2.5 overflow-hidden rounded-full bg-[#032842]/10"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Supporting documents progress"
      >
        <div
          className="h-full rounded-full bg-[#EDB254] transition-[width] duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      <ul className="grid gap-1.5 sm:grid-cols-2">
        {requiredProviderDocumentCategories.map((category) => {
          const uploaded = !missingSet.has(category);
          return (
            <li
              key={category}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                uploaded
                  ? "bg-emerald-100/80 text-emerald-900"
                  : "bg-white/80 text-[#032842]"
              }`}
            >
              <span
                className={`inline-flex h-5 w-5 items-center justify-center rounded-full ${
                  uploaded
                    ? "bg-emerald-600 text-white"
                    : "border border-[#032842]/20 text-transparent"
                }`}
                aria-hidden
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              {providerDocumentCategoryLabels[category]}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
