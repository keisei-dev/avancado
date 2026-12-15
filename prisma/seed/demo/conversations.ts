import { prisma } from "../client";
import { seedUuid } from "./helpers";
import { userId, type DemoUserKey } from "./users";

const MINUTE = 60 * 1000;

type ConversationSeed = {
  key: string;
  type: "SITTING" | "LOST_FOUND";
  contextKey: string; // The key of the request ("2403") or the post ("5").
  owner: DemoUserKey; // The author of the request or post.
  initiator: DemoUserKey; // Who started the chat (the applicant, or the person who saw the pet).
  unreadFor: readonly DemoUserKey[]; // Participants who have NOT read the latest messages yet.
  archivedBy: readonly DemoUserKey[];
  messages: readonly (readonly [DemoUserKey, number, string])[]; // [sender, minutes ago, text]
};

// Every login account has at least one chat, so each person can show Messages.
const conversations: readonly ConversationSeed[] = [
  // ---------- Maya ----------
  {
    key: "daniel-2403",
    type: "SITTING",
    contextKey: "2403",
    owner: "maya",
    initiator: "daniel",
    unreadFor: ["maya"],
    archivedBy: [],
    messages: [
      [
        "daniel",
        150,
        "Hi Maya! I’m looking forward to meeting Sunny on Saturday. Is there anything special I should bring?",
      ],
      [
        "maya",
        137,
        "His harness and treats will be by the door. He loves the beach route near Kitsilano.",
      ],
      ["daniel", 126, "Perfect. I’ll send a photo update after our walk."],
    ],
  },
  {
    key: "ava-5",
    type: "LOST_FOUND",
    contextKey: "5",
    owner: "maya",
    initiator: "ava",
    unreadFor: ["maya"],
    archivedBy: [],
    messages: [
      [
        "ava",
        45,
        "Hi! I think I found Luna. A shy grey tabby with a pink collar is hiding under the stairs at 2150 W 5th.",
      ],
    ],
  },
  {
    key: "noah-2407",
    type: "SITTING",
    contextKey: "2407",
    owner: "noah",
    initiator: "maya",
    unreadFor: [],
    archivedBy: [],
    messages: [
      [
        "noah",
        1500,
        "Thanks for offering to help with Milo! The leash is on the hook by the door.",
      ],
      [
        "maya",
        1496,
        "Great, I’ll be there at 1:30. Does he get treats on walks?",
      ],
      ["noah", 1490, "Yes, two or three. He’ll remind you!"],
    ],
  },
  {
    key: "ava-2402",
    type: "SITTING",
    contextKey: "2402",
    owner: "maya",
    initiator: "ava",
    unreadFor: [],
    archivedBy: ["maya"],
    messages: [
      [
        "ava",
        57500,
        "Luna’s all set. Food and water refreshed, and she played with the feather toy.",
      ],
      ["maya", 57496, "Thank you so much, Ava!"],
    ],
  },
  // ---------- Team members ----------
  {
    key: "makoto-2409",
    type: "SITTING",
    contextKey: "2409",
    owner: "joy",
    initiator: "makoto",
    unreadFor: ["makoto"],
    archivedBy: [],
    messages: [
      [
        "makoto",
        200,
        "Hi Joy! I can walk Mochi together with Kuma. What time does Tofu get dinner?",
      ],
      [
        "joy",
        185,
        "Thank you! Tofu eats at 6 PM, the wet food is in the fridge.",
      ],
      ["joy", 184, "Mochi’s leash is on the hook by the door 🐾"],
    ],
  },
  {
    key: "daniel-2413",
    type: "SITTING",
    contextKey: "2413",
    owner: "makoto",
    initiator: "daniel",
    unreadFor: ["makoto"],
    archivedBy: [],
    messages: [
      [
        "daniel",
        70,
        "Hi Makoto, Kits Beach is my usual morning route. Are Kuma and Nori okay with bigger dogs?",
      ],
    ],
  },
  {
    key: "maya-8",
    type: "LOST_FOUND",
    contextKey: "8",
    owner: "keisei",
    initiator: "maya",
    unreadFor: ["keisei"],
    archivedBy: [],
    messages: [
      [
        "maya",
        95,
        "Hi Keisei, I just saw a small dachshund with a red collar near Sunset Beach, heading toward the Burrard Bridge.",
      ],
      [
        "maya",
        94,
        "I’m staying nearby for a few minutes in case she comes back.",
      ],
    ],
  },
  {
    key: "keisei-2411",
    type: "SITTING",
    contextKey: "2411",
    owner: "eunjeong",
    initiator: "keisei",
    unreadFor: ["eunjeong"],
    archivedBy: [],
    messages: [
      [
        "keisei",
        400,
        "Hi Eunjeong! I walk the seawall every morning. Does Bori do well with small dogs?",
      ],
      [
        "eunjeong",
        380,
        "Yes, he loves them! He just pulls a bit at the start.",
      ],
      ["keisei", 370, "No problem. I’ll bring extra treats."],
    ],
  },
  {
    key: "eunjeong-2417",
    type: "SITTING",
    contextKey: "2417",
    owner: "joy",
    initiator: "eunjeong",
    unreadFor: [],
    archivedBy: [],
    messages: [
      [
        "eunjeong",
        3000,
        "Thanks for choosing me! Bori is excited to meet Mochi.",
      ],
      ["joy", 2980, "Yay! See you at noon on the day."],
    ],
  },
  {
    key: "ava-2410",
    type: "SITTING",
    contextKey: "2410",
    owner: "togo",
    initiator: "ava",
    unreadFor: ["togo"],
    archivedBy: [],
    messages: [
      [
        "ava",
        900,
        "Hi Togo! I give kidney-diet food at the clinic all the time, so Hachi is in good hands.",
      ],
    ],
  },
  {
    key: "keisei-2418",
    type: "SITTING",
    contextKey: "2418",
    owner: "togo",
    initiator: "keisei",
    unreadFor: [],
    archivedBy: [],
    messages: [
      [
        "keisei",
        21000,
        "All done! Both cats ate well. Sora had a lot to say 😄",
      ],
      ["togo", 20950, "Thank you so much, Keisei!"],
    ],
  },
];

