import { z } from "zod";

export const documentCategories = [
  "plan",
  "contract",
  "photo",
  "report",
  "invoice",
  "other",
] as const;

export type DocumentCategory = (typeof documentCategories)[number];

export const documentCategoryLabels: Record<DocumentCategory, string> = {
  plan: "Plan",
  contract: "Contract",
  photo: "Photo",
  report: "Report",
  invoice: "Invoice",
  other: "Other",
};

export const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
] as const;

export type AllowedDocumentMimeType =
  (typeof ALLOWED_DOCUMENT_MIME_TYPES)[number];

export const projectDocumentMetaSchema = z.object({
  title: z.string().trim().min(2, "Enter a title.").max(160),
  category: z.enum(documentCategories),
});

export type ProjectDocumentMetaInput = z.infer<typeof projectDocumentMetaSchema>;

export function isAllowedDocumentMimeType(
  value: string,
): value is AllowedDocumentMimeType {
  return (ALLOWED_DOCUMENT_MIME_TYPES as readonly string[]).includes(value);
}
