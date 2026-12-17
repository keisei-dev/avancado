import { prisma } from "../client";
import { dateOnly, dateTime, hhmm, seedUuid } from "./helpers";
import { photos } from "./photos";
import { userId } from "./users";

// addedDaysAgo = when the owner added the pet (sets createdAt).
// The home page shows a member's OLDEST pet in the hero, so each owner's
// first pet here is the one that says hello. For guests it is the oldest
// pet overall (Sunny).
const pets = [
  {
    key: "sunny",
    owner: "maya",
    species: "DOG",
    name: "Sunny",
    breed: "Golden Retriever",
    birthDate: "2022-03-14",
    weight: 29,
    gender: "MALE",
    isNeutered: true,
    isVaccinated: true,
    imageUrl: photos.dog1,
    addedDaysAgo: 900,
    notes:
      "Playful, friendly, and happiest on long neighbourhood walks. Loves people, gentle dogs, and a good game of fetch. Allergic to chicken.",
  },
  {
    key: "luna",
    owner: "maya",
    species: "CAT",
    name: "Luna",
    breed: "Domestic Shorthair",
    birthDate: "2023-06-02",
    weight: 4.6,
    gender: "FEMALE",
    isNeutered: true,
    isVaccinated: true,
    imageUrl: photos.cat3,
    addedDaysAgo: 500,
    notes:
      "Gentle and cuddly once she feels comfortable. Indoor cat who enjoys quiet company and short play sessions.",
  },
  {
    key: "charlie",
    owner: "emily",
    species: "DOG",
    name: "Charlie",
    breed: "Beagle",
    birthDate: "2017-05-10",
    weight: 13,
    gender: "MALE",
    isNeutered: true,
    isVaccinated: false,
    imageUrl: photos.beagle,
    addedDaysAgo: 800,
    notes:
      "Senior and gentle. Takes a joint supplement with breakfast (in the blue jar). Slow walker who loves to sniff. Pulls toward squirrels.",
  },
  {
    key: "coco",
    owner: "sophia",
    species: "DOG",
    name: "Coco",
    breed: "Poodle",
    birthDate: "2024-04-02",
    weight: 10,
    gender: "FEMALE",
    isNeutered: true,
    isVaccinated: false,
    imageUrl: photos.dog3,
    addedDaysAgo: 400,
    notes:
      "Friendly with dogs and people. Responds well to treats. Still learning not to jump up to say hello.",
  },
  {
    key: "pepper",
    owner: "lucas",
    species: "CAT",
    name: "Pepper",
    breed: "Domestic Shorthair",
    birthDate: "2020-02-11",
    weight: 5,
    gender: "FEMALE",
    isNeutered: true,
    isVaccinated: false,
    imageUrl: photos.cat2,
    addedDaysAgo: 600,
    notes:
      "Indoor only, so please keep the balcony door closed. Hides for the first 10 minutes, then wants cuddles. Wet food morning and evening.",
  },
  {
    key: "milo",
    owner: "noah",
    species: "DOG",
    name: "Milo",
    breed: "Labrador Retriever",
    birthDate: "2023-08-19",
    weight: 31,
    gender: "MALE",
    isNeutered: false,
    isVaccinated: false,
    imageUrl: photos.dog5,
    addedDaysAgo: 450,
    notes:
      "High energy. Fetch is his favourite thing. Strong puller, so use the front-clip harness. Will eat anything off the ground.",
  },
  {
    key: "biscuit",
    owner: "grace",
    species: "DOG",
    name: "Biscuit",
    breed: "Cavalier King Charles Spaniel",
    birthDate: "2021-06-30",
    weight: 8,
    gender: "FEMALE",
    isNeutered: true,
    isVaccinated: false,
    imageUrl: photos.dog4,
    addedDaysAgo: 550,
    notes:
      "Calm and cuddly. Gets anxious with loud noises. Prefers short evening walks.",
  },
  // ---------- Added for the presentation ----------
  {
    key: "ginger",
    owner: "ethan",
    species: "CAT",
    name: "Ginger",
    breed: "Domestic Shorthair",
    birthDate: "2021-09-01",
    weight: 4.2,
    gender: "FEMALE",
    isNeutered: true,
    isVaccinated: true,
    imageUrl: photos.cat1, // Same photo as her lost-pet post.
    addedDaysAgo: 300,
    notes: "Shy. Wears a teal collar. Hides under porches when scared.",
  },
  {
    key: "miso",
    owner: "ava",
    species: "CAT",
    name: "Miso",
    breed: "Domestic Shorthair",
    birthDate: "2022-11-20",
    weight: 4.8,
    gender: "MALE",
    isNeutered: true,
    isVaccinated: true,
    imageUrl: photos.gingerWhiteCat,
    addedDaysAgo: 350,
    notes: "Talkative and friendly. Loves the window perch and feather toys.",
  },
  {
    key: "mochi",
    owner: "joy",
    species: "DOG",
    name: "Mochi",
    breed: "Pembroke Welsh Corgi",
    birthDate: "2022-05-05",
    weight: 12,
    gender: "FEMALE",
    isNeutered: true,
    isVaccinated: true,
    imageUrl: photos.corgi,
    addedDaysAgo: 200,
    notes:
      "Big personality in a small body. Loves zoomies at Trout Lake. Barks at skateboards.",
  },
  {
    key: "tofu",
    owner: "joy",
    species: "CAT",
    name: "Tofu",
    breed: "Orange Tabby",
    birthDate: "2023-02-14",
    weight: 5.1,
    gender: "MALE",
    isNeutered: true,
    isVaccinated: true,
    imageUrl: photos.orangeCat,
    addedDaysAgo: 150,
    notes: "Indoor cat. Gets along with Mochi. Dinner at 6 PM sharp.",
  },
  {
    key: "bori",
    owner: "eunjeong",
    species: "DOG",
    name: "Bori",
    breed: "Siberian Husky",
    birthDate: "2023-01-10",
    weight: 22,
    gender: "MALE",
    isNeutered: true,
    isVaccinated: true,
    imageUrl: photos.husky,
    addedDaysAgo: 190,
    notes:
      "Needs at least one long walk a day. Strong puller, so please use the harness. Very friendly with people.",
  },
  {
    key: "sora",
    owner: "togo",
    species: "CAT",
    name: "Sora",
    breed: "Siamese",
    birthDate: "2021-07-07",
    weight: 4.0,
    gender: "FEMALE",
    isNeutered: true,
    isVaccinated: true,
    imageUrl: photos.siameseCat,
    addedDaysAgo: 210,
    notes: "Very vocal. Will tell you when the bowl is empty. Indoor only.",
  },
  {
    key: "hachi",
    owner: "togo",
    species: "CAT",
    name: "Hachi",
    breed: "Domestic Shorthair",
    birthDate: "2019-10-03",
    weight: 5.6,
    gender: "MALE",
    isNeutered: true,
    isVaccinated: false,
    imageUrl: photos.sleepyCat,
    addedDaysAgo: 180,
    notes: "Senior and sleepy. Takes a kidney-care diet (wet food only).",
  },
  {
    key: "hana",
    owner: "keisei",
    species: "DOG",
    name: "Hana",
    breed: "Dachshund",
    birthDate: "2022-08-22",
    weight: 7,
    gender: "FEMALE",
    isNeutered: true,
    isVaccinated: true,
    imageUrl: photos.dachshund,
    addedDaysAgo: 170,
    notes:
      "Please carry her down the stairs (back care). Loves English Bay and chasing seagulls.",
  },
  {
    key: "kuma",
    owner: "makoto",
    species: "DOG",
    name: "Kuma",
    breed: "Pembroke Welsh Corgi",
    birthDate: "2021-12-01",
    weight: 13,
    gender: "MALE",
    isNeutered: true,
    isVaccinated: true,
    imageUrl: photos.corgiBeach,
    addedDaysAgo: 220,
    notes:
      "Kits Beach regular. Friendly with dogs, a bit scared of bikes. Treats are in the red pouch.",
  },
  {
    key: "nori",
    owner: "makoto",
    species: "DOG",
    name: "Nori",
    breed: "Boston Terrier",
    birthDate: "2024-03-18",
    weight: 8,
    gender: "FEMALE",
    isNeutered: false,
    isVaccinated: true,
    imageUrl: photos.bostonTerrier,
    addedDaysAgo: 90,
    notes:
      "Young and curious. Still learning leash manners. Snores loudly after walks.",
  },
] as const;

