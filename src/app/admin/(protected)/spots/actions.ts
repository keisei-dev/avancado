"use server";

import { revalidatePath } from "next/cache";
import { PlaceStatus, ReportStatus } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth/admin";
import { geocodeAddress } from "@/lib/map/geocode";
import { prisma } from "@/lib/prisma/client";
import { createClient } from "@/lib/supabase/server";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const DESCRIPTION_MAX = 600;
const BUCKET = "place-photos";
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

type Result = { ok: true } | { ok: false; error: string };

export type SpotInput = {
  id?: string;
  name: string;
  categoryId: string;
  address: string;
  openingHours: string;
  phone: string;
  description: string;
  // Uploaded photo path
  photoPath?: string;
  // Edit place from a report
  resolveReports?: boolean;
};

async function logAdminAction(
  adminId: string,
  action: string,
  placeId: string,
) {
  await prisma.adminActionLog.create({
    data: { adminId, action, targetType: "PLACE", targetId: placeId },
  });
}

async function resolveOpenPlaceReports(placeId: string, adminId: string) {
  await prisma.report.updateMany({
    where: { placeId, status: ReportStatus.OPEN },
    data: {
      status: ReportStatus.RESOLVED,
      handledById: adminId,
      handledAt: new Date(),
    },
  });
}

