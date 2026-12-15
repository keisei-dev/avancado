import { prisma } from "../client";
import { dateTime, seedUuid } from "./helpers";
import { petId, type PetKey } from "./pets";
import { userId, type DemoUserKey } from "./users";

const HOUR = 60 * 60 * 1000;

type RequestSeed = {
  key: string;
  owner: DemoUserKey;
  pets: readonly PetKey[]; // 1 to 3 pets. The first one is the main pet (SitterRequest.petId).
  title: string;
  area: string;
  day: number; // Days from the day you run the seed (negative = past).
  start: string;
  end: string;
  minutes: number;
  postedHoursAgo: number;
  status: "OPEN" | "MATCHED" | "DONE" | "CANCELLED";
  matched?: DemoUserKey; // The chosen sitter (MATCHED and DONE only).
  description: string;
  applicants: readonly (readonly [DemoUserKey, string])[];
};

// OPEN requests use a future day, so they stay on the home page
// (it only shows OPEN requests that start after "now").
// Re-run the seed on the morning of the demo so the dates stay fresh.
const requests: readonly RequestSeed[] = [
  // ---------- OPEN ----------
  {
    key: "2408",
    owner: "emily",
    pets: ["charlie"],
    title: "Weekend walks for my gentle senior beagle",
    area: "Kitsilano",
    day: 10,
    start: "09:00",
    end: "12:00",
    minutes: 180,
    postedHoursAgo: 2,
    status: "OPEN",
    description:
      "Charlie loves calm neighbourhood walks and plenty of sniffing time. I need someone patient who can give his morning medication with breakfast, take him on a relaxed walk, and stay with him until noon.",
    applicants: [
      ["daniel", "Happy to help with Charlie."],
      ["marcus", "I love senior dogs."],
      ["ava", "I can give medication."],
      ["liam", "Free that weekend."],
    ],
  },
  {
    key: "2406",
    owner: "sophia",
    pets: ["coco"],
    title: "Morning walk near Stanley Park",
    area: "West End",
    day: 14,
    start: "07:30",
    end: "09:00",
    minutes: 90,
    postedHoursAgo: 216,
    status: "OPEN",
    description:
      "Coco needs a brisk morning loop around the seawall while I am at an early appointment. She is friendly with people and other dogs and responds well to treats.",
    applicants: [
      ["daniel", "I run the seawall daily."],
      [
        "maya",
        "Hi Sophia! I walk Sunny on the seawall most mornings and would love to bring Coco along.",
      ],
      ["keisei", "I live in the West End too, happy to help with Coco."],
    ],
  },
  {
    key: "2404",
    owner: "lucas",
    pets: ["pepper"],
    title: "Cat check-in while I visit family",
    area: "Commercial Drive",
    day: 18,
    start: "08:00",
    end: "18:30",
    minutes: 30,
    postedHoursAgo: 72,
    status: "OPEN",
    description:
      "Pepper needs two daily visits for food, fresh water, litter care, and a little playtime. She is affectionate once she gets comfortable.",
    applicants: [
      ["ava", "Cats are my favourite!"],
      ["togo", "I live five minutes away and I have two cats myself."],
      ["marcus", "Can do both visits."],
    ],
  },
  {
    key: "2401",
    owner: "maya",
    pets: ["sunny"],
    title: "Help with Sunny after my late meeting",
    area: "Kitsilano",
    day: 7,
    start: "18:00",
    end: "20:00",
    minutes: 120,
    postedHoursAgo: 1,
    status: "OPEN",
    description:
      "I am looking for a nearby neighbour to take Sunny for his evening walk, serve dinner, and keep him company until I return. He walks well on a leash, loves tennis balls, and his food is pre-measured in the pantry.",
    applicants: [
      [
        "daniel",
        "Hi! I’d love to look after Sunny because I walk large dogs every morning near Kitsilano Beach. I can stay until you are home.",
      ],
      [
        "ava",
        "Hello! I have medication experience and I’m free that evening. Happy to meet Sunny beforehand.",
      ],
      [
        "marcus",
        "Hi Maya, I do weekend care for active dogs and can bring references. Sunny looks like a sweetheart!",
      ],
      ["makoto", "I’m in Kits too. Kuma would love a new friend!"],
    ],
  },
  {
    key: "2409",
    owner: "joy",
    pets: ["mochi", "tofu"],
    title: "Mochi and Tofu need a sitter for the evening",
    area: "Mount Pleasant",
    day: 4,
    start: "17:00",
    end: "21:00",
    minutes: 240,
    postedHoursAgo: 5,
    status: "OPEN",
    description:
      "One corgi and one cat. Mochi needs a 30-minute walk and dinner. Tofu just needs his wet food at 6 PM and some company. They get along well.",
    applicants: [
      [
        "makoto",
        "I can walk Mochi with my corgi Kuma, they would be best friends.",
      ],
      ["daniel", "Happy to help with both!"],
    ],
  },
  {
    key: "2410",
    owner: "togo",
    pets: ["sora", "hachi"],
    title: "Two cats need feeding visits over the weekend",
    area: "Commercial Drive",
    day: 9,
    start: "09:00",
    end: "19:00",
    minutes: 45,
    postedHoursAgo: 20,
    status: "OPEN",
    description:
      "Morning and evening visits for Sora and Hachi. Hachi is on a kidney-care diet (wet food only). Sora will talk to you the whole time.",
    applicants: [
      ["ava", "I’m used to special diets from work. Happy to help."],
      ["joy", "Tofu says hi! I can do both visits."],
    ],
  },
  {
    key: "2411",
    owner: "eunjeong",
    pets: ["bori"],
    title: "Long walk for an energetic husky",
    area: "Yaletown",
    day: 6,
    start: "07:00",
    end: "09:00",
    minutes: 120,
    postedHoursAgo: 30,
    status: "OPEN",
    description:
      "Bori needs a long morning walk along the False Creek seawall. He pulls, so please use his harness. Very friendly with people and dogs.",
    applicants: [
      ["keisei", "I walk the seawall every morning. Count me in!"],
      ["marcus", "Big active dogs are my favourite."],
    ],
  },
  {
    key: "2412",
    owner: "keisei",
    pets: ["hana"],
    title: "Afternoon visit for my dachshund",
    area: "West End",
    day: 12,
    start: "13:00",
    end: "15:00",
    minutes: 120,
    postedHoursAgo: 48,
    status: "OPEN",
    description:
      "Hana needs a short walk to English Bay and a snack. Please carry her down the stairs because of her back.",
    applicants: [["eunjeong", "Happy to help, I’m close by in Yaletown."]],
  },
  {
    key: "2413",
    owner: "makoto",
    pets: ["kuma", "nori"],
    title: "Beach walk for two small dogs",
    area: "Kitsilano",
    day: 2,
    start: "08:00",
    end: "10:00",
    minutes: 120,
    postedHoursAgo: 8,
    status: "OPEN",
    description:
      "Kuma (corgi) and Nori (Boston terrier) need their morning walk at Kits Beach while I’m at an early class. Both are friendly. Nori is still learning leash manners.",
    applicants: [
      ["daniel", "Kits Beach is my morning route. Happy to take both."],
      ["liam", "I’m at the beach every morning anyway!"],
      ["maya", "Sunny would love to join the walk."],
    ],
  },
  {
    key: "2414",
    owner: "ava",
    pets: ["miso"],
    title: "Cat sitter for a long weekend",
    area: "Coal Harbour",
    day: 15,
    start: "10:00",
    end: "11:00",
    minutes: 60,
    postedHoursAgo: 60,
    status: "OPEN",
    description:
      "Daily visit for Miso while I’m away. Food, water, litter and a little play with his feather toy.",
    applicants: [["togo", "Cats are my specialty. Happy to visit Miso."]],
  },
  // ---------- MATCHED ----------
  {
    key: "2407",
    owner: "noah",
    pets: ["milo"],
    title: "Playful lab needs an afternoon companion",
    area: "Mount Pleasant",
    day: 5,
    start: "13:30",
    end: "17:30",
    minutes: 240,
    postedHoursAgo: 24,
    status: "MATCHED",
    matched: "maya",
    description:
      "Milo is energetic, social, and happiest after a good game of fetch. Looking for someone comfortable with larger dogs to walk, play, and serve his dinner.",
    applicants: [
      ["maya", "Milo sounds like a blast!"],
      ["joy", "I live nearby on Main Street."],
    ],
  },
  {
    key: "2403",
    owner: "maya",
    pets: ["sunny"],
    title: "Neighbour needed for Sunny’s Saturday walk",
    area: "Kitsilano",
    day: 3,
    start: "10:00",
    end: "12:00",
    minutes: 120,
    postedHoursAgo: 96,
    status: "MATCHED",
    matched: "daniel",
    description:
      "Sunny needs a relaxed beach walk and play session while I attend an appointment.",
    applicants: [
      [
        "daniel",
        "Hi! I’d love to look after Sunny because I walk large dogs every morning near Kitsilano Beach. I can stay until you are home.",
      ],
      [
        "marcus",
        "Hi Maya, I do weekend care for active dogs and can bring references. Sunny looks like a sweetheart!",
      ],
    ],
  },
  {
    key: "2417",
    owner: "joy",
    pets: ["mochi"],
    title: "Midday walk for Mochi",
    area: "Mount Pleasant",
    day: 3,
    start: "12:00",
    end: "13:00",
    minutes: 60,
    postedHoursAgo: 70,
    status: "MATCHED",
    matched: "eunjeong",
    description:
      "A one-hour walk around Main Street while I’m at work. Mochi loves sniffing every tree.",
    applicants: [
      ["eunjeong", "Bori and I would love to walk with Mochi!"],
      ["marcus", "Available at noon."],
    ],
  },
  // ---------- DONE ----------
  {
    key: "2405",
    owner: "grace",
    pets: ["biscuit"],
    title: "Quiet company during an evening appointment",
    area: "Yaletown",
    day: -10,
    start: "17:30",
    end: "21:00",
    minutes: 210,
    postedHoursAgo: 400,
    status: "DONE",
    matched: "maya",
    description:
      "Biscuit needed a calm neighbour to keep her company, serve dinner, and take one short evening walk. The sitting was completed successfully.",
    applicants: [["maya", "Happy to keep Biscuit company."]],
  },
  {
    key: "2402",
    owner: "maya",
    pets: ["luna"],
    title: "Luna’s afternoon check-in",
    area: "Kitsilano",
    day: -40,
    start: "14:00",
    end: "15:00",
    minutes: 60,
    postedHoursAgo: 800,
    status: "DONE",
    matched: "ava",
    description:
      "A neighbour checked Luna’s food, refreshed her water, and spent some quiet playtime with her.",
    applicants: [["ava", "Happy to check on Luna. I’m great with shy cats."]],
  },
  {
    key: "2415",
    owner: "eunjeong",
    pets: ["bori"],
    title: "Evening walk for Bori",
    area: "Yaletown",
    day: -20,
    start: "18:00",
    end: "19:30",
    minutes: 90,
    postedHoursAgo: 560,
    status: "DONE",
    matched: "joy",
    description: "Bori needed a long evening walk while I worked late.",
    applicants: [["joy", "Mochi and I can come by after work."]],
  },
  {
    key: "2418",
    owner: "togo",
    pets: ["sora", "hachi"],
    title: "Weekend feeding visits for two cats",
    area: "Commercial Drive",
    day: -15,
    start: "09:00",
    end: "10:00",
    minutes: 60,
    postedHoursAgo: 450,
    status: "DONE",
    matched: "keisei",
    description: "Morning feeding and litter for Sora and Hachi.",
    applicants: [["keisei", "Happy to help with both cats."]],
  },
  // ---------- CANCELLED ----------
  {
    key: "2416",
    owner: "keisei",
    pets: ["hana"],
    title: "Overnight stay for Hana",
    area: "West End",
    day: 8,
    start: "18:00",
    end: "23:00",
    minutes: 300,
    postedHoursAgo: 120,
    status: "CANCELLED",
    description: "Plans changed, so I no longer need a sitter. Thank you!",
    applicants: [],
  },
];

