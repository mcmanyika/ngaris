import { NextResponse } from "next/server";

import {
  canAccessProviderDocuments,
  canDeleteProviderDocument,
} from "@/lib/documents/provider-access";
import {
  deleteProviderDocument,
  getProviderDocumentById,
} from "@/lib/firebase/provider-documents";
import { getProviderById } from "@/lib/firebase/providers";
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
  const provider = await getProviderById(id);
  if (!provider) {
    return NextResponse.json({ error: "Provider not found." }, { status: 404 });
  }

  if (!canAccessProviderDocuments(session, provider)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const doc = await getProviderDocumentById(docId);
  if (!doc || doc.providerId !== id) {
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
    console.error("[api/providers/id/documents/docId] sign failed", error);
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
  const provider = await getProviderById(id);
  if (!provider) {
    return NextResponse.json({ error: "Provider not found." }, { status: 404 });
  }

  if (!canAccessProviderDocuments(session, provider)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const doc = await getProviderDocumentById(docId);
  if (!doc || doc.providerId !== id) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  if (
    !canDeleteProviderDocument({
      session,
      uploadedByUid: doc.uploadedByUid,
    })
  ) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    await deleteProviderDocument(doc);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/providers/id/documents/docId] delete failed", error);
    return NextResponse.json(
      { error: "Unable to delete document." },
      { status: 502 },
    );
  }
}