export type PetKey = (typeof pets)[number]["key"];

export function petId(key: PetKey): string {
  return seedUuid(`pet:${key}`);
}

const DAY = 24 * 60 * 60 * 1000;

// [poop, pee] per day for the last 7 days, oldest first.
const toiletPattern = [
  [2, 4],
  [2, 3],
  [3, 4],
  [2, 4],
  [2, 3],
  [3, 4],
  [2, 3],
] as const;

function toiletLogs(petKey: PetKey, scale: number) {
  return toiletPattern.flatMap(([poop, pee], index) => {
    const day = index - 6;
    const poopRows = Array.from(
      { length: Math.max(1, Math.round(poop * scale)) },
      (_, n) => ({
        id: seedUuid(`toilet:${petKey}:${index}:poop:${n}`),
        petId: petId(petKey),
        type: "POOP" as const,
        loggedAt: dateTime(day, hhmm(7 + n * 5, 15)),
        notes: null,
      }),
    );
    const peeRows = Array.from(
      { length: Math.max(1, Math.round(pee * scale)) },
      (_, n) => ({
        id: seedUuid(`toilet:${petKey}:${index}:pee:${n}`),
        petId: petId(petKey),
        type: "PEE" as const,
        loggedAt: dateTime(day, hhmm(8 + n * 4, 40)),
        notes: null,
      }),
    );
    return [...poopRows, ...peeRows];
  });
}

