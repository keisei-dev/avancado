"use server";

import { revalidatePath } from "next/cache";
import { AccountStatus, VerificationStatus } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth/admin";
import { DeleteUserError, hardDeleteUser } from "@/lib/admin/delete-user";
import { createNotification } from "@/lib/notifications/create";
import { prisma } from "@/lib/prisma/client";
import {
  createSignedIdDocumentUrl,
  deleteAuthUser,
  deleteIdDocument,
} from "@/lib/supabase/admin";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const USERS_PATH = "/admin/users";

function readId(formData: FormData, key: string): string | null {
  const value = String(formData.get(key) ?? "").trim();
  return UUID_PATTERN.test(value) ? value : null;
}

async function logAdminAction(
  adminId: string,
  action: string,
  targetId: string,
  note?: string,
) {
  await prisma.adminActionLog.create({
    data: {
      adminId,
      action,
      targetType: "USER",
      targetId,
      note: note ?? null,
    },
  });
}

export async function hideUser(formData: FormData) {
  const admin = await requireAdmin();
  const userId = readId(formData, "userId");
  if (!userId || userId === admin.id) {
    return;
  }

  await prisma.user.update({
    where: { id: userId },
    data: { accountStatus: AccountStatus.HIDDEN },
  });
  await logAdminAction(admin.id, "HIDE_USER", userId);
  revalidatePath(USERS_PATH);
}

export async function restoreUser(formData: FormData) {
  const admin = await requireAdmin();
  const userId = readId(formData, "userId");
  if (!userId) {
    return;
  }

  await prisma.user.update({
    where: { id: userId },
    data: { accountStatus: AccountStatus.ACTIVE },
  });
  await logAdminAction(admin.id, "RESTORE_USER", userId);
  revalidatePath(USERS_PATH);
}

export type DeleteUserResult = {
  error: string | null;
  removed?: boolean;
};

/**
 * Permanently removes the Prisma user, then the matching Supabase Auth user.
 * Auth deletion uses SUPABASE_SERVICE_ROLE_KEY and never runs in the browser.
 */
export async function deleteUser(
  formData: FormData,
): Promise<DeleteUserResult> {
  const admin = await requireAdmin();
  const userId = readId(formData, "userId");
  if (!userId) {
    return { error: "This account could not be deleted." };
  }
  if (userId === admin.id) {
    return { error: "You can't delete your own admin account." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await hardDeleteUser(tx, userId, admin.id);
    });
  } catch (error) {
    if (error instanceof DeleteUserError) {
      return { error: error.message, removed: error.alreadyRemoved };
    }
    console.error("deleteUser database", error);
    return { error: "This account could not be deleted. Try again." };
  }

  try {
    await deleteAuthUser(userId);
  } catch (error) {
    console.error("deleteUser auth", error);
    return {
      error:
        "Their profile and data were deleted. The login could not be removed, so they may still be able to sign in.",
      removed: true,
    };
  }

  revalidatePath(USERS_PATH);
  revalidatePath("/admin");
  return { error: null };
}

export type VerificationActionResult = {
  error: string | null;
  url?: string | null;
};

export async function getIdDocumentUrl(
  verificationId: string,
): Promise<VerificationActionResult> {
  await requireAdmin();
  if (!UUID_PATTERN.test(verificationId)) {
    return { error: "This request is no longer available.", url: null };
  }

  const row = await prisma.idVerification.findUnique({
    where: { id: verificationId },
    select: {
      status: true,
      documentPath: true,
      user: { select: { id: true } },
    },
  });
  if (!row) {
    return { error: "This request is no longer available.", url: null };
  }
  if (!row.user) {
    return { error: "This member is no longer on Avancado.", url: null };
  }
  if (row.status !== VerificationStatus.PENDING) {
    return {
      error: "This request was already reviewed in another tab.",
      url: null,
    };
  }
  if (!row.documentPath) {
    return {
      error: "No ID file is stored for this request.",
      url: null,
    };
  }

  const url = await createSignedIdDocumentUrl(row.documentPath, 60);
  if (!url) {
    return {
      error: "The ID file is missing or could not be loaded.",
      url: null,
    };
  }
  return { error: null, url };
}

async function reviewVerification(
  formData: FormData,
  decision: "approve" | "reject",
): Promise<VerificationActionResult> {
  const admin = await requireAdmin();
  const verificationId = readId(formData, "verificationId");
  if (!verificationId) {
    return { error: "This request is no longer available." };
  }

  const row = await prisma.idVerification.findUnique({
    where: { id: verificationId },
    select: {
      id: true,
      userId: true,
      status: true,
      documentPath: true,
      user: { select: { id: true } },
    },
  });
  if (!row) {
    return { error: "This request is no longer available." };
  }
  if (!row.user) {
    return { error: "This member is no longer on Avancado." };
  }
  if (row.status !== VerificationStatus.PENDING) {
    return { error: "This request was already reviewed in another tab." };
  }

  const approved = decision === "approve";
  try {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.idVerification.updateMany({
        where: { id: row.id, status: VerificationStatus.PENDING },
        data: {
          status: approved
            ? VerificationStatus.APPROVED
            : VerificationStatus.REJECTED,
          reviewedById: admin.id,
          reviewedAt: new Date(),
          rejectionReason: approved ? null : "Rejected by admin",
          documentPath: null,
        },
      });
      if (updated.count === 0) {
        throw new Error("already-reviewed");
      }
      await tx.user.update({
        where: { id: row.userId },
        data: { isVerified: approved },
      });
      await tx.adminActionLog.create({
        data: {
          adminId: admin.id,
          action: approved ? "APPROVE_VERIFICATION" : "REJECT_VERIFICATION",
          targetType: "USER",
          targetId: row.userId,
        },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "already-reviewed") {
      return { error: "This request was already reviewed in another tab." };
    }
    return {
      error:
        "This member is no longer on Avancado, or the request could not be updated.",
    };
  }

  // Tell the member the result. The review is already saved, so a failed
  // notification should not undo it.
  try {
    await createNotification({
      userId: row.userId,
      type: approved ? "VERIFICATION_APPROVED" : "VERIFICATION_REJECTED",
    });
  } catch (error) {
    console.error("Verification notification could not be sent.", error);
  }

  if (row.documentPath) {
    const removed = await deleteIdDocument(row.documentPath);
    if (!removed) {
      console.error("ID file could not be deleted after review.");
    }
  }

  revalidatePath(USERS_PATH);
  revalidatePath("/admin");
  revalidatePath("/profile/me");
  return { error: null };
}

export async function approveVerification(
  formData: FormData,
): Promise<VerificationActionResult> {
  return reviewVerification(formData, "approve");
}

export async function rejectVerification(
  formData: FormData,
): Promise<VerificationActionResult> {
  return reviewVerification(formData, "reject");
}
