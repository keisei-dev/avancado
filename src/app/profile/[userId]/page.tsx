import { notFound, redirect } from "next/navigation";
import ProfileSummaryCard from "@/components/profile/profile-summary-card";
import { getCurrentMember } from "@/lib/auth/member";
import { ProfileTabs } from "@/components/profile/profile-tabs";
import type { CommunityPostView } from "@/components/community/post-card";
import { getProfileData } from "@/lib/profile/get-profile-data";
import { BackButton } from "@/components/profile/back-button";

export const instant = false;
export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const member = await getCurrentMember();
  if (!member) redirect("/login");

  if (userId === member.id) redirect("/profile/me");

  const data = await getProfileData(userId, member.id);
  if (!data) notFound(); // missing or suspended user → 404 page

  const publicUser = data.user;

  const communityPosts: CommunityPostView[] = data.postRows.map(
    ({ likes, ...post }) => ({ ...post, liked: likes.length > 0 }),
  );

  return (
    <main className="mx-auto w-full max-w-[1200px] p-4 sm:p-8">
      <div className="mb-4 flex items-center gap-4">
        <BackButton>Back</BackButton>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[320px_1fr]">
        <div className="">
          <ProfileSummaryCard
            user={publicUser}
            canEdit={false}
            pets={data.pets}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <ProfileTabs
            posts={communityPosts.length}
            name={publicUser.name}
            areaName={publicUser.areaName}
            createdAt={publicUser.createdAt}
            rating={data.sitterRating._avg.rating}
            reviewCount={data.sitterRating._count._all}
            completedSits={data.completedSits}
            ownerGood={data.ownerGood}
            ownerReviews={data.ownerReviews}
            bio={publicUser.bio}
            careSpecies={publicUser.careSpecies}
            certificateName={publicUser.certificateName}
            certificateIssuedBy={publicUser.certificateIssuedBy}
            sittingExperience={publicUser.sittingExperience}
            reviews={data.reviews}
            communityPosts={communityPosts}
            member={{ id: member.id, name: member.name, image: member.image }}
          />
        </div>
      </div>
    </main>
  );
}