export async function seedPets() {
  for (const pet of pets) {
    const data = {
      ownerId: userId(pet.owner),
      name: pet.name,
      species: pet.species,
      breed: pet.breed,
      birthDate: new Date(pet.birthDate),
      weight: pet.weight,
      gender: pet.gender,
      isNeutered: pet.isNeutered,
      isVaccinated: pet.isVaccinated,
      status: "ACTIVE" as const,
      notes: pet.notes,
      imageUrl: pet.imageUrl,
      // In update too, so the home page order stays right after a re-run.
      createdAt: new Date(Date.now() - pet.addedDaysAgo * DAY),
    };
    await prisma.pet.upsert({
      where: { id: petId(pet.key) },
      update: data,
      create: { id: petId(pet.key), ...data },
    });
  }

  // Health logs only for Maya's two pets (the "My Pets" demo).
  await prisma.petToiletLog.createMany({
    data: [...toiletLogs("sunny", 1), ...toiletLogs("luna", 0.7)],
    skipDuplicates: true,
  });

  await prisma.petFoodLog.createMany({
    data: [
      {
        id: seedUuid("food:1"),
        petId: petId("sunny"),
        foodName: "Salmon kibble",
        amount: 1.5,
        unit: "cups",
        eatenAt: dateTime(0, "08:00"),
        notes: "Ate everything",
      },
      {
        id: seedUuid("food:2"),
        petId: petId("sunny"),
        foodName: "Salmon kibble",
        amount: 1.5,
        unit: "cups",
        eatenAt: dateTime(-1, "18:00"),
        notes: null,
      },
      {
        id: seedUuid("food:3"),
        petId: petId("sunny"),
        foodName: "Dental chew",
        amount: 1,
        unit: "treats",
        eatenAt: dateTime(-1, "20:30"),
        notes: null,
      },
      {
        id: seedUuid("food:4"),
        petId: petId("luna"),
        foodName: "Sensitive formula",
        amount: 40,
        unit: "g",
        eatenAt: dateTime(0, "07:30"),
        notes: "Left a little",
      },
      {
        id: seedUuid("food:5"),
        petId: petId("luna"),
        foodName: "Wet food, tuna",
        amount: 1,
        unit: "pouches",
        eatenAt: dateTime(-1, "17:30"),
        notes: null,
      },
    ],
    skipDuplicates: true,
  });

  await prisma.petWeightLog.createMany({
    data: [
      {
        id: seedUuid("weight:1"),
        petId: petId("sunny"),
        weight: 28.2,
        measuredOn: dateOnly(-120),
      },
      {
        id: seedUuid("weight:2"),
        petId: petId("sunny"),
        weight: 28.6,
        measuredOn: dateOnly(-90),
      },
      {
        id: seedUuid("weight:3"),
        petId: petId("sunny"),
        weight: 28.9,
        measuredOn: dateOnly(-60),
      },
      {
        id: seedUuid("weight:4"),
        petId: petId("sunny"),
        weight: 28.7,
        measuredOn: dateOnly(-30),
      },
      {
        id: seedUuid("weight:5"),
        petId: petId("sunny"),
        weight: 29.0,
        measuredOn: dateOnly(-3),
      },
      {
        id: seedUuid("weight:6"),
        petId: petId("luna"),
        weight: 4.3,
        measuredOn: dateOnly(-120),
      },
      {
        id: seedUuid("weight:7"),
        petId: petId("luna"),
        weight: 4.4,
        measuredOn: dateOnly(-60),
      },
      {
        id: seedUuid("weight:8"),
        petId: petId("luna"),
        weight: 4.6,
        measuredOn: dateOnly(-5),
      },
    ],
    skipDuplicates: true,
  });

  await prisma.petVaccine.createMany({
    data: [
      {
        id: seedUuid("vaccine:1"),
        petId: petId("sunny"),
        vaccineName: "DHPP booster",
        administeredOn: dateOnly(-300),
        nextDueOn: dateOnly(65),
        notes: "Vancouver Downtown Pet Hospital",
      },
      {
        id: seedUuid("vaccine:2"),
        petId: petId("sunny"),
        vaccineName: "Rabies",
        administeredOn: dateOnly(-400),
        nextDueOn: dateOnly(700),
        notes: "3-year vaccine",
      },
      {
        id: seedUuid("vaccine:3"),
        petId: petId("luna"),
        vaccineName: "FVRCP booster",
        administeredOn: dateOnly(-280),
        nextDueOn: dateOnly(85),
        notes: "Vancouver Downtown Pet Hospital",
      },
    ],
    skipDuplicates: true,
  });

  await prisma.petVetVisit.createMany({
    data: [
      {
        id: seedUuid("vet:1"),
        petId: petId("sunny"),
        visitedOn: dateOnly(-40),
        clinicName: "Vancouver Downtown Pet Hospital",
        reason: "Annual wellness exam",
        notes: "All good. Weight on target.",
      },
      {
        id: seedUuid("vet:2"),
        petId: petId("sunny"),
        visitedOn: dateOnly(-150),
        clinicName: "Vancouver Downtown Pet Hospital",
        reason: "Itchy skin and paws",
        notes: "Switched to salmon kibble. Resolved.",
      },
      {
        id: seedUuid("vet:3"),
        petId: petId("luna"),
        visitedOn: dateOnly(-70),
        clinicName: "Vancouver Downtown Pet Hospital",
        reason: "Reduced appetite",
        notes: "Dental check. Symptoms resolved.",
      },
    ],
    skipDuplicates: true,
  });

  await prisma.petWalkLog.createMany({
    data: [
      {
        id: seedUuid("walk:1"),
        petId: petId("sunny"),
        startedAt: dateTime(-6, "07:30"),
        durationMinutes: 32,
        distanceKm: 2.4,
        notes: null,
      },
      {
        id: seedUuid("walk:2"),
        petId: petId("sunny"),
        startedAt: dateTime(-5, "07:45"),
        durationMinutes: 45,
        distanceKm: 3.5,
        notes: null,
      },
      {
        id: seedUuid("walk:3"),
        petId: petId("sunny"),
        startedAt: dateTime(-4, "18:10"),
        durationMinutes: 28,
        distanceKm: 2.0,
        notes: "Rainy",
      },
      {
        id: seedUuid("walk:4"),
        petId: petId("sunny"),
        startedAt: dateTime(-3, "07:20"),
        durationMinutes: 58,
        distanceKm: 4.6,
        notes: "Spanish Banks",
      },
      {
        id: seedUuid("walk:5"),
        petId: petId("sunny"),
        startedAt: dateTime(-2, "07:30"),
        durationMinutes: 42,
        distanceKm: 3.2,
        notes: null,
      },
      {
        id: seedUuid("walk:6"),
        petId: petId("sunny"),
        startedAt: dateTime(-1, "09:00"),
        durationMinutes: 64,
        distanceKm: 5.1,
        notes: "Long beach walk",
      },
    ],
    skipDuplicates: true,
  });

  // Real 24-hour clinics (same as the map), instead of made-up 555 numbers.
  await prisma.emergencyContact.createMany({
    data: [
      {
        id: seedUuid("emergency:1"),
        petId: petId("sunny"),
        clinicName: "Vancouver Downtown Pet Hospital",
        phone: "604-000-0000",
        address: "1079 Marinaside Cres, Vancouver, BC",
        notes: "Regular vet",
      },
      {
        id: seedUuid("emergency:2"),
        petId: petId("sunny"),
        clinicName: "VCA Vancouver Animal Emergency (24h)",
        phone: "604-879-3737",
        address: "2303 Alberta St, Vancouver, BC",
        notes: "After hours",
      },
      {
        id: seedUuid("emergency:3"),
        petId: petId("luna"),
        clinicName: "Vancouver Downtown Pet Hospital",
        phone: "604-000-0000",
        address: "1079 Marinaside Cres, Vancouver, BC",
        notes: "Regular vet",
      },
    ],
    skipDuplicates: true,
  });

  console.log(
    `Seeded ${pets.length} pets with health logs for Sunny and Luna.`,
  );
}
