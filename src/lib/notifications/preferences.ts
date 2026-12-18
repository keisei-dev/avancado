import "server-only";

import { prisma } from "@/lib/prisma/client";
import {
  NOTIFICATION_GROUPS,
  isTypeMuted,
  typesInGroup,
  type NotificationGroupId,
} from "@/lib/notifications/groups";
import type { NotificationType } from "@/types/notification";

// The types this user turned off.
async function getMutedTypes(userId: string): Promise<NotificationType[]> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { mutedNotificationTypes: true },
  });
  return user?.mutedNotificationTypes ?? [];
}

// For the settings screen: the switches that are ON.
export async function getEnabledGroups(
  userId: string,
): Promise<NotificationGroupId[]> {
  const muted = await getMutedTypes(userId);
  return NOTIFICATION_GROUPS.filter(
    (group) => !typesInGroup(group.id).some((t) => muted.includes(t)),
  ).map((group) => group.id);
}

// Saves the switches.
export async function saveEnabledGroups(
  userId: string,
  enabled: NotificationGroupId[],
) {
  const muted = NOTIFICATION_GROUPS.filter(
    (group) => !enabled.includes(group.id),
  ).flatMap((group) => typesInGroup(group.id));

  await prisma.user.update({
    where: { id: userId },
    data: { mutedNotificationTypes: muted },
  });
}

export async function isNotificationMuted(
  userId: string,
  type: NotificationType,
): Promise<boolean> {
  return isTypeMuted(type, await getMutedTypes(userId));
}
