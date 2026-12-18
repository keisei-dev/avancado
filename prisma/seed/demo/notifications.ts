import { prisma } from "../client";
import { conversationId } from "./conversations";
import { seedUuid } from "./helpers";
import { userId, type DemoUserKey } from "./users";

const MINUTE = 60 * 1000;

const myRequest = (key: string) =>
  `/sitter-board/my-requests/${seedUuid(`request:${key}`)}`;
const request = (key: string) => `/sitter-board/${seedUuid(`request:${key}`)}`;
const chat = (key: string) => `/messages/${conversationId(key)}`;

type NotificationSeed = {
  key: string;
  user: DemoUserKey;
  type: "APPLICATION_RECEIVED" | "APPLICATION_ACCEPTED" | "NEW_MESSAGE";
  title: string;
  body: string;
  linkPath: string; // The page that opens when the notification is tapped.
  minutesAgo: number;
  isRead: boolean;
};

// Every login account gets something in the bell, so each person can show it.
const notifications: readonly NotificationSeed[] = [
  // ---------- Maya ----------
  {
    key: "1",
    user: "maya",
    type: "APPLICATION_RECEIVED",
    title: "New applicant",
    body: "Makoto Arata offered to help with Sunny.",
    linkPath: myRequest("2401"),
    minutesAgo: 20,
    isRead: false,
  },
  {
    key: "2",
    user: "maya",
    type: "NEW_MESSAGE",
    title: "New message",
    body: "Ava Brooks sent you a message about Luna.",
    linkPath: chat("ava-5"),
    minutesAgo: 45,
    isRead: false,
  },
  {
    key: "3",
    user: "maya",
    type: "APPLICATION_ACCEPTED",
    title: "You were chosen as the sitter",
    body: "Noah Williams confirmed you as Milo’s sitter.",
    linkPath: request("2407"),
    minutesAgo: 1500,
    isRead: true,
  },
  // ---------- Team members ----------
  {
    key: "4",
    user: "makoto",
    type: "APPLICATION_RECEIVED",
    title: "New applicant",
    body: "Daniel Kim offered to walk Kuma and Nori.",
    linkPath: myRequest("2413"),
    minutesAgo: 70,
    isRead: false,
  },
  {
    key: "5",
    user: "makoto",
    type: "NEW_MESSAGE",
    title: "New message",
    body: "Joy Happy replied about Mochi and Tofu.",
    linkPath: chat("makoto-2409"),
    minutesAgo: 184,
    isRead: false,
  },
  {
    key: "6",
    user: "joy",
    type: "APPLICATION_RECEIVED",
    title: "New applicant",
    body: "Makoto Arata offered to help with Mochi and Tofu.",
    linkPath: myRequest("2409"),
    minutesAgo: 200,
    isRead: false,
  },
  {
    key: "7",
    user: "keisei",
    type: "NEW_MESSAGE",
    title: "New message",
    body: "Maya Thompson may have seen Hana near Sunset Beach.",
    linkPath: chat("maya-8"),
    minutesAgo: 94,
    isRead: false,
  },
  {
    key: "8",
    user: "eunjeong",
    type: "NEW_MESSAGE",
    title: "New message",
    body: "Keisei Kondo sent you a message about Bori.",
    linkPath: chat("keisei-2411"),
    minutesAgo: 370,
    isRead: false,
  },
  {
    key: "9",
    user: "eunjeong",
    type: "APPLICATION_ACCEPTED",
    title: "You were chosen as the sitter",
    body: "Joy Happy confirmed you as Mochi’s sitter.",
    linkPath: request("2417"),
    minutesAgo: 3010,
    isRead: true,
  },
  {
    key: "10",
    user: "togo",
    type: "NEW_MESSAGE",
    title: "New message",
    body: "Ava Brooks sent you a message about Sora and Hachi.",
    linkPath: chat("ava-2410"),
    minutesAgo: 900,
    isRead: false,
  },
];

export async function seedNotifications() {
  for (const notification of notifications) {
    const id = seedUuid(`notification:${notification.key}`);
    const data = {
      userId: userId(notification.user),
      type: notification.type,
      title: notification.title,
      body: notification.body,
      linkPath: notification.linkPath,
      isRead: notification.isRead,
      createdAt: new Date(Date.now() - notification.minutesAgo * MINUTE),
    };
    await prisma.notification.upsert({
      where: { id },
      update: data,
      create: { id, ...data },
    });
  }

  console.log(`Seeded ${notifications.length} notifications.`);
}
