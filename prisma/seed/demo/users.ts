import { prisma } from "../client";
import { photos } from "./photos";
import { seedUuid } from "./helpers";

// login: true = this person has a Supabase Auth account and can log in.
// Their User.id must be the same as their Auth id, so the seed looks it up by email.
// The other people are "neighbours" who only exist in the database.
//
// Every user has every field (null or [] when empty). TypeScript needs the same
// keys on each item to let us read user.bio etc. in the loop below.
const demoUsers = [
  // ---------- Accounts that can log in ----------
  {
    key: "maya",
    login: true,
    name: "Maya Thompson",
    avatar: photos.avatar1,
    verified: true,
    since: 2022,
    area: "Kitsilano",
    bio: "Pet parent to Sunny and Luna, and an experienced weekend sitter. I love long seawall walks, enrichment games, and helping nervous pets feel at home.",
    experience:
      "Five years of weekend sitting for dogs and cats of all sizes. I'm comfortable giving medication, doing overnight stays, and settling in nervous rescues.",
    careSpecies: ["DOG", "CAT"],
    certificate: { name: "Pet First Aid", issuedBy: "St. John Ambulance" },
  },
  {
    key: "admin",
    login: true,
    name: "Avancado Admin",
    avatar: null,
    verified: false,
    since: 2021,
    area: null,
    bio: null,
    experience: null,
    careSpecies: [],
    certificate: null,
  },
  // Team members. avatar: null shows their initials (better than a stranger's face).
  {
    key: "joy",
    login: true,
    name: "Joy Happy",
    avatar: null,
    verified: true,
    since: 2025,
    area: "Mount Pleasant",
    bio: "Corgi and cat household. Mochi runs the house, Tofu runs Mochi.",
    experience:
      "I've looked after friends' dogs and cats for years. Happy to do drop-ins, short walks and feeding visits around Main Street.",
    careSpecies: ["DOG", "CAT"],
    certificate: null,
  },
  {
    key: "eunjeong",
    login: true,
    name: "Eunjeong Yang",
    avatar: null,
    verified: true,
    since: 2025,
    area: "Yaletown",
    bio: "Husky mom living by the False Creek seawall. Bori needs a LOT of exercise.",
    experience:
      "Long walks and runs for high-energy dogs. I'm used to strong pullers and I always send a photo update.",
    careSpecies: ["DOG"],
    certificate: {
      name: "Canine First Aid",
      issuedBy: "Canadian Red Cross",
    },
  },
  {
    key: "togo",
    login: true,
    name: "Togo Yokoyama",
    avatar: null,
    verified: false,
    since: 2025,
    area: "Commercial Drive",
    bio: "Two cats, many cardboard boxes. Sora is the talker, Hachi is the napper.",
    experience:
      "Cat care is my thing: feeding, litter, medication and quiet company for shy cats.",
    careSpecies: ["CAT"],
    certificate: null,
  },
  {
    key: "keisei",
    login: true,
    name: "Keisei Kondo",
    avatar: null,
    verified: false,
    since: 2025,
    area: "West End",
    bio: "Dachshund owner in the West End. Usually found walking Hana along English Bay.",
    experience:
      "Walks and drop-in visits for small and medium dogs. I can also feed cats on the same visit.",
    careSpecies: ["DOG", "CAT"],
    certificate: null,
  },
  {
    key: "makoto",
    login: true,
    name: "Makoto Arata",
    avatar: null,
    verified: false,
    since: 2025,
    area: "Kitsilano",
    bio: "Corgi Kuma and terrier Nori keep me busy. Kits Beach every morning, rain or shine.",
    experience:
      "Morning beach walks and evening check-ins around Kitsilano. Comfortable with two dogs at once.",
    careSpecies: ["DOG"],
    certificate: null,
  },
  // ---------- Neighbours (no login) ----------
  {
    key: "daniel",
    login: false,
    name: "Daniel Kim",
    avatar: photos.avatar2,
    verified: true,
    since: 2021,
    area: "Kitsilano",
    bio: "Morning runner and big-dog fan. I walk large breeds most mornings near Kits Beach and I am happy to send photo updates.",
    experience:
      "Daily walks for large, high-energy dogs. I can do early mornings and I send a photo update after every walk.",
    careSpecies: ["DOG"],
    certificate: { name: "Canine First Aid & CPR", issuedBy: "Red Cross" },
  },
  {
    key: "ava",
    login: false,
    name: "Ava Brooks",
    avatar: photos.avatar3,
    verified: true,
    since: 2023,
    area: "Coal Harbour",
    bio: "Vet-clinic receptionist with medication experience. Cats are my favourite, but I have never met a dog I did not like.",
    experience:
      "I work at a vet clinic, so I'm used to pills, eye drops and insulin. Happy with shy cats and senior pets.",
    careSpecies: ["CAT", "DOG"],
    certificate: null,
  },
  {
    key: "marcus",
    login: false,
    name: "Marcus Chen",
    avatar: photos.avatar4,
    verified: false,
    since: 2023,
    area: "Mount Pleasant",
    bio: "Weekend dog walker for active breeds. References available on request.",
    experience:
      "Weekend walks for active breeds, usually 1–2 hours on the trails. References from past owners on request.",
    careSpecies: ["DOG"],
    certificate: null,
  },
  {
    key: "liam",
    login: false,
    name: "Liam Nguyen",
    avatar: photos.avatar6,
    verified: true,
    since: 2024,
    area: "Kitsilano",
    bio: "Border collie dad. Usually at the beach with a ball launcher.",
    experience: "Mostly beach play and fetch sessions for energetic dogs.",
    careSpecies: ["DOG"],
    certificate: null,
  },
  {
    key: "ethan",
    login: false,
    name: "Ethan Wilson",
    avatar: photos.avatar2,
    verified: false,
    since: 2025,
    area: "Grandview",
    bio: "Cat person living near Commercial Drive.",
    experience: null,
    careSpecies: [],
    certificate: null,
  },
  {
    key: "emily",
    login: false,
    name: "Emily Carter",
    avatar: null,
    verified: true,
    since: 2022,
    area: "Kitsilano",
    bio: "Senior beagle owner.",
    experience:
      "Gentle care for older dogs: slow walks, feeding schedules and medication reminders.",
    careSpecies: ["DOG"],
    certificate: null,
  },
  {
    key: "noah",
    login: false,
    name: "Noah Williams",
    avatar: photos.avatar4,
    verified: true,
    since: 2023,
    area: "Mount Pleasant",
    bio: "Lab owner and weekend hiker.",
    experience: "Weekend hikes and drop-in visits for friendly dogs.",
    careSpecies: ["DOG"],
    certificate: null,
  },
  {
    key: "sophia",
    login: false,
    name: "Sophia Lee",
    avatar: photos.avatar5,
    verified: true,
    since: 2022,
    area: "West End",
    bio: "Goldendoodle mom.",
    experience:
      "Drop-in visits and overnight stays for dogs and cats in the West End.",
    careSpecies: ["DOG", "CAT"],
    certificate: null,
  },
  {
    key: "grace",
    login: false,
    name: "Grace Park",
    avatar: null,
    verified: false,
    since: 2024,
    area: "Yaletown",
    bio: "Cavalier owner who works evenings.",
    experience:
      "I work from home in Yaletown and I'm happy to do weekday drop-ins and short walks for small dogs.",
    careSpecies: ["DOG"],
    certificate: null,
  },
  {
    key: "lucas",
    login: false,
    name: "Lucas Martin",
    avatar: null,
    verified: false,
    since: 2024,
    area: "Commercial Drive",
    bio: "Cat dad to Pepper.",
    experience: null,
    careSpecies: [],
    certificate: null,
  },
] as const;

