import { NextResponse } from "next/server";

import { getResourceById } from "@/lib/firebase/resources";
import { getSessionContext } from "@/lib/firebase/session-context";
import { getSignedDownloadUrl } from "@/lib/firebase/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSessionContext();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!session.isStaff && !session.isClient && !session.isContractor) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  const resource = await getResourceById(id);
  if (!resource) {
    return NextResponse.json({ error: "Resource not found." }, { status: 404 });
  }

  if (!session.isStaff && !resource.published) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const signed = await getSignedDownloadUrl(resource.storagePath, {
      downloadFileName: resource.fileName,
    });
    return NextResponse.json({
      url: signed.url,
      expiresAt: signed.expiresAt,
      fileName: resource.fileName,
      contentType: resource.contentType,
    });
  } catch (error) {
    console.error("[api/resources/id/download] sign failed", error);
    return NextResponse.json(
      { error: "Unable to create download link." },
      { status: 502 },
    );
  }
}
