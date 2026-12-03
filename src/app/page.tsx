import Hero from "@/components/home/home-hero";
import LostPetCard from "@/components/home/lost-pet-card";
import TrustedSittersCard from "@/components/home/trusted-sitters-card";
import { getCurrentMember } from "@/lib/auth/member";
import { getHomeData } from "@/lib/home/get-home-data";

import PetLivingCard from "@/components/home/pet-living-card";
import SitterNeedCard from "@/components/home/sitter-need-card";
import PetPlaceCard from "@/components/home/pet-place-card";
import CommunityPostCard from "@/components/home/community-post-card";

export const instant = false;

export default async function Home() {
  const member = await getCurrentMember();
  const {
    lostPets,
    sitters,
    lostCount,
    openRequests,
    sitterNeeds,
    heroPet,
    neighbourPets,
    places,
    communityPosts,
  } = await getHomeData(member?.id ?? null);

  return (
    <main className="grid gap-8 p-6 sm:p-8 xl:grid-cols-[1fr_320px] max-w-[1200px] mx-auto">
      <div className="flex min-w-0 flex-col gap-8">
        <Hero
          name={member?.name ?? null}
          heroPet={heroPet}
          lostCount={lostCount}
          openRequests={openRequests}
        />
        <hr className="border-line" />
        <PetLivingCard pets={neighbourPets} loggedIn={member !== null} />
        <hr className="border-line" />
        <SitterNeedCard sitterNeeds={sitterNeeds} />
        <hr className="border-line" />
        <CommunityPostCard communityPosts={communityPosts} />
        <hr className="border-line" />
        <PetPlaceCard places={places} />
      </div>

      <aside className="sticky top-24 hidden w-[320px] self-start flex-col gap-5 xl:flex">
        <LostPetCard lostPets={lostPets} />
        <TrustedSittersCard sitters={sitters} />
        {/* <p className="text-xs leading-relaxed text-muted">
          Avancado · Made for Vancouver’s pets and their people.
        </p> */}
      </aside>
    </main>
  );
}
