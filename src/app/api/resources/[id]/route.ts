import { NextResponse } from "next/server";

import {
  deleteResource,
  getResourceById,
  updateResource,
} from "@/lib/firebase/resources";
import { getSessionContext } from "@/lib/firebase/session-context";
import { resourceUpdateSchema } from "@/lib/validations/resource";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSessionContext();
  if (!session?.isStaff) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const resource = await getResourceById(id);
  if (!resource) {
    return NextResponse.json({ error: "Resource not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = resourceUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    await updateResource({
      id,
      ...parsed.data,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/resources/id] update failed", error);
    return NextResponse.json(
      { error: "Unable to update resource." },
      { status: 502 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSessionContext();
  if (!session?.isStaff) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const resource = await getResourceById(id);
  if (!resource) {
    return NextResponse.json({ error: "Resource not found." }, { status: 404 });
  }

  try {
    await deleteResource(resource);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/resources/id] delete failed", error);
    return NextResponse.json(
      { error: "Unable to delete resource." },
      { status: 502 },
    );
  }
}
