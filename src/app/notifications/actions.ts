"use server";

import { revalidatePath } from "next/cache";
import { getCurrentMember } from "@/lib/auth/member";
import { markAllAsRead, markAsRead } from "@/lib/notifications/mutations";
import {
  NOTIFICATION_GROUPS,
  type NotificationGroupId,
} from "@/lib/notifications/groups";
import { saveEnabledGroups } from "@/lib/notifications/preferences";
import type { SaveState } from "@/app/profile/me/action";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Marks every unread notification of the logged-in user as read.
export async function markAllReadAction() {
  const member = await getCurrentMember();
  if (!member) return;

  await markAllAsRead(member.id);
  revalidatePath("/", "layout"); // Refresh
}

// Marks one notification as read.
export async function markReadAction(notificationId: string) {
  const member = await getCurrentMember();
  if (!member) return;

  // The id comes from the browser, so never trust it: check its shape first.
  if (!UUID_PATTERN.test(notificationId)) return;

  await markAsRead(member.id, notificationId);
  revalidatePath("/", "layout");
}

// Saves the switches in Account settings > Notifications.
// The form sends one hidden input named "groups" for every switch that is ON.
export async function updateNotificationSettings(
  _previous: SaveState,
  form: FormData,
): Promise<SaveState> {
  const member = await getCurrentMember();
  if (!member) return { error: "Please sign in again.", saved: false };

  // Never trust the browser: keep only the switch ids we know.
  const known: string[] = NOTIFICATION_GROUPS.map((group) => group.id);
  const enabled = form
    .getAll("groups")
    .filter((value): value is NotificationGroupId =>
      known.includes(String(value)),
    );

  await saveEnabledGroups(member.id, enabled);
  revalidatePath("/profile/me", "layout");
  return { error: "", saved: true };
}
