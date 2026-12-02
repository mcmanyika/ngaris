import "server-only";

import { FieldValue, type Timestamp } from "firebase-admin/firestore";

import { getAdminFirestore } from "@/lib/firebase/admin";
import { awaitRequestIo } from "@/lib/firebase/request-io";
import {
  deletePrivateObject,
  sanitizeFileName,
  uploadPrivateObject,
} from "@/lib/firebase/storage";
import type {
  ResourceCategory,
  ResourceVisibility,
} from "@/lib/validations/resource";

export type ResourceRecord = {
  id: string;
  title: string;
  summary: string;
  category: ResourceCategory;
  visibility: ResourceVisibility;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  storagePath: string;
  published: boolean;
  createdByUid: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

function mapResource(
  id: string,
  data: FirebaseFirestore.DocumentData,
): ResourceRecord {
  return {
    id,
    title: String(data.title ?? ""),
    summary: String(data.summary ?? ""),
    category: (data.category ?? "other") as ResourceCategory,
    visibility: (data.visibility ?? "portal") as ResourceVisibility,
    fileName: String(data.fileName ?? ""),
    contentType: String(data.contentType ?? "application/octet-stream"),
    sizeBytes: Number(data.sizeBytes ?? 0),
    storagePath: String(data.storagePath ?? ""),
    published: Boolean(data.published),
    createdByUid: String(data.createdByUid ?? ""),
    createdAt: (data.createdAt as Timestamp | null | undefined) ?? null,
    updatedAt: (data.updatedAt as Timestamp | null | undefined) ?? null,
  };
}

export async function createResource(input: {
  title: string;
  summary: string;
  category: ResourceCategory;
  published: boolean;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  buffer: Buffer;
  createdByUid: string;
}) {
  const db = getAdminFirestore();
  const ref = db.collection("resources").doc();
  const safeName = sanitizeFileName(input.fileName);
  const storagePath = `resources/${ref.id}/${safeName}`;

  await uploadPrivateObject({
    path: storagePath,
    buffer: input.buffer,
    contentType: input.contentType,
  });

  try {
    await ref.set({
      title: input.title,
      summary: input.summary,
      category: input.category,
      visibility: "portal",
      fileName: safeName,
      contentType: input.contentType,
      sizeBytes: input.sizeBytes,
      storagePath,
      published: input.published,
      createdByUid: input.createdByUid,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  } catch (error) {
    await deletePrivateObject(storagePath).catch(() => undefined);
    throw error;
  }

  return { id: ref.id, storagePath };
}

export async function getResourceById(id: string) {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const doc = await db.collection("resources").doc(id).get();
  if (!doc.exists) return null;
  return mapResource(doc.id, doc.data()!);
}

export async function listResources(options?: {
  publishedOnly?: boolean;
  limit?: number;
}) {
  await awaitRequestIo();
  const db = getAdminFirestore();
  let query: FirebaseFirestore.Query = db.collection("resources");

  if (options?.publishedOnly) {
    query = query.where("published", "==", true);
  }

  const snap = await query.limit(options?.limit ?? 100).get();

  return snap.docs
    .map((doc) => mapResource(doc.id, doc.data()))
    .sort((a, b) => {
      const aMs = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
      const bMs = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
      return bMs - aMs;
    });
}

export async function updateResource(input: {
  id: string;
  title?: string;
  summary?: string;
  category?: ResourceCategory;
  published?: boolean;
}) {
  const db = getAdminFirestore();
  await db
    .collection("resources")
    .doc(input.id)
    .set(
      {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.summary !== undefined ? { summary: input.summary } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.published !== undefined
          ? { published: input.published }
          : {}),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
}

export async function deleteResource(resource: ResourceRecord) {
  const db = getAdminFirestore();
  if (resource.storagePath) {
    await deletePrivateObject(resource.storagePath);
  }
  await db.collection("resources").doc(resource.id).delete();
}