// Review text written for this seed. Both sides review each other after DONE.
const reviews = [
  {
    key: "2402-maya-ava",
    request: "2402",
    reviewer: "maya",
    reviewee: "ava",
    rating: 5,
    comment:
      "Ava was wonderful with Luna. She sent a photo update and left everything tidy.",
  },
  {
    key: "2402-ava-maya",
    request: "2402",
    reviewer: "ava",
    reviewee: "maya",
    rating: 5,
    comment:
      "Maya’s instructions were clear and Luna was relaxed the whole visit.",
  },
  {
    key: "2405-grace-maya",
    request: "2405",
    reviewer: "grace",
    reviewee: "maya",
    rating: 5,
    comment:
      "Maya kept Biscuit calm and followed every note. Highly recommended.",
  },
  {
    key: "2405-maya-grace",
    request: "2405",
    reviewer: "maya",
    reviewee: "grace",
    rating: 5,
    comment: "Biscuit is a sweetheart and Grace was easy to coordinate with.",
  },
  {
    key: "2415-eunjeong-joy",
    request: "2415",
    reviewer: "eunjeong",
    reviewee: "joy",
    rating: 5,
    comment:
      "Joy and Mochi gave Bori the best evening walk. He slept all night!",
  },
  {
    key: "2415-joy-eunjeong",
    request: "2415",
    reviewer: "joy",
    reviewee: "eunjeong",
    rating: 5,
    comment: "Bori is a gentle giant. Clear instructions and a happy dog.",
  },
  {
    key: "2418-togo-keisei",
    request: "2418",
    reviewer: "togo",
    reviewee: "keisei",
    rating: 5,
    comment:
      "Keisei followed Hachi’s diet perfectly and even got Sora to stop complaining.",
  },
  {
    key: "2418-keisei-togo",
    request: "2418",
    reviewer: "keisei",
    reviewee: "togo",
    rating: 4,
    comment: "Lovely cats and a well-organised feeding plan.",
  },
] as const;

