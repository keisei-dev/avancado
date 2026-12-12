"use server";

import { revalidatePath } from "next/cache";
import { getCurrentMember, isAdminMember } from "@/lib/auth/member";
import { accessibleConversation, uuid } from "@/lib/messages/queries";
import { prisma } from "@/lib/prisma/client";
import { createNotification } from "@/lib/notifications/create";

/**
 * Creates the "new message" notification for each recipient.
 * It goes through createNotification()
 */
async function notifyNewMessage(
  recipientIds: string[],
  conversationId: string,
  senderName: string,
) {
  await Promise.all(
    recipientIds.map(async (userId) => {
      try {
        await createNotification({
          userId,
          type: "NEW_MESSAGE",
          conversationId,
          actorName: senderName,
        });
      } catch (error) {
        console.error("Could not send the new message notification.", error);
      }
    }),
  );
}

export async function sendMessage(conversationId: string, content: string) {
  const member = await getCurrentMember();
  if (!member || isAdminMember(member))
    return { error: "Please sign in with a personal account." };
  if (
    !uuid.test(conversationId) ||
    typeof content !== "string" ||
    !content.trim() ||
    content.trim().length > 2000
  )
    return { error: "Write a message of up to 2,000 characters." };
  let recipientIds: string[];
  try {
    recipientIds = await prisma.$transaction(async (tx) => {
      const conversation = await tx.conversation.findFirst({
        where: { id: conversationId, ...accessibleConversation(member.id) },
        include: { participants: true, post: { select: { status: true } } },
      });
      const participant = conversation?.participants.find(
        (p) => p.userId === member.id,
      );
      if (
        !conversation ||
        !participant ||
        participant.archivedAt ||
        conversation.post?.status === "FOUND"
      )
        throw new Error("Unavailable");
      const message = await tx.message.create({
        data: { conversationId, senderId: member.id, content: content.trim() },
      });
      await tx.conversationParticipant.update({
        where: { conversationId_userId: { conversationId, userId: member.id } },
        data: { lastReadAt: message.createdAt },
      });
      return conversation.participants
        .filter((p) => p.userId !== member.id)
        .map((p) => p.userId);
    });
  } catch {
    return {
      error:
        "Message could not be sent. Check that the conversation is available and unarchived.",
    };
  }

  await notifyNewMessage(recipientIds, conversationId, member.name);
  revalidatePath("/messages", "layout");
  return { error: "" };
}

export async function setConversationArchived(
  conversationId: string,
  archived: boolean,
) {
  const member = await getCurrentMember();
  if (
    !member ||
    isAdminMember(member) ||
    !uuid.test(conversationId) ||
    typeof archived !== "boolean"
  )
    return { error: "Invalid conversation." };
  try {
    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, ...accessibleConversation(member.id) },
      select: { id: true },
    });
    if (!conversation) return { error: "Conversation unavailable." };
    await prisma.conversationParticipant.updateMany({
      where: {
        conversationId,
        userId: member.id,
        ...(archived
          ? {}
          : {
              conversation: {
                OR: [{ type: "SITTING" }, { post: { status: "ACTIVE" } }],
              },
            }),
      },
      data: { archivedAt: archived ? new Date() : null },
    });
  } catch {
    return { error: "Conversation could not be updated." };
  }
  revalidatePath("/messages", "layout");
  return { error: "" };
}
