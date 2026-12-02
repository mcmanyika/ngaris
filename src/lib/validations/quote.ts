import { z } from "zod";

export const quoteStatuses = [
  "draft",
  "sent",
  "accepted",
  "declined",
  "withdrawn",
] as const;

export type QuoteStatus = (typeof quoteStatuses)[number];

export const quoteStatusLabels: Record<QuoteStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  accepted: "Accepted",
  declined: "Declined",
  withdrawn: "Withdrawn",
};

export const quoteCurrencies = ["USD", "ZiG"] as const;

export type QuoteCurrency = (typeof quoteCurrencies)[number];

export const quoteLineItemSchema = z.object({
  description: z.string().trim().min(1, "Enter a line item.").max(200),
  quantity: z.coerce.number().positive("Quantity must be greater than 0").max(1_000_000),
  unitAmount: z.coerce
    .number()
    .min(0, "Amount cannot be negative.")
    .max(100_000_000),
});

export type QuoteLineItemInput = z.infer<typeof quoteLineItemSchema>;

export const quoteCreateSchema = z.object({
  title: z.string().trim().min(2, "Enter a title.").max(160),
  summary: z.string().trim().max(1000).optional().default(""),
  clientUid: z.string().trim().min(1, "Select a client."),
  projectId: z.string().trim().optional().default(""),
  currency: z.enum(quoteCurrencies).default("USD"),
  validUntil: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (value) => !value || !Number.isNaN(Date.parse(value)),
      "Enter a valid date.",
    ),
  notes: z.string().trim().max(4000).optional().default(""),
  lineItems: z
    .array(quoteLineItemSchema)
    .min(1, "Add at least one line item.")
    .max(40),
  sendNow: z.boolean().optional().default(true),
});

export type QuoteCreateInput = z.infer<typeof quoteCreateSchema>;

export const quoteRespondSchema = z.object({
  decision: z.enum(["accepted", "declined"]),
  note: z.string().trim().max(1000).optional().default(""),
});

export type QuoteRespondInput = z.infer<typeof quoteRespondSchema>;

/** Convert major currency units to integer cents. */
export function toCents(amount: number) {
  return Math.round(amount * 100);
}

export function fromCents(cents: number) {
  return cents / 100;
}

export function formatMoney(cents: number, currency: QuoteCurrency) {
  const amount = fromCents(cents).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${currency} ${amount}`;
}
