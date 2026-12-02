import "server-only";

import { FieldValue, type Timestamp } from "firebase-admin/firestore";

import { getAdminFirestore } from "@/lib/firebase/admin";
import { awaitRequestIo } from "@/lib/firebase/request-io";
import type { ProjectStatus } from "@/lib/validations/project";

export type ProjectRecord = {
  id: string;
  title: string;
  location: string;
  clientName: string;
  clientEmail: string | null;
  clientPhone: string | null;
  clientUid: string | null;
  contractorId: string | null;
  contractorName: string | null;
  contractorOwnerUid: string | null;
  status: ProjectStatus;
  notes: string | null;
  createdByUid: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

/** Safe fields for the client portal — no staff notes or internal IDs. */
export type ClientProjectSummary = {
  id: string;
  title: string;
  location: string;
  contractorName: string | null;
  status: ProjectStatus;
  updatedAt: Timestamp | null;
  createdAt: Timestamp | null;
};

/** Fields for the contractor portal — includes Ngaris notes for the job. */
export type ContractorProjectSummary = {
  id: string;
  title: string;
  location: string;
  clientName: string;
  status: ProjectStatus;
  notes: string | null;
  updatedAt: Timestamp | null;
  createdAt: Timestamp | null;
};

function mapProject(
  id: string,
  data: FirebaseFirestore.DocumentData,
): ProjectRecord {
  return {
    id,
    title: String(data.title ?? ""),
    location: String(data.location ?? ""),
    clientName: String(data.clientName ?? ""),
    clientEmail: typeof data.clientEmail === "string" ? data.clientEmail : null,
    clientPhone: typeof data.clientPhone === "string" ? data.clientPhone : null,
    clientUid: typeof data.clientUid === "string" ? data.clientUid : null,
    contractorId:
      typeof data.contractorId === "string" ? data.contractorId : null,
    contractorName:
      typeof data.contractorName === "string" ? data.contractorName : null,
    contractorOwnerUid:
      typeof data.contractorOwnerUid === "string"
        ? data.contractorOwnerUid
        : null,
    status: (data.status ?? "draft") as ProjectStatus,
    notes: typeof data.notes === "string" ? data.notes : null,
    createdByUid: String(data.createdByUid ?? ""),
    createdAt: (data.createdAt as Timestamp | null | undefined) ?? null,
    updatedAt: (data.updatedAt as Timestamp | null | undefined) ?? null,
  };
}

function toClientSummary(project: ProjectRecord): ClientProjectSummary {
  return {
    id: project.id,
    title: project.title,
    location: project.location,
    contractorName: project.contractorName,
    status: project.status,
    updatedAt: project.updatedAt,
    createdAt: project.createdAt,
  };
}

function toContractorSummary(project: ProjectRecord): ContractorProjectSummary {
  return {
    id: project.id,
    title: project.title,
    location: project.location,
    clientName: project.clientName,
    status: project.status,
    notes: project.notes,
    updatedAt: project.updatedAt,
    createdAt: project.createdAt,
  };
}

export async function createProject(input: {
  title: string;
  location: string;
  clientName: string;
  clientEmail: string | null;
  clientPhone: string | null;
  clientUid?: string | null;
  contractorId: string | null;
  contractorName: string | null;
  contractorOwnerUid: string | null;
  status: ProjectStatus;
  notes: string | null;
  createdByUid: string;
}) {
  const db = getAdminFirestore();
  const ref = await db.collection("projects").add({
    title: input.title,
    location: input.location,
    clientName: input.clientName,
    clientEmail: input.clientEmail,
    clientPhone: input.clientPhone,
    clientUid: input.clientUid ?? null,
    contractorId: input.contractorId,
    contractorName: input.contractorName,
    contractorOwnerUid: input.contractorOwnerUid,
    status: input.status,
    notes: input.notes,
    createdByUid: input.createdByUid,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { id: ref.id };
}

export async function getProjectById(id: string) {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const doc = await db.collection("projects").doc(id).get();
  if (!doc.exists) return null;
  return mapProject(doc.id, doc.data()!);
}

export async function listProjects(options?: { limit?: number }) {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const snap = await db
    .collection("projects")
    .orderBy("createdAt", "desc")
    .limit(options?.limit ?? 100)
    .get();

  return snap.docs.map((doc) => mapProject(doc.id, doc.data()));
}

export async function listProjectsByContractorOwnerUid(
  ownerUid: string,
  options?: { limit?: number },
): Promise<ContractorProjectSummary[]> {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const limit = options?.limit ?? 50;
  const snap = await db
    .collection("projects")
    .where("contractorOwnerUid", "==", ownerUid)
    .limit(limit)
    .get();

  return snap.docs
    .map((doc) => mapProject(doc.id, doc.data()))
    .sort((a, b) => {
      const aMs = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
      const bMs = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
      return bMs - aMs;
    })
    .map(toContractorSummary);
}

export async function getContractorProject(
  projectId: string,
  ownerUid: string,
): Promise<ContractorProjectSummary | null> {
  const project = await getProjectById(projectId);
  if (!project || project.contractorOwnerUid !== ownerUid) return null;
  return toContractorSummary(project);
}

export async function listProjectsByClientUid(
  clientUid: string,
  options?: { limit?: number },
): Promise<ClientProjectSummary[]> {
  await awaitRequestIo();
  const db = getAdminFirestore();
  const limit = options?.limit ?? 50;
  const snap = await db
    .collection("projects")
    .where("clientUid", "==", clientUid)
    .limit(limit)
    .get();

  return snap.docs
    .map((doc) => mapProject(doc.id, doc.data()))
    .sort((a, b) => {
      const aMs = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
      const bMs = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
      return bMs - aMs;
    })
    .map(toClientSummary);
}

export async function getClientProject(
  projectId: string,
  clientUid: string,
): Promise<ClientProjectSummary | null> {
  const project = await getProjectById(projectId);
  if (!project || project.clientUid !== clientUid) return null;
  return toClientSummary(project);
}

export async function linkProjectClient(input: {
  projectId: string;
  clientUid: string;
  clientName?: string;
  clientEmail?: string | null;
  clientPhone?: string | null;
}) {
  const db = getAdminFirestore();
  await db.collection("projects").doc(input.projectId).set(
    {
      clientUid: input.clientUid,
      ...(input.clientName ? { clientName: input.clientName } : {}),
      ...(input.clientEmail !== undefined
        ? { clientEmail: input.clientEmail }
        : {}),
      ...(input.clientPhone !== undefined
        ? { clientPhone: input.clientPhone }
        : {}),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
}

export async function updateProject(input: {
  projectId: string;
  status: ProjectStatus;
  notes?: string | null;
  contractorId?: string | null;
  contractorName?: string | null;
  contractorOwnerUid?: string | null;
}) {
  const db = getAdminFirestore();
  await db.collection("projects").doc(input.projectId).set(
    {
      status: input.status,
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
      ...(input.contractorId !== undefined
        ? {
            contractorId: input.contractorId,
            contractorName: input.contractorName ?? null,
            contractorOwnerUid: input.contractorOwnerUid ?? null,
          }
        : {}),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
}