export type DemoUserKey = (typeof demoUsers)[number]["key"];

// Login emails of Maya and the admin (already in Supabase Auth).
const FIXED_LOGIN_EMAILS: Partial<Record<DemoUserKey, string>> = {
  maya: "maya@seed.avancado.test",
  admin: "admin@seed.avancado.test",
};

/**
 * Team members' emails come from .env.local, so real email addresses are not
 * committed to Git. Format (one line, comma separated):
 * SEED_MEMBER_EMAILS="joy=joy@example.com,eunjeong=...,togo=...,keisei=...,makoto=..."
 */
function memberEmailsFromEnv(): Partial<Record<DemoUserKey, string>> {
  const raw = process.env.SEED_MEMBER_EMAILS ?? "";
  const result: Partial<Record<DemoUserKey, string>> = {};
  for (const pair of raw.split(",")) {
    const [key, email] = pair.split("=").map((part) => part?.trim());
    if (key && email) result[key as DemoUserKey] = email.toLowerCase();
  }
  return result;
}

/** The email each user gets in the User table. */
function emailOf(
  key: DemoUserKey,
  memberEmails: Partial<Record<DemoUserKey, string>>,
) {
  return (
    FIXED_LOGIN_EMAILS[key] ?? memberEmails[key] ?? `${key}@seed.avancado.test`
  );
}

