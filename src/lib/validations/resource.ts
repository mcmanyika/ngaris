import { z } from "zod";

export const resourceCategories = [
  "guide",
  "template",
  "checklist",
  "policy",
  "other",
] as const;

export type ResourceCategory = (typeof resourceCategories)[number];

export const resourceCategoryLabels: Record<ResourceCategory, string> = {
  guide: "Guide",
  template: "Template",
  checklist: "Checklist",
  policy: "Policy",
  other: "Other",
};

export const resourceVisibilities = ["portal"] as const;

export type ResourceVisibility = (typeof resourceVisibilities)[number];

export const resourceCreateSchema = z.object({
  title: z.string().trim().min(2, "Enter a title.").max(160),
  summary: z.string().trim().max(500),
  category: z.enum(resourceCategories),
  published: z.boolean().optional().default(false),
});

export type ResourceCreateInput = z.infer<typeof resourceCreateSchema>;

export const resourceUpdateSchema = z.object({
  title: z.string().trim().min(2, "Enter a title.").max(160).optional(),
  summary: z.string().trim().max(500).optional(),
  category: z.enum(resourceCategories).optional(),
  published: z.boolean().optional(),
});

export type ResourceUpdateInput = z.infer<typeof resourceUpdateSchema>;
