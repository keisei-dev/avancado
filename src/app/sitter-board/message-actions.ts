"use server";

import { RequestStatus } from "@/generated/prisma/client";
import { assertNotAdmin } from "@/lib/auth/admin";
import { getCurrentMember } from "@/lib/auth/member";
import { prisma } from "@/lib/prisma/client";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type OpenChatResult =
  { ok: true; conversationId: string } | { ok: false; error: string };

// The owner passes the applicant's id. An applicant passes nothing.
export async function openRequestChat(
  requestId: string,
  applicantId?: string,
): Promise<OpenChatResult> {
  const blocked = await assertNotAdmin();
  if (blocked) return { ok: false, error: blocked };

  const member = await getCurrentMember();
  if (!member) return { ok: false, error: "Please sign in to send a message." };
  if (
    !UUID_PATTERN.test(requestId) ||
    (applicantId && !UUID_PATTERN.test(applicantId))
  ) {
    return { ok: false, error: "This chat could not be opened." };
  }

  try {
    const request = await prisma.sitterRequest.findFirst({
      where: { id: requestId, status: { not: RequestStatus.HIDDEN } },
      select: { id: true, authorId: true },
    });
    if (!request)
      return { ok: false, error: "This request could not be found." };

    const isOwner = request.authorId === member.id;
    // The applicant always starts the chat, so both sides open the same one
    const sitterId = isOwner ? applicantId : member.id;
    if (!sitterId || sitterId === request.authorId) {
      return { ok: false, error: "This chat could not be opened." };
    }

    const applied = await prisma.sitterApply.findUnique({
      where: { requestId_applicantId: { requestId, applicantId: sitterId } },
      select: { id: true },
    });
    if (!applied)
      return {
        ok: false,
        error: "Only applicants can chat about this request.",
      };

    const conversation = await prisma.conversation.upsert({
      where: {
        sitterRequestId_initiatorId: {
          sitterRequestId: requestId,
          initiatorId: sitterId,
        },
      },
      update: {},
      create: {
        type: "SITTING",
        sitterRequestId: requestId,
        initiatorId: sitterId,
        participants: {
          create: [{ userId: sitterId }, { userId: request.authorId }],
        },
      },
      select: { id: true },
    });

    // Show it again if I archived it
    await prisma.conversationParticipant.updateMany({
      where: { conversationId: conversation.id, userId: member.id },
      data: { archivedAt: null },
    });

    return { ok: true, conversationId: conversation.id };
  } catch (error) {
    console.error("Failed to open chat:", error);
    return { ok: false, error: "This chat could not be opened." };
  }
}