// Filled by loadAuthIds(): user key -> Supabase Auth id.
const authIds = new Map<DemoUserKey, string>();
let memberEmails: Partial<Record<DemoUserKey, string>> = {};

/**
 * Reads the Auth ids of every login account from Supabase's auth.users table.
 * Prisma connects as the "postgres" role, which can read the auth schema.
 * Must run before userId() is used for a login account.
 */
export async function loadAuthIds() {
  memberEmails = memberEmailsFromEnv();
  const loginUsers = demoUsers.filter((user) => user.login);
  const wanted = loginUsers.map((user) => ({
    key: user.key,
    email: emailOf(user.key, memberEmails).toLowerCase(),
  }));

  const rows: { id: string; email: string }[] = await prisma.$queryRaw`
    SELECT id::text AS id, lower(email) AS email
    FROM auth.users
    WHERE lower(email) = ANY(${wanted.map((w) => w.email)}::text[])
  `;
  const idByEmail = new Map(rows.map((row) => [row.email, row.id]));

  const missing: string[] = [];
  for (const { key, email } of wanted) {
    const id = idByEmail.get(email);
    if (id) authIds.set(key, id);
    else missing.push(`${key} (${email})`);
  }
  if (missing.length > 0) {
    throw new Error(
      `No Supabase Auth account for: ${missing.join(", ")}.\n` +
        "Create them in Supabase > Authentication > Users (Auto Confirm), " +
        "and check SEED_MEMBER_EMAILS in .env.local.",
    );
  }
}

/** Login accounts use their real Auth id. Neighbours get a made-up, stable id. */
export function userId(key: DemoUserKey): string {
  const user = demoUsers.find((u) => u.key === key);
  if (user?.login) {
    const id = authIds.get(key);
    if (!id) throw new Error("Call loadAuthIds() before userId().");
    return id;
  }
  return seedUuid(`user:${key}`);
}

export async function seedUsers() {
  await loadAuthIds();

  for (const user of demoUsers) {
    const id = userId(user.key);
    const data = {
      email: emailOf(user.key, memberEmails),
      name: user.name,
      image: user.avatar,
      role: user.key === "admin" ? ("ADMIN" as const) : ("USER" as const),
      accountStatus: "ACTIVE" as const,
      isVerified: user.verified,
      // Profile fields (My Profile > Community / Experience tabs).
      areaName: user.area,
      bio: user.bio,
      sittingExperience: user.experience,
      // "as const" makes the array read-only; Prisma wants a normal array, so we copy it.
      careSpecies: [...user.careSpecies],
      certificateName: user.certificate?.name ?? null,
      certificateIssuedBy: user.certificate?.issuedBy ?? null,
    };
    const joinedAt = new Date(Date.UTC(user.since, 0, 15));

    await prisma.user.upsert({
      where: { id },
      update: data,
      create: { id, ...data, termsAcceptedAt: joinedAt, createdAt: joinedAt },
    });
  }

  // Every verified user gets one approved ID check, reviewed by the admin.
  // documentPath is null because ID files are deleted after review.
  const verifiedUsers = demoUsers.filter((user) => user.verified);
  await prisma.idVerification.createMany({
    data: verifiedUsers.map((user) => ({
      id: seedUuid(`verification:${user.key}`),
      userId: userId(user.key),
      documentType: "BCID" as const,
      documentPath: null,
      status: "APPROVED" as const,
      reviewedById: userId("admin"),
      reviewedAt: new Date(Date.UTC(user.since, 0, 20)),
      submittedAt: new Date(Date.UTC(user.since, 0, 18)),
    })),
    skipDuplicates: true,
  });

  console.log(
    `Seeded ${demoUsers.length} users (${authIds.size} can log in) and ${verifiedUsers.length} ID verifications.`,
  );
}
