import { NextResponse } from "next/server";

import {
  canAccessProjectDocuments,
  canDeleteProjectDocument,
} from "@/lib/documents/access";
import {
  deleteProjectDocument,
  getProjectDocumentById,
} from "@/lib/firebase/project-documents";
import { getProjectById } from "@/lib/firebase/projects";
import { getSessionContext } from "@/lib/firebase/session-context";
import { getSignedDownloadUrl } from "@/lib/firebase/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string; docId: string }> },
) {
  const session = await getSessionContext();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id, docId } = await context.params;
  const project = await getProjectById(id);
  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  if (!canAccessProjectDocuments(session, project)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const doc = await getProjectDocumentById(docId);
  if (!doc || doc.projectId !== id) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  try {
    const signed = await getSignedDownloadUrl(doc.storagePath, {
      downloadFileName: doc.fileName,
    });
    return NextResponse.json({
      url: signed.url,
      expiresAt: signed.expiresAt,
      fileName: doc.fileName,
      contentType: doc.contentType,
    });
  } catch (error) {
    console.error("[api/projects/id/documents/docId] sign failed", error);
    return NextResponse.json(
      { error: "Unable to create download link." },
      { status: 502 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; docId: string }> },
) {
  const session = await getSessionContext();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id, docId } = await context.params;
  const project = await getProjectById(id);
  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  if (!canAccessProjectDocuments(session, project)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const doc = await getProjectDocumentById(docId);
  if (!doc || doc.projectId !== id) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  if (
    !canDeleteProjectDocument({
      session,
      uploadedByUid: doc.uploadedByUid,
    })
  ) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    await deleteProjectDocument(doc);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/projects/id/documents/docId] delete failed", error);
    return NextResponse.json(
      { error: "Unable to delete document." },
      { status: 502 },
    );
  }
}
