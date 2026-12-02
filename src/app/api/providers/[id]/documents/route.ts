import { NextResponse } from "next/server";

import {
  canAccessProviderDocuments,
  canUploadProviderDocuments,
} from "@/lib/documents/provider-access";
import {
  createProviderDocument,
  listProviderDocumentsByProviderId,
} from "@/lib/firebase/provider-documents";
import { getProviderById } from "@/lib/firebase/providers";
import { getSessionContext } from "@/lib/firebase/session-context";
import {
  isAllowedDocumentMimeType,
  MAX_DOCUMENT_BYTES,
} from "@/lib/validations/document";
import { providerDocumentMetaSchema } from "@/lib/validations/provider-document";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSessionContext();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const provider = await getProviderById(id);
  if (!provider) {
    return NextResponse.json({ error: "Provider not found." }, { status: 404 });
  }

  if (!canAccessProviderDocuments(session, provider)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const documents = await listProviderDocumentsByProviderId(id);
  const canUpload = canUploadProviderDocuments(session, provider);

  return NextResponse.json({
    canUpload,
    documents: documents.map((doc) => ({
      id: doc.id,
      providerId: doc.providerId,
      title: doc.title,
      category: doc.category,
      fileName: doc.fileName,
      contentType: doc.contentType,
      sizeBytes: doc.sizeBytes,
      uploadedByUid: doc.uploadedByUid,
      uploadedByName: doc.uploadedByName,
      createdAt: doc.createdAt?.toMillis?.() ?? null,
      canDelete:
        session.isStaff || doc.uploadedByUid === session.user.uid,
    })),
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSessionContext();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const provider = await getProviderById(id);
  if (!provider) {
    return NextResponse.json({ error: "Provider not found." }, { status: 404 });
  }

  if (!canUploadProviderDocuments(session, provider)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }

  const parsed = providerDocumentMetaSchema.safeParse({
    title: String(form.get("title") ?? ""),
    category: String(form.get("category") ?? ""),
  });
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a file." }, { status: 400 });
  }

  if (file.size <= 0 || file.size > MAX_DOCUMENT_BYTES) {
    return NextResponse.json(
      { error: "File must be between 1 byte and 20 MB." },
      { status: 400 },
    );
  }

  const contentType = file.type || "application/octet-stream";
  if (!isAllowedDocumentMimeType(contentType)) {
    return NextResponse.json(
      {
        error:
          "Unsupported file type. Use PDF, images, Word, Excel, or plain text.",
      },
      { status: 400 },
    );
  }

  const uploaderName =
    session.profile?.fullName?.trim() ||
    session.user.email ||
    "User";

  try {
    const created = await createProviderDocument({
      providerId: id,
      title: parsed.data.title,
      category: parsed.data.category,
      fileName: file.name || "document",
      contentType,
      sizeBytes: file.size,
      buffer: Buffer.from(await file.arrayBuffer()),
      uploadedByUid: session.user.uid,
      uploadedByName: uploaderName,
    });

    return NextResponse.json({ ok: true, id: created.id });
  } catch (error) {
    console.error("[api/providers/id/documents] upload failed", error);
    return NextResponse.json(
      { error: "Unable to upload document." },
      { status: 502 },
    );
  }
}
