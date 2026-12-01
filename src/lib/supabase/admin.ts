import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const ID_DOCUMENTS_BUCKET = "id-documents";

function serviceRoleClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function hasServiceRoleClient(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

/**
 * Short-lived URL so an admin can view a private ID file.
 * Returns null when the path is empty, the file is missing, or Storage is
 * not configured. Never expose the service-role key to the browser.
 */
export async function createSignedIdDocumentUrl(
  path: string,
  expiresInSeconds = 60,
): Promise<string | null> {
  const trimmed = path.trim();
  if (!trimmed || trimmed.includes("..")) return null;
  const supabase = serviceRoleClient();
  if (!supabase) return null;
  const { data, error } = await supabase.storage
    .from(ID_DOCUMENTS_BUCKET)
    .createSignedUrl(trimmed, expiresInSeconds);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

async function ensureIdDocumentsBucket(
  supabase: SupabaseClient,
): Promise<boolean> {
  const { data } = await supabase.storage.getBucket(ID_DOCUMENTS_BUCKET);
  if (data) return true;
  const { error } = await supabase.storage.createBucket(ID_DOCUMENTS_BUCKET, {
    public: false,
    fileSizeLimit: 5 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png"],
  });
  return !error || /already exists/i.test(error.message);
}

/**
 * Stores a private ID photo. Path format: {userId}/{uuid}.jpg|png
 * Uses the service-role client so the bucket can stay private.
 */
export async function uploadIdDocument(
  userId: string,
  body: Uint8Array,
  contentType: string,
): Promise<string | null> {
  if (!/^[0-9a-f-]{36}$/i.test(userId)) return null;
  const ext = contentType === "image/png" ? "png" : "jpg";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const supabase = serviceRoleClient();
  if (!supabase) return null;
  const ready = await ensureIdDocumentsBucket(supabase);
  if (!ready) return null;
  const { error } = await supabase.storage.from(ID_DOCUMENTS_BUCKET).upload(
    path,
    body,
    { contentType, upsert: false },
  );
  if (error) return null;
  return path;
}

/** Removes a private ID file. A missing object is treated as already gone. */
export async function deleteIdDocument(path: string): Promise<boolean> {
  const trimmed = path.trim();
  if (!trimmed || trimmed.includes("..")) return true;
  const supabase = serviceRoleClient();
  if (!supabase) return false;
  const { error } = await supabase.storage
    .from(ID_DOCUMENTS_BUCKET)
    .remove([trimmed]);
  if (!error) return true;
  if (/not found|not exist/i.test(error.message)) return true;
  return false;
}

/**
 * Deletes the Supabase Auth user whose id matches Prisma User.id.
 * A missing Auth user is treated as already removed. Seed members other than
 * Maya and Admin have no Auth row.
 */
export async function deleteAuthUser(userId: string): Promise<void> {
  const supabase = serviceRoleClient();
  if (!supabase) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  }
  const { error } = await supabase.auth.admin.deleteUser(userId, false);
  if (!error) return;

  const status = "status" in error ? Number(error.status) : undefined;
  if (status === 404 || /not found/i.test(error.message)) return;
  throw error;
}
