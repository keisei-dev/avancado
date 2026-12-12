"use server";

import { revalidatePath } from "next/cache";
import { ReportStatus, RequestStatus } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma/client";
import { createNotification } from "@/lib/notifications/create";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ADMIN_SITTER_PATH = "/admin/sitter-requests";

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
      targetType: "REQUEST",
      targetId,
      note: note ?? null,
    },
  });
}

function revalidateSitter(requestId: string) {
  revalidatePath(ADMIN_SITTER_PATH);
  revalidatePath("/sitter-board", "layout");
  revalidatePath(`/sitter-board/${requestId}`);
}

async function resolveOpenRequestReports(requestId: string, adminId: string) {
  await prisma.report.updateMany({
    where: { requestId, status: ReportStatus.OPEN },
    data: {
      status: ReportStatus.RESOLVED,
      handledById: adminId,
      handledAt: new Date(),
    },
  });
}

async function notifyRequestHidden(requestId: string) {
  try {
    const request = await prisma.sitterRequest.findUnique({
      where: { id: requestId },
      select: { authorId: true },
    });
    if (!request) return;

    await createNotification({
      userId: request.authorId,
      type: "CONTENT_HIDDEN",
      contentLabel: "your sitter request",
    });
  } catch (error) {
    console.error("Could not send the content hidden notification.", error);
  }
}

export async function hideSitterRequest(
  formData: FormData,
): Promise<{ ok: boolean }> {
  const admin = await requireAdmin();
  const requestId = readId(formData, "requestId");
  if (!requestId) return { ok: false };

  const result = await prisma.sitterRequest.updateMany({
    where: { id: requestId, status: { not: RequestStatus.HIDDEN } },
    data: { status: RequestStatus.HIDDEN },
  });
  if (!result.count) return { ok: false };

  await resolveOpenRequestReports(requestId, admin.id);
  await logAdminAction(admin.id, "HIDE_REQUEST", requestId);
  await notifyRequestHidden(requestId);
  revalidateSitter(requestId);
  return { ok: true };
}

export async function restoreSitterRequest(
  formData: FormData,
): Promise<{ ok: boolean }> {
  const admin = await requireAdmin();
  const requestId = readId(formData, "requestId");
  if (!requestId) return { ok: false };

  // Unhide always restores OPEN. MATCHED/DONE/CANCELLED are not stored separately from HIDDEN.
  const result = await prisma.sitterRequest.updateMany({
    where: { id: requestId, status: RequestStatus.HIDDEN },
    data: { status: RequestStatus.OPEN },
  });
  if (!result.count) return { ok: false };

  await logAdminAction(admin.id, "RESTORE_REQUEST", requestId);
  revalidateSitter(requestId);
  return { ok: true };
}

export type DeleteSitterRequestResult = {
  error: string | null;
};

export async function deleteSitterRequest(
  formData: FormData,
): Promise<DeleteSitterRequestResult> {
  const admin = await requireAdmin();
  const requestId = readId(formData, "requestId");
  if (!requestId) {
    return { error: "This request could not be deleted." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.sitterApply.deleteMany({ where: { requestId } });
      await tx.sittingReport.deleteMany({ where: { requestId } });
      await tx.review.deleteMany({ where: { requestId } });
      await tx.report.deleteMany({ where: { requestId } });
      await tx.conversation.deleteMany({
        where: { sitterRequestId: requestId },
      });
      await tx.sitterRequest.delete({ where: { id: requestId } });
      await tx.adminActionLog.create({
        data: {
          adminId: admin.id,
          action: "DELETE_REQUEST",
          targetType: "REQUEST",
          targetId: requestId,
        },
      });
    });
  } catch {
    return {
      error: "This request could not be deleted. Try again.",
    };
  }

  revalidateSitter(requestId);
  return { error: null };
}

export async function resolveSitterReport(formData: FormData) {
  const admin = await requireAdmin();
  const reportId = readId(formData, "reportId");
  if (!reportId) return;

  const report = await prisma.report.findFirst({
    where: {
      id: reportId,
      requestId: { not: null },
      status: ReportStatus.OPEN,
    },
    select: { id: true, requestId: true },
  });
  if (!report?.requestId) return;

  await prisma.report.update({
    where: { id: report.id },
    data: {
      status: ReportStatus.RESOLVED,
      handledById: admin.id,
      handledAt: new Date(),
    },
  });
  await logAdminAction(admin.id, "RESOLVE_REQUEST_REPORT", report.requestId);
  revalidateSitter(report.requestId);
}

export async function dismissSitterReport(
  formData: FormData,
): Promise<{ ok: boolean }> {
  const admin = await requireAdmin();
  const reportId = readId(formData, "reportId");
  if (!reportId) return { ok: false };

  const report = await prisma.report.findFirst({
    where: {
      id: reportId,
      requestId: { not: null },
      status: ReportStatus.OPEN,
    },
    select: { id: true, requestId: true },
  });
  if (!report?.requestId) return { ok: false };

  await prisma.report.update({
    where: { id: report.id },
    data: {
      status: ReportStatus.DISMISSED,
      handledById: admin.id,
      handledAt: new Date(),
    },
  });
  await logAdminAction(admin.id, "DISMISS_REQUEST_REPORT", report.requestId);
  revalidateSitter(report.requestId);
  return { ok: true };
}
