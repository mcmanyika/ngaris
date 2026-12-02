import { z } from "zod";

export const providerDocumentCategories = [
  "tax_clearance",
  "business_registration",
  "insurance",
  "national_id",
  "trade_license",
  "other",
] as const;

export type ProviderDocumentCategory =
  (typeof providerDocumentCategories)[number];

export const providerDocumentCategoryLabels: Record<
  ProviderDocumentCategory,
  string
> = {
  tax_clearance: "Tax clearance",
  business_registration: "Business registration",
  insurance: "Insurance",
  national_id: "National ID / passport",
  trade_license: "Trade license",
  other: "Other",
};

/** Required before a contractor can use the dashboard. */
export const requiredProviderDocumentCategories = [
  "tax_clearance",
  "business_registration",
  "insurance",
  "national_id",
  "trade_license",
] as const satisfies readonly ProviderDocumentCategory[];

export type RequiredProviderDocumentCategory =
  (typeof requiredProviderDocumentCategories)[number];

export const providerDocumentMetaSchema = z.object({
  title: z.string().trim().min(2, "Enter a title.").max(160),
  category: z.enum(providerDocumentCategories),
});

export type ProviderDocumentMetaInput = z.infer<
  typeof providerDocumentMetaSchema
>;
