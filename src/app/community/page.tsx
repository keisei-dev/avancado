import { connection } from "next/server";
import { hasDatabaseEnv } from "@/lib/auth/admin";
import { getCurrentMember, isAdminMember } from "@/lib/auth/member";
import { CommunityFeed } from "@/components/community/community-feed";
import type { CommunityPostView } from "@/components/community/post-card";

export const instant = false;
export default async function CommunityPage({
  searchParams,
}: PageProps<"/community">) {
  await connection();
  const query = await searchParams;
  const member = await getCurrentMember();
  let posts: CommunityPostView[] = [];
  let sitters: {
    id: string;
    name: string;
    image: string | null;
    rating: number;
    sits: number;
  }[] = [];
  let unavailable = !hasDatabaseEnv();
  if (!unavailable) {
    try {
      const { prisma } = await import("@/lib/prisma/client");
      const rows = await prisma.communityPost.findMany({
        where: {
          status: { not: "HIDDEN" },
          author: { accountStatus: "ACTIVE" },
        },
        include: {
          author: {
            select: { id: true, name: true, image: true, isVerified: true },
          },
          likes: {
            where: {
              userId: member?.id ?? "00000000-0000-0000-0000-000000000000",
            },
            select: { userId: true },
          },
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 60,
      });
      posts = rows.map(({ likes, ...post }) => ({
        ...post,
        liked: likes.length > 0,
      }));
      const { getTrustedSitters } =
        await import("@/lib/sitter-board/get-trusted-sitters");
      sitters = await getTrustedSitters();
    } catch {
      unavailable = true;
    }
  }
  return (
    <CommunityFeed
      posts={posts}
      sitters={sitters}
      member={
        member
          ? {
              id: member.id,
              name: member.name,
              image: member.image,
              isAdmin: isAdminMember(member),
            }
          : null
      }
      unavailable={unavailable}
      posted={query.posted === "1"}
    />
  );
}
