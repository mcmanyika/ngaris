import { NextResponse } from "next/server";

import {
  canAccessProjectDocuments,
  projectDocumentUploaderRole,
} from "@/lib/documents/access";
import {
  createProjectDocument,
  listProjectDocumentsByProjectId,
} from "@/lib/firebase/project-documents";
import { getProjectById } from "@/lib/firebase/projects";
import { getSessionContext } from "@/lib/firebase/session-context";
import {
  isAllowedDocumentMimeType,
  MAX_DOCUMENT_BYTES,
  projectDocumentMetaSchema,
} from "@/lib/validations/document";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSessionContext();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const project = await getProjectById(id);
  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  if (!canAccessProjectDocuments(session, project)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const documents = await listProjectDocumentsByProjectId(id);
  return NextResponse.json({
    documents: documents.map((doc) => ({
      id: doc.id,
      projectId: doc.projectId,
      title: doc.title,
      category: doc.category,
      fileName: doc.fileName,
      contentType: doc.contentType,
      sizeBytes: doc.sizeBytes,
      uploadedByUid: doc.uploadedByUid,
      uploadedByRole: doc.uploadedByRole,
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
  const project = await getProjectById(id);
  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  if (!canAccessProjectDocuments(session, project)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }

  const title = String(form.get("title") ?? "");
  const category = String(form.get("category") ?? "");
  const file = form.get("file");

  const parsed = projectDocumentMetaSchema.safeParse({ title, category });
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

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

  const buffer = Buffer.from(await file.arrayBuffer());
  const uploaderName =
    session.profile?.fullName?.trim() ||
    session.user.email ||
    "User";

  try {
    const created = await createProjectDocument({
      projectId: id,
      title: parsed.data.title,
      category: parsed.data.category,
      fileName: file.name || "document",
      contentType,
      sizeBytes: file.size,
      buffer,
      uploadedByUid: session.user.uid,
      uploadedByRole: projectDocumentUploaderRole(session),
      uploadedByName: uploaderName,
    });

    return NextResponse.json({ ok: true, id: created.id });
  } catch (error) {
    console.error("[api/projects/id/documents] upload failed", error);
    return NextResponse.json(
      { error: "Unable to upload document." },
      { status: 502 },
    );
  }
}
