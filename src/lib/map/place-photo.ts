// Use only in Client Components

import { createClient } from "@/lib/supabase/client";
import { compressPhoto } from "@/lib/pets/pet-photo";

const BUCKET = "place-photos";

export async function uploadPlacePhoto(
  adminId: string,
  file: File,
): Promise<string> {
  const blob = await compressPhoto(file);
  const path = `${adminId}/${crypto.randomUUID()}.jpg`;
  const { error } = await createClient()
    .storage.from(BUCKET)
    .upload(path, blob, { contentType: "image/jpeg" });
  if (error) throw new Error(error.message);
  return path;
}

// Removes a photo when saving failed
export async function removePlacePhoto(path: string): Promise<void> {
  try {
    await createClient().storage.from(BUCKET).remove([path]);
  } catch {
    // Ignore
  }
}
