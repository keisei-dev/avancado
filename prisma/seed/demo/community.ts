import { prisma } from "../client";
import { seedUuid } from "./helpers";
import { photos } from "./photos";
import { userId, type DemoUserKey } from "./users";

const MINUTE = 60 * 1000;

type PostSeed = {
  key: string;
  author: DemoUserKey;
  type: "GENERAL" | "LOST_PET";
  status: "ACTIVE" | "FOUND"; // FOUND is only for LOST_PET posts.
  imageUrl: string;
  location: string; // For a lost pet: "last seen near ..." on the home page.
  minutesAgo: number;
  caption: string;
  likedBy: readonly DemoUserKey[];
};

// The home page shows the 6 newest posts and the 3 newest ACTIVE lost pets,
// so the newest posts below are a mix of authors and post types.
// likeCount is calculated from likedBy, so it always matches the PostLike rows.
const posts: readonly PostSeed[] = [
  // ---------- Newest (home page) ----------
  {
    key: "6",
    author: "togo",
    type: "GENERAL",
    status: "ACTIVE",
    imageUrl: photos.sleepyCat,
    location: "Commercial Drive",
    minutesAgo: 25,
    caption:
      "Hachi found the only sunny spot in the apartment and has not moved for three hours.",
    likedBy: ["joy", "keisei", "ava", "lucas"],
  },
  {
    key: "4",
    author: "ethan",
    type: "LOST_PET",
    status: "ACTIVE",
    imageUrl: photos.cat1,
    location: "East 12th Ave",
    minutesAgo: 38,
    caption:
      "LOST PET: Ginger slipped out near East 12th Avenue last night. She is shy, wearing a teal collar, and may be hiding under porches. Please message me if seen.",
    likedBy: ["maya", "ava", "lucas", "togo"],
  },
  {
    key: "5",
    author: "maya",
    type: "LOST_PET",
    status: "ACTIVE",
    imageUrl: photos.cat3,
    location: "Kitsilano",
    minutesAgo: 60,
    caption:
      "LOST PET: Luna slipped out of our Kitsilano apartment this morning. Grey tabby, very shy, pink collar with a bell. Please message me if you see her.",
    likedBy: ["ava", "daniel", "liam", "sophia", "emily", "makoto"],
  },
  {
    key: "7",
    author: "joy",
    type: "GENERAL",
    status: "ACTIVE",
    imageUrl: photos.corgi,
    location: "Trout Lake",
    minutesAgo: 90,
    caption:
      "Mochi’s first time at the Trout Lake off-leash area. Ten minutes of nonstop zoomies!",
    likedBy: ["makoto", "eunjeong", "togo", "keisei", "maya", "noah"],
  },
  {
    key: "1",
    author: "maya",
    type: "GENERAL",
    status: "ACTIVE",
    imageUrl: photos.dog1,
    location: "Kitsilano Beach",
    minutesAgo: 120,
    caption:
      "Found the perfect sunset spot after our long walk. Sunny refused to leave until the very last ray disappeared.",
    likedBy: [
      "daniel",
      "ava",
      "liam",
      "marcus",
      "sophia",
      "noah",
      "emily",
      "joy",
    ],
  },
  {
    key: "8",
    author: "keisei",
    type: "LOST_PET",
    status: "ACTIVE",
    imageUrl: photos.dachshund,
    location: "English Bay",
    minutesAgo: 180,
    caption:
      "LOST PET: Hana, a small black and tan dachshund, ran off near English Bay this afternoon. Red collar, very friendly. Please message me if you see her!",
    likedBy: ["eunjeong", "sophia", "makoto", "joy", "daniel"],
  },
  // ---------- Older ----------
  {
    key: "9",
    author: "eunjeong",
    type: "GENERAL",
    status: "ACTIVE",
    imageUrl: photos.husky,
    location: "False Creek Seawall",
    minutesAgo: 300,
    caption:
      "8 km on the seawall this morning and Bori still wants more. Husky energy is real.",
    likedBy: ["keisei", "joy", "marcus", "grace"],
  },
  {
    key: "10",
    author: "makoto",
    type: "GENERAL",
    status: "ACTIVE",
    imageUrl: photos.corgiBeach,
    location: "Kitsilano Beach",
    minutesAgo: 600,
    caption:
      "Rainy morning, happy corgi. Kuma does not care about the weather as long as there is sand.",
    likedBy: ["joy", "togo", "liam", "daniel", "maya"],
  },
  {
    key: "16",
    author: "makoto",
    type: "GENERAL",
    status: "ACTIVE",
    imageUrl: photos.bostonTerrier,
    location: "Kitsilano",
    minutesAgo: 1500,
    caption:
      "Nori after her first puppy class. Learned “sit”, forgot it five minutes later.",
    likedBy: ["joy", "eunjeong", "keisei"],
  },
  {
    key: "2",
    author: "liam",
    type: "GENERAL",
    status: "ACTIVE",
    imageUrl: photos.dog3,
    location: "Spanish Banks",
    minutesAgo: 1800,
    caption: "Made three new friends at the beach today.",
    likedBy: ["maya", "daniel", "noah"],
  },
  {
    key: "11",
    author: "sophia",
    type: "LOST_PET",
    status: "FOUND",
    imageUrl: photos.dog3,
    location: "West End",
    minutesAgo: 2900,
    caption:
      "FOUND: Coco is home safe! A neighbour spotted her near Denman Street. Thank you all for sharing.",
    likedBy: ["keisei", "daniel", "maya", "ava", "joy", "marcus"],
  },
  {
    key: "12",
    author: "ava",
    type: "GENERAL",
    status: "ACTIVE",
    imageUrl: photos.gingerWhiteCat,
    location: "Coal Harbour",
    minutesAgo: 3100,
    caption: "Miso supervising my work-from-home day. Very strict manager.",
    likedBy: ["togo", "maya"],
  },
  {
    key: "3",
    author: "ava",
    type: "GENERAL",
    status: "ACTIVE",
    imageUrl: photos.dog2,
    location: "Stanley Park Seawall",
    minutesAgo: 4320,
    caption:
      "Coffee stop before our seawall adventure. The team even brought Poppy her own water bowl.",
    likedBy: ["maya", "marcus"],
  },
  {
    key: "13",
    author: "joy",
    type: "GENERAL",
    status: "ACTIVE",
    imageUrl: photos.orangeCat,
    location: "Mount Pleasant",
    minutesAgo: 4500,
    caption:
      "Tofu has discovered the heated floor. We may never see him again.",
    likedBy: ["togo", "makoto", "eunjeong"],
  },
  {
    key: "15",
    author: "togo",
    type: "LOST_PET",
    status: "FOUND",
    imageUrl: photos.siameseCat,
    location: "Commercial Drive",
    minutesAgo: 5800,
    caption:
      "FOUND: Sora was hiding in the neighbour’s garage the whole time. Thank you for the messages, everyone!",
    likedBy: ["joy", "keisei", "lucas", "ava"],
  },
  {
    key: "14",
    author: "noah",
    type: "GENERAL",
    status: "ACTIVE",
    imageUrl: photos.dog5,
    location: "Queen Elizabeth Park",
    minutesAgo: 7200,
    caption:
      "Milo’s favourite stick of the week. He carried it all the way home.",
    likedBy: ["maya", "marcus", "liam"],
  },
];

export async function seedCommunity() {
  let likeTotal = 0;

  for (const post of posts) {
    const id = seedUuid(`post:${post.key}`);
    const data = {
      authorId: userId(post.author),
      type: post.type,
      imageUrl: post.imageUrl,
      caption: post.caption,
      location: post.location,
      likeCount: post.likedBy.length,
      status: post.status,
      // In update too, so "25 minutes ago" is fresh after every re-run.
      createdAt: new Date(Date.now() - post.minutesAgo * MINUTE),
    };
    await prisma.communityPost.upsert({
      where: { id },
      update: data,
      create: { id, ...data },
    });

    await prisma.postLike.createMany({
      data: post.likedBy.map((likerKey) => ({
        postId: id,
        userId: userId(likerKey),
      })),
      skipDuplicates: true,
    });
    likeTotal += post.likedBy.length;
  }

  console.log(`Seeded ${posts.length} community posts and ${likeTotal} likes.`);
}