export async function seedRequests() {
  let applicationCount = 0;

  for (const request of requests) {
    const id = seedUuid(`request:${request.key}`);
    const data = {
      authorId: userId(request.owner),
      petId: petId(request.pets[0]),
      title: request.title,
      description: request.description,
      areaName: request.area,
      startAt: dateTime(request.day, request.start),
      endAt: dateTime(request.day, request.end),
      durationMinutes: request.minutes,
      status: request.status,
      // In update too, so "posted 2 hours ago" is fresh after every re-run.
      createdAt: new Date(Date.now() - request.postedHoursAgo * HOUR),
    };
    await prisma.sitterRequest.upsert({
      where: { id },
      update: data,
      create: { id, ...data },
    });

    // Every pet in the request, the main pet included (SitterRequestPet).
    await prisma.sitterRequestPet.createMany({
      data: request.pets.map((petKey) => ({
        requestId: id,
        petId: petId(petKey),
      })),
      skipDuplicates: true,
    });

    // Open request: everyone is PENDING.
    // Matched/done request: the chosen sitter is ACCEPTED, the others REJECTED.
    // Cancelled request: nobody was chosen, so everyone is REJECTED.
    const matched = request.matched ?? null;
    for (const [applicantKey, message] of request.applicants) {
      const status =
        request.status === "OPEN"
          ? "PENDING"
          : applicantKey === matched
            ? "ACCEPTED"
            : "REJECTED";
      const applyId = seedUuid(`apply:${request.key}:${applicantKey}`);
      const applyData = {
        requestId: id,
        applicantId: userId(applicantKey),
        message,
        status,
      } as const;
      await prisma.sitterApply.upsert({
        where: { id: applyId },
        update: applyData,
        create: { id: applyId, ...applyData },
      });
      applicationCount += 1;
    }
  }

  for (const review of reviews) {
    const id = seedUuid(`review:${review.key}`);
    const data = {
      requestId: seedUuid(`request:${review.request}`),
      reviewerId: userId(review.reviewer),
      revieweeId: userId(review.reviewee),
      rating: review.rating,
      comment: review.comment,
      status: "ACTIVE",
    } as const;
    await prisma.review.upsert({
      where: { id },
      update: data,
      create: { id, ...data },
    });
  }

  console.log(
    `Seeded ${requests.length} sitter requests, ${applicationCount} applications and ${reviews.length} reviews.`,
  );
}