// Same checks as pet photos
async function verifyPhoto(adminId: string, path: string) {
  if (!new RegExp(`^${adminId}/[a-f0-9-]+\\.(jpg|png)$`).test(path))
    return null;
  const supabase = await createClient();
  const { data: photo, error } = await supabase.storage.from(BUCKET).info(path);
  if (
    error ||
    !photo ||
    typeof photo.size !== "number" ||
    photo.size <= 0 ||
    photo.size > MAX_PHOTO_BYTES ||
    !["image/jpeg", "image/png"].includes(photo.contentType ?? "")
  )
    return null;
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

// Seed photos are not in the bucket
async function removeStoredPhoto(adminId: string, imageUrl: string | null) {
  if (!imageUrl) return;
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = imageUrl.indexOf(marker);
  if (index === -1) return;
  const path = imageUrl.slice(index + marker.length);
  if (!path.startsWith(`${adminId}/`)) return;
  try {
    const supabase = await createClient();
    await supabase.storage.from(BUCKET).remove([path]);
  } catch {
    // Ignore
  }
}

function refresh(placeId?: string) {
  revalidatePath("/admin/spots");
  revalidatePath("/admin", "layout");
  revalidatePath("/map");
  if (placeId) revalidatePath(`/map/${placeId}`);
}

export async function saveSpot(input: SpotInput): Promise<Result> {
  const admin = await requireAdmin();

  const name = input.name.trim();
  const address = input.address.trim();
  const description = input.description.trim();
  const openingHours = input.openingHours.trim() || null;
  const phone = input.phone.trim() || null;

  if (!name || !address || !description) {
    return {
      ok: false,
      error: "Spot name, address and description are required.",
    };
  }
  if (description.length > DESCRIPTION_MAX) {
    return {
      ok: false,
      error: `Keep the description under ${DESCRIPTION_MAX} characters.`,
    };
  }
  if (!UUID_PATTERN.test(input.categoryId)) {
    return { ok: false, error: "Choose a category." };
  }
  if (input.id && !UUID_PATTERN.test(input.id)) {
    return { ok: false, error: "Place not found." };
  }

  try {
    const [category, existing] = await Promise.all([
      prisma.placeCategory.findUnique({
        where: { id: input.categoryId },
        select: { id: true },
      }),
      input.id
        ? prisma.place.findUnique({
            where: { id: input.id },
            select: {
              address: true,
              latitude: true,
              longitude: true,
              imageUrl: true,
            },
          })
        : null,
    ]);
    if (!category) return { ok: false, error: "Choose a category." };
    if (input.id && !existing) return { ok: false, error: "Place not found." };

    // Find the pin only when the address changed
    let point =
      existing && existing.address === address
        ? {
            latitude: Number(existing.latitude),
            longitude: Number(existing.longitude),
          }
        : null;
    if (!point) {
      try {
        point = await geocodeAddress(address);
      } catch (error) {
        console.error("Failed to look up address:", error);
        return {
          ok: false,
          error: "Could not look up this address. Please try again.",
        };
      }
      if (!point) {
        return {
          ok: false,
          error:
            "We couldn't find this address. Add a street number or the city.",
        };
      }
    }
    const { latitude, longitude } = point;

    let imageUrl: string | null = existing?.imageUrl ?? null;
    if (input.photoPath) {
      const url = await verifyPhoto(admin.id, input.photoPath);
      if (!url) {
        return {
          ok: false,
          error:
            "Photo could not be verified. Please upload a JPG or PNG under 5 MB.",
        };
      }
      imageUrl = url;
    }

    // Raw SQL for the PostGIS location column, same as the seed
    if (input.id) {
      const updated = await prisma.$executeRaw`
        UPDATE "Place" SET
          "categoryId" = ${category.id}::uuid,
          "name" = ${name},
          "description" = ${description},
          "address" = ${address},
          "latitude" = ${latitude}::numeric,
          "longitude" = ${longitude}::numeric,
          "location" = ST_SetSRID(ST_MakePoint(${longitude}::float8, ${latitude}::float8), 4326)::geography,
          "openingHours" = ${openingHours}::text,
          "phone" = ${phone}::text,
          "imageUrl" = ${imageUrl}::text,
          "updatedAt" = now()
        WHERE "id" = ${input.id}::uuid
      `;
      if (!updated) return { ok: false, error: "Place not found." };
      if (input.photoPath && existing?.imageUrl !== imageUrl) {
        await removeStoredPhoto(admin.id, existing?.imageUrl ?? null);
      }

      if (input.resolveReports)
        await resolveOpenPlaceReports(input.id, admin.id);
      await logAdminAction(admin.id, "UPDATE_PLACE", input.id);
      refresh(input.id);
      return { ok: true };
    }

    const [created] = await prisma.$queryRaw<{ id: string }[]>`
      INSERT INTO "Place"
        ("categoryId", "name", "description", "address", "latitude", "longitude",
         "location", "openingHours", "phone", "imageUrl", "status", "updatedAt")
      VALUES
        (${category.id}::uuid, ${name}, ${description}, ${address},
         ${latitude}::numeric, ${longitude}::numeric,
         ST_SetSRID(ST_MakePoint(${longitude}::float8, ${latitude}::float8), 4326)::geography,
         ${openingHours}::text, ${phone}::text, ${imageUrl}::text, 'ACTIVE'::"PlaceStatus", now())
      RETURNING "id"
    `;
    await logAdminAction(admin.id, "CREATE_PLACE", created.id);
    refresh(created.id);
    return { ok: true };
  } catch (error) {
    console.error("Failed to save place:", error);
    return { ok: false, error: "Could not save this spot. Please try again." };
  }
}

export async function setSpotHidden(
  placeId: string,
  hidden: boolean,
): Promise<Result> {
  const admin = await requireAdmin();
  if (!UUID_PATTERN.test(placeId))
    return { ok: false, error: "Place not found." };

  const result = await prisma.place.updateMany({
    where: {
      id: placeId,
      status: hidden ? PlaceStatus.ACTIVE : PlaceStatus.HIDDEN,
    },
    data: { status: hidden ? PlaceStatus.HIDDEN : PlaceStatus.ACTIVE },
  });
  if (!result.count)
    return { ok: false, error: "This place was already updated." };

  if (hidden) await resolveOpenPlaceReports(placeId, admin.id);
  await logAdminAction(
    admin.id,
    hidden ? "HIDE_PLACE" : "RESTORE_PLACE",
    placeId,
  );
  refresh(placeId);
  return { ok: true };
}

// Reports are deleted with the place
export async function deleteSpot(placeId: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!UUID_PATTERN.test(placeId))
    return { ok: false, error: "Place not found." };

  const place = await prisma.place.findUnique({
    where: { id: placeId },
    select: { imageUrl: true },
  });
  const result = await prisma.place.deleteMany({ where: { id: placeId } });
  if (!result.count)
    return { ok: false, error: "This place was already deleted." };

  await removeStoredPhoto(admin.id, place?.imageUrl ?? null);
  await logAdminAction(admin.id, "DELETE_PLACE", placeId);
  refresh(placeId);
  return { ok: true };
}

export async function dismissPlaceReport(reportId: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!UUID_PATTERN.test(reportId))
    return { ok: false, error: "Report not found." };

  const result = await prisma.report.updateMany({
    where: { id: reportId, placeId: { not: null }, status: ReportStatus.OPEN },
    data: {
      status: ReportStatus.DISMISSED,
      handledById: admin.id,
      handledAt: new Date(),
    },
  });
  if (!result.count)
    return { ok: false, error: "This report was already handled." };

  refresh();
  return { ok: true };
}
