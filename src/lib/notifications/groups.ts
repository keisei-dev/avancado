import type { NotificationType } from "@/types/notification";

export type NotificationGroupId = "sitting" | "messages";

// The switches shown in Settings > Notifications.
export const NOTIFICATION_GROUPS: {
  id: NotificationGroupId;
  label: string;
  hint: string;
}[] = [
  {
    id: "sitting",
    label: "Sitter requests & matches",
    hint: "Applications, matches, completed sittings and reviews",
  },
  {
    id: "messages",
    label: "New messages",
    hint: "Conversations with sitters and owners",
  },
];

const GROUP_OF_TYPE: Record<NotificationType, NotificationGroupId | "always"> =
  {
    APPLICATION_RECEIVED: "sitting",
    APPLICATION_ACCEPTED: "sitting",
    APPLICATION_REJECTED: "sitting",
    APPLICATION_WITHDRAWN: "sitting",
    MATCH_CANCELLED: "sitting",
    REQUEST_COMPLETED: "sitting",
    NEW_REVIEW: "sitting",
    NEW_MESSAGE: "messages",
    VERIFICATION_APPROVED: "always",
    VERIFICATION_REJECTED: "always",
    CONTENT_HIDDEN: "always",
  };

// All types controlled by one switch.
export function typesInGroup(group: NotificationGroupId): NotificationType[] {
  return (Object.keys(GROUP_OF_TYPE) as NotificationType[]).filter(
    (type) => GROUP_OF_TYPE[type] === group,
  );
}

// A switch is OFF when any of its types is in the muted list.
// This keeps a type added to a muted switch later muted as well.
export function isTypeMuted(
  type: NotificationType,
  muted: NotificationType[],
): boolean {
  const group = GROUP_OF_TYPE[type];
  if (group === "always") return false;
  return typesInGroup(group).some((t) => muted.includes(t));
}
