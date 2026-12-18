import { prisma } from "@/lib/prisma/client";

export async function getTrustedSitters() {
  const candidates = await prisma.user.findMany({
    where: { isVerified: true, accountStatus: "ACTIVE" },
    select: {
      id: true,
      name: true,
      image: true,
      reviewsReceived: {
        where: { status: "ACTIVE" },
        select: { rating: true },
      },
      _count: {
        select: {
          sitterApplications: {
            where: { status: "ACCEPTED", request: { status: "DONE" } },
          },
          communityPosts: {
            where: { status: "ACTIVE" },
          },
        },
      },
    },
  });

  return candidates
    .filter((user) => user._count.sitterApplications >= 1)
    .map((user) => {
      const ratings = user.reviewsReceived.map((review) => review.rating);
      const total = ratings.reduce((sum, rating) => sum + rating, 0);
      return {
        id: user.id,
        name: user.name,
        image: user.image,
        sits: user._count.sitterApplications,
        rating: ratings.length ? total / ratings.length : 0,
        communityPosts: user._count.communityPosts,
      };
    })
    .sort((a, b) => {
      // Rule 1: more finished sits first
      if (b.sits !== a.sits) return b.sits - a.sits;
      // Rule 2: same number of sits → higher stars first
      if (b.rating !== a.rating) return b.rating - a.rating;
      // Rule 3: same stars → more active community posts first
      return b.communityPosts - a.communityPosts;
    })
    .slice(0, 3);
}
