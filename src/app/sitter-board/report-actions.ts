"use server";

import { revalidatePath } from "next/cache";
import { ReportStatus } from "@/generated/prisma/client";
import { assertNotAdmin } from "@/lib/auth/admin";
import { getCurrentMember } from "@/lib/auth/member";
import { prisma } from "@/lib/prisma/client";
import {
  isSitterReportReason,
  OTHER_DETAILS_MAX,
  otherReason,
} from "@/lib/report/sitter-reasons";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ReportSitterRequestResult =
  { ok: true } | { ok: false; error: string };

export async function reportSitterRequest(
  formData: FormData,
): Promise<ReportSitterRequestResult> {
  const blocked = await assertNotAdmin();
  if (blocked) {
    return { ok: false, error: blocked };
  }

  const member = await getCurrentMember();
  if (!member) {
    return { ok: false, error: "Please sign in to report this request." };
  }

  const requestId = String(formData.get("requestId") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim();

  if (!UUID_PATTERN.test(requestId)) {
    return { ok: false, error: "This request could not be found." };
  }
  if (!reason || !isSitterReportReason(reason)) {
    return { ok: false, error: "Choose a reason for this report." };
  }

  const details = String(formData.get("details") ?? "").trim();
  if (reason === "Other") {
    if (!details) return { ok: false, error: "Tell us what is wrong." };
    if (details.length > OTHER_DETAILS_MAX) {
      return {
        ok: false,
        error: `Keep it under ${OTHER_DETAILS_MAX} characters.`,
      };
    }
  }

  const request = await prisma.sitterRequest.findUnique({
    where: { id: requestId },
    select: { id: true, authorId: true },
  });
  if (!request) {
    return { ok: false, error: "This request could not be found." };
  }
  if (request.authorId === member.id) {
    return { ok: false, error: "You can't report your own request." };
  }

  const existing = await prisma.report.findFirst({
    where: {
      reporterId: member.id,
      requestId,
      status: ReportStatus.OPEN,
    },
    select: { id: true },
  });
  if (existing) {
    return { ok: false, error: "You've already reported this request." };
  }

  await prisma.report.create({
    data: {
      reporterId: member.id,
      requestId,
      reason: reason === "Other" ? otherReason(details) : reason,
      status: ReportStatus.OPEN,
    },
  });

  revalidatePath(`/sitter-board/${requestId}`);
  // TODO: Admin Sitter Requests (Sprint 3) should list OPEN reports with requestId set.
  revalidatePath("/admin/sitter-requests");

  return { ok: true };
}
