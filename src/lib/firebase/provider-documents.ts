import "server-only";

import { FieldValue, type Timestamp } from "firebase-admin/firestore";

import { getAdminFirestore } from "@/lib/firebase/admin";
import { awaitRequestIo } from "@/lib/firebase/request-io";
import {
  deletePrivateObject,
  sanitizeFileName,
  uploadPrivateObject,
} from "@/lib/firebase/storage";
import type { ProviderDocumentCategory } from "@/lib/validations/provider-document";

export type ProviderDocumentRecord = {
  id: string;
  providerId: string;
  title: string;
  category: ProviderDocumentCategory;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  storagePath: string;
  uploadedByUid: string;
  uploadedByName: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

function mapDocument(
  id: string,
  data: FirebaseFirestore.DocumentData,
): ProviderDocumentRecord {
  return {
    id,
    providerId: String(data.providerId ?? ""),
    title: String(data.title ?? ""),
    category: (data.category ?? "other") as ProviderDocumentCategory,
    fileName: String(data.fileName ?? ""),
    contentType: String(data.contentType ?? "application/octet-stream"),
    sizeBytes: Number(data.sizeBytes ?? 0),
    storagePath: String(data.storagePath ?? ""),
    uploadedByUid: String(data.uploadedByUid ?? ""),
    uploadedByName: String(data.uploadedByName ?? ""),
    createdAt: (data.createdAt as Timestamp | null | undefined) ?? null,
    updatedAt: (data.updatedAt as Timestamp | null | undefined) ?? null,
  };
}

export async function createProviderDocument(input: {
  providerId: string;
  title: string;
  category: ProviderDocumentCategory;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  buffer: Buffer;
  uploadedByUid: string;
  uploadedByName: string;
}) {
  const db = getAdminFirestore();
  const ref = db.collection("providerDocuments").doc();
  const safeName = sanitizeFileName(input.fileName);
  const storagePath = `contractor-documents/${input.providerId}/${ref.id}/${safeName}`;

  await uploadPrivateObject({
    path: storagePath,
    buffer: input.buffer,
    contentType: input.contentType,
  });

  try {
    await ref.set({
      providerId: input.providerId,
      title: input.title,
      category: input.category,
      fileName: safeName,
      contentType: input.contentType,
      sizeBytes: input.sizeBytes,
      storagePath,
      uploadedByUid: input.uploadedByUid,
      uploadedByName: input.uploadedByName,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  } catch (error) {
    await deletePrivateObject(storagePath).catch(() => undefined);
    throw error;
  }

  return { id: ref.id, storagePath };
}

export async function getProviderDocumentById(id: string) {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const doc = await db.collection("providerDocuments").doc(id).get();
  if (!doc.exists) return null;
  return mapDocument(doc.id, doc.data()!);
}

export async function listProviderDocumentsByProviderId(
  providerId: string,
  options?: { limit?: number },
) {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const snap = await db
    .collection("providerDocuments")
    .where("providerId", "==", providerId)
    .limit(options?.limit ?? 100)
    .get();

  return snap.docs
    .map((doc) => mapDocument(doc.id, doc.data()))
    .sort((a, b) => {
      const aMs = a.createdAt?.toMillis?.() ?? 0;
      const bMs = b.createdAt?.toMillis?.() ?? 0;
      return bMs - aMs;
    });
}

export async function deleteProviderDocument(doc: ProviderDocumentRecord) {
  const db = getAdminFirestore();
  if (doc.storagePath) {
    await deletePrivateObject(doc.storagePath);
  }
  await db.collection("providerDocuments").doc(doc.id).delete();
}
