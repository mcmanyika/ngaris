import "server-only";

import { FieldValue, type Timestamp } from "firebase-admin/firestore";

import type { ProjectDocumentRole } from "@/lib/documents/access";
import { getAdminFirestore } from "@/lib/firebase/admin";
import { awaitRequestIo } from "@/lib/firebase/request-io";
import {
  deletePrivateObject,
  sanitizeFileName,
  uploadPrivateObject,
} from "@/lib/firebase/storage";
import type { DocumentCategory } from "@/lib/validations/document";

export type ProjectDocumentRecord = {
  id: string;
  projectId: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  storagePath: string;
  uploadedByUid: string;
  uploadedByRole: ProjectDocumentRole;
  uploadedByName: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

function mapDocument(
  id: string,
  data: FirebaseFirestore.DocumentData,
): ProjectDocumentRecord {
  return {
    id,
    projectId: String(data.projectId ?? ""),
    title: String(data.title ?? ""),
    category: (data.category ?? "other") as DocumentCategory,
    fileName: String(data.fileName ?? ""),
    contentType: String(data.contentType ?? "application/octet-stream"),
    sizeBytes: Number(data.sizeBytes ?? 0),
    storagePath: String(data.storagePath ?? ""),
    uploadedByUid: String(data.uploadedByUid ?? ""),
    uploadedByRole: (data.uploadedByRole ?? "staff") as ProjectDocumentRole,
    uploadedByName: String(data.uploadedByName ?? ""),
    createdAt: (data.createdAt as Timestamp | null | undefined) ?? null,
    updatedAt: (data.updatedAt as Timestamp | null | undefined) ?? null,
  };
}

export async function createProjectDocument(input: {
  projectId: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  buffer: Buffer;
  uploadedByUid: string;
  uploadedByRole: ProjectDocumentRole;
  uploadedByName: string;
}) {
  const db = getAdminFirestore();
  const ref = db.collection("projectDocuments").doc();
  const safeName = sanitizeFileName(input.fileName);
  const storagePath = `project-documents/${input.projectId}/${ref.id}/${safeName}`;

  await uploadPrivateObject({
    path: storagePath,
    buffer: input.buffer,
    contentType: input.contentType,
  });

  try {
    await ref.set({
      projectId: input.projectId,
      title: input.title,
      category: input.category,
      fileName: safeName,
      contentType: input.contentType,
      sizeBytes: input.sizeBytes,
      storagePath,
      uploadedByUid: input.uploadedByUid,
      uploadedByRole: input.uploadedByRole,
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

export async function getProjectDocumentById(id: string) {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const doc = await db.collection("projectDocuments").doc(id).get();
  if (!doc.exists) return null;
  return mapDocument(doc.id, doc.data()!);
}

export async function listProjectDocumentsByProjectId(
  projectId: string,
  options?: { limit?: number },
) {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const snap = await db
    .collection("projectDocuments")
    .where("projectId", "==", projectId)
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

export async function listProjectDocumentsByProjectIds(
  projectIds: string[],
  options?: { limit?: number },
) {
  await awaitRequestIo();
  if (projectIds.length === 0) return [];

  const db = getAdminFirestore();
  const unique = [...new Set(projectIds)].slice(0, 30);
  const snap = await db
    .collection("projectDocuments")
    .where("projectId", "in", unique)
    .limit(options?.limit ?? 200)
    .get();

  return snap.docs
    .map((doc) => mapDocument(doc.id, doc.data()))
    .sort((a, b) => {
      const aMs = a.createdAt?.toMillis?.() ?? 0;
      const bMs = b.createdAt?.toMillis?.() ?? 0;
      return bMs - aMs;
    });
}

/** Staff overview — newest documents across projects. */
export async function listRecentProjectDocuments(options?: { limit?: number }) {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const snap = await db
    .collection("projectDocuments")
    .orderBy("createdAt", "desc")
    .limit(options?.limit ?? 100)
    .get();

  return snap.docs.map((doc) => mapDocument(doc.id, doc.data()));
}

export async function deleteProjectDocument(doc: ProjectDocumentRecord) {
  const db = getAdminFirestore();
  if (doc.storagePath) {
    await deletePrivateObject(doc.storagePath);
  }
  await db.collection("projectDocuments").doc(doc.id).delete();
}
