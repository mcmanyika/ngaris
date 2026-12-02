import { NextResponse } from "next/server";

import {
  createResource,
  listResources,
} from "@/lib/firebase/resources";
import { getSessionContext } from "@/lib/firebase/session-context";
import {
  isAllowedDocumentMimeType,
  MAX_DOCUMENT_BYTES,
} from "@/lib/validations/document";
import { resourceCreateSchema } from "@/lib/validations/resource";

export async function GET() {
  const session = await getSessionContext();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!session.isStaff && !session.isClient && !session.isContractor) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const resources = await listResources({
    publishedOnly: !session.isStaff,
    limit: 100,
  });

  return NextResponse.json({
    resources: resources.map((resource) => ({
      id: resource.id,
      title: resource.title,
      summary: resource.summary,
      category: resource.category,
      visibility: resource.visibility,
      fileName: resource.fileName,
      contentType: resource.contentType,
      sizeBytes: resource.sizeBytes,
      published: resource.published,
      createdAt: resource.createdAt?.toMillis?.() ?? null,
      updatedAt: resource.updatedAt?.toMillis?.() ?? null,
    })),
  });
}

export async function POST(request: Request) {
  const session = await getSessionContext();
  if (!session?.isStaff) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }

  const parsed = resourceCreateSchema.safeParse({
    title: String(form.get("title") ?? ""),
    summary: String(form.get("summary") ?? ""),
    category: String(form.get("category") ?? ""),
    published: String(form.get("published") ?? "false") === "true",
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

  try {
    const created = await createResource({
      title: parsed.data.title,
      summary: parsed.data.summary,
      category: parsed.data.category,
      published: parsed.data.published,
      fileName: file.name || "resource",
      contentType,
      sizeBytes: file.size,
      buffer: Buffer.from(await file.arrayBuffer()),
      createdByUid: session.user.uid,
    });

    return NextResponse.json({ ok: true, id: created.id });
  } catch (error) {
    console.error("[api/resources] create failed", error);
    return NextResponse.json(
      { error: "Unable to create resource." },
      { status: 502 },
    );
  }
}
