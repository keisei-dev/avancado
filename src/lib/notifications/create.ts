import "server-only";

import { prisma } from "@/lib/prisma/client";
import { buildContent } from "@/lib/notifications/content";
import { buildLinkPath } from "@/lib/notifications/link-path";
import type { CreateNotificationInput } from "@/types/notification";
import { isNotificationMuted } from "@/lib/notifications/preferences";

// Creates one in-app notification for one user.
// Call this from a Server Action or Route Handler when an event happens.
// ======================================
// Example:
//   await createNotification({
//     userId: ownerId,
//     type: "APPLICATION_RECEIVED",
//     requestId: request.id,
//     actorName: applicant.name,
//     petName: pet.name,
//   });
// ======================================

export async function createNotification(input: CreateNotificationInput) {
  const {
    userId,
    type,
    requestId,
    conversationId,
    actorName,
    petName,
    contentLabel,
  } = input;

  // Build the link and text first, so a caller's mistake (e.g. a missing id)
  // always shows up, even when the recipient has this type turned off.
  const linkPath = buildLinkPath(type, { requestId, conversationId });
  const { title, body } = buildContent(type, {
    actorName,
    petName,
    contentLabel,
  });

  if (await isNotificationMuted(userId, type)) return null;

  return prisma.notification.create({
    data: { userId, type, title, body, linkPath },
  });
}
