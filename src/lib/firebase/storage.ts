import "server-only";

import { getAdminStorage } from "@/lib/firebase/admin";

function getBucket() {
  const storage = getAdminStorage();
  const bucket = storage.bucket();
  if (!bucket.name) {
    throw new Error(
      "Firebase Storage bucket is not configured. Set NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET.",
    );
  }
  return bucket;
}

export function sanitizeFileName(fileName: string) {
  const base = fileName.split(/[/\\]/).pop()?.trim() || "file";
  return base.replace(/[^\w.\-()+ ]+/g, "_").slice(0, 180) || "file";
}

export async function uploadPrivateObject(input: {
  path: string;
  buffer: Buffer;
  contentType: string;
}) {
  const bucket = getBucket();
  const file = bucket.file(input.path);
  await file.save(input.buffer, {
    resumable: false,
    metadata: {
      contentType: input.contentType,
      cacheControl: "private, max-age=0, no-transform",
    },
  });
  return { path: input.path, bucket: bucket.name };
}

export async function deletePrivateObject(path: string) {
  const bucket = getBucket();
  const file = bucket.file(path);
  await file.delete({ ignoreNotFound: true });
}

export async function getSignedDownloadUrl(
  path: string,
  options?: { expiresInMs?: number; downloadFileName?: string },
) {
  const bucket = getBucket();
  const file = bucket.file(path);
  const expires = Date.now() + (options?.expiresInMs ?? 15 * 60 * 1000);
  const [url] = await file.getSignedUrl({
    action: "read",
    expires,
    ...(options?.downloadFileName
      ? {
          responseDisposition: `attachment; filename="${sanitizeFileName(options.downloadFileName)}"`,
        }
      : {}),
  });
  return { url, expiresAt: expires };
}