export function conversationId(key: string) {
  return seedUuid(`conversation:${key}`);
}

export async function seedConversations() {
  let messageCount = 0;

  for (const conversation of conversations) {
    const id = conversationId(conversation.key);
    const isSitting = conversation.type === "SITTING";
    const data = {
      type: conversation.type,
      initiatorId: userId(conversation.initiator),
      sitterRequestId: isSitting
        ? seedUuid(`request:${conversation.contextKey}`)
        : null,
      postId: isSitting ? null : seedUuid(`post:${conversation.contextKey}`),
    };
    await prisma.conversation.upsert({
      where: { id },
      update: data,
      create: { id, ...data },
    });

    // A conversation has exactly two participants: the owner and the initiator.
    for (const participantKey of [conversation.owner, conversation.initiator]) {
      const participantId = userId(participantKey);
      const participantData = {
        // null = never read, so every message from the other person is unread.
        lastReadAt: conversation.unreadFor.includes(participantKey)
          ? null
          : new Date(),
        archivedAt: conversation.archivedBy.includes(participantKey)
          ? new Date(Date.now() - 39 * 24 * 60 * MINUTE)
          : null,
      };
      await prisma.conversationParticipant.upsert({
        where: {
          conversationId_userId: { conversationId: id, userId: participantId },
        },
        update: participantData,
        create: {
          conversationId: id,
          userId: participantId,
          ...participantData,
        },
      });
    }

    for (const [
      index,
      [sender, minutesAgo, text],
    ] of conversation.messages.entries()) {
      const messageId = seedUuid(`message:${conversation.key}:${index}`);
      const createdAt = new Date(Date.now() - minutesAgo * MINUTE);
      await prisma.message.upsert({
        where: { id: messageId },
        update: { content: text, createdAt },
        create: {
          id: messageId,
          conversationId: id,
          senderId: userId(sender),
          content: text,
          createdAt,
        },
      });
      messageCount += 1;
    }
  }

  console.log(
    `Seeded ${conversations.length} conversations and ${messageCount} messages.`,
  );
}
