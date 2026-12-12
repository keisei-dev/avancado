import { prisma } from "../client";
import { dateTime, seedUuid } from "./helpers";
import { photos } from "./photos";

// category = the slug of a PlaceCategory. updatedDaysAgo is how old the info is.
// createdDaysAgo / updatedDaysAgo = how many days ago the place was added / last edited.
// createdDaysAgo must be the same as or larger than updatedDaysAgo

const places = [
  {
    key: "spanish-banks",
    category: "parks",
    name: "Spanish Banks Off-Leash Area",
    address: "4801 NW Marine Dr, Vancouver, BC",
    latitude: 49.2766,
    longitude: -123.2139,
    hours: "Daily 6 AM - 10 PM",
    phone: null,
    image: photos.spot1,
    updatedDaysAgo: 1,
    createdDaysAgo: 400,
    description:
      "A long stretch of sandy beach where dogs can run off-leash year-round. Low tide opens up huge tidal flats for zoomies, and there are water fountains and waste-bag stations along the path. Parking fills up early on sunny weekends.",
  },
  {
    key: "trout-lake",
    category: "parks",
    name: "Trout Lake",
    address: "3360 Victoria Dr, Vancouver, BC",
    latitude: 49.254863,
    longitude: -123.065207,
    hours: "Mon-Fri 9 AM - 10 PM · Sat-Sun 8 AM - 5 PM",
    phone: null,
    image:
      "https://cbgdhnxxtlyymgstzsqh.supabase.co/storage/v1/object/public/place-photos/62f6ccf1-8457-4cc5-a245-8ad24b9d2cab/2fb4d08a-b300-485a-8d3e-dfda4b8a0841.jpg",
    updatedDaysAgo: 4,
    createdDaysAgo: 14,
    description:
      "Trout Lake (John Hendry Park) is very pet-friendly, highlighted by a huge 2.7-hectare off-leash dog area at the north end, open 6 AM to 10 PM. It offers grassy fields, gravel paths, and rare freshwater shoreline access for swimming, though it is not fenced, so strong recall is needed.\nElsewhere, leashed dogs can walk the 1.4 km perimeter loop, but pets are banned from the south beach, fenced wetlands, playgrounds, and sports fields. Waste bags and seasonal water fountains are provided. Always check posted signs for water quality advisories before letting your dog drink or swim.",
  },
  // Source: City of Vancouver dog guide (off-leash area off the 37th Ave entrance)
  {
    key: "queen-elizabeth-off-leash",
    category: "parks",
    name: "Queen Elizabeth Park Off-Leash Area",
    address: "4600 Cambie St (W 37th Ave entrance), Vancouver, BC",
    latitude: 49.2379,
    longitude: -123.111,
    hours: null,
    phone: null,
    image: photos.dog3,
    updatedDaysAgo: 3,
    createdDaysAgo: 390,
    description:
      "City-designated off-leash area on the south side of Queen Elizabeth Park, near the W 37th Ave entrance. Dogs must be leashed in the rest of the park and the gardens.",
  },
  {
    key: "petite-foret",
    category: "cafes",
    name: "Petite Forêt Play Café",
    address: "2668 W 4th Ave, Vancouver, BC",
    latitude: 49.26819,
    longitude: -123.165468,
    hours: null,
    phone: null,
    image:
      "https://images.unsplash.com/photo-1536783006430-a4134d1c4748?auto=format&fit=crop&w=900&q=85",
    updatedDaysAgo: 16,
    createdDaysAgo: 16,
    description:
      "Café with a kids' play space. Well-behaved dogs are welcome inside.",
  },
  {
    key: "prototype-coffee",
    category: "cafes",
    name: "Prototype Coffee",
    address: "883 E Hastings St, Vancouver, BC",
    latitude: 49.281307,
    longitude: -123.085262,
    hours: null,
    phone: "604-992-0478",
    image:
      "https://images.unsplash.com/photo-1749280447572-de42562eb4f4?auto=format&fit=crop&w=900&q=85",
    updatedDaysAgo: 16,
    createdDaysAgo: 16,
    description: "Specialty coffee with a dog-friendly sidewalk patio.",
  },
  {
    key: "breka",
    category: "food-drink",
    name: "Breka Bakery & Café",
    address: "740 W Hastings St, Vancouver, BC",
    latitude: 49.2851,
    longitude: -123.1153,
    hours: "Open 24 hours",
    phone: null,
    image: photos.spot4,
    updatedDaysAgo: 0,
    createdDaysAgo: 365,
    description:
      "Round-the-clock bakery with sidewalk seating where leashed dogs are welcome. A handy stop before or after a downtown walk.",
  },
  {
    key: "east-van-brewing",
    category: "food-drink",
    name: "East Van Brewing Co.",
    address: "Commercial Dr, Vancouver, BC",
    latitude: 49.2722,
    longitude: -123.0695,
    hours: "Daily 12 PM - 11 PM",
    phone: null,
    image: photos.spot5,
    updatedDaysAgo: 12,
    createdDaysAgo: 300,
    description:
      "Tasting room that welcomes well-behaved dogs inside. Water bowls by the door.",
  },
  {
    key: "laderach",
    category: "food-drink",
    name: "Läderach",
    address: "701 W Georgia St, Vancouver, BC",
    latitude: 49.282641,
    longitude: -123.118812,
    hours:
      "Mon-Wed 10 AM - 7 PM · Thu-Fri 10 AM - 9 PM · Sat 10 AM - 8 PM · Sun 11 AM - 7 PM",
    phone: "604-565-9635",
    image:
      "https://cbgdhnxxtlyymgstzsqh.supabase.co/storage/v1/object/public/place-photos/62f6ccf1-8457-4cc5-a245-8ad24b9d2cab/6ea6bd01-2024-430b-9f92-ec3e66f96e11.jpg",
    updatedDaysAgo: 14,
    createdDaysAgo: 14,
    description:
      "Läderach at Pacific Centre is a pet-friendly spot where you can stop by with your furry friend while shopping. However, pets may need to stay outside the store depending on store policy, so it's best to check with staff before entering.",
  },
  {
    key: "vca-vancouver-emergency",
    category: "vets",
    name: "VCA Vancouver Animal Emergency",
    address: "2303 Alberta St, Vancouver, BC",
    latitude: 49.264502,
    longitude: -123.111674,
    hours: "Open 24 hours",
    phone: "604-879-3737",
    image:
      "https://images.unsplash.com/photo-1770836037289-e00e5f351d11?auto=format&fit=crop&w=900&q=85",
    updatedDaysAgo: 16,
    createdDaysAgo: 16,
    description: "24-hour emergency and referral hospital for pets.",
  },
  {
    key: "atlas-animal-hospital",
    category: "vets",
    name: "Atlas Animal Hospital & Emergency",
    address: "5696 Fraser St, Vancouver, BC",
    latitude: 49.233058,
    longitude: -123.090091,
    hours: "Open 24 hours",
    phone: "604-301-0300",
    image:
      "https://images.unsplash.com/photo-1700665537650-1bf37979aae0?auto=format&fit=crop&w=900&q=85",
    updatedDaysAgo: 14,
    createdDaysAgo: 16,
    description:
      "Animal hospital with 24-hour emergency care in South Vancouver.",
  },
  // Source: VCA emergency list + clinic listings (open 24 hours)
  {
    key: "canada-west-vet",
    category: "vets",
    name: "Canada West Veterinary Specialists",
    address: "1988 Kootenay St, Vancouver, BC",
    latitude: 49.2585,
    longitude: -123.0245,
    hours: "Open 24 hours",
    phone: "604-473-4882",
    image: photos.dog5,
    updatedDaysAgo: 10,
    createdDaysAgo: 410,
    description:
      "Specialist and critical care hospital in East Vancouver with 24/7 emergency care.",
  },
  {
    key: "dashing-dawgs",
    category: "services",
    name: "Dashing Dawgs Grooming & Boutique",
    address: "561 Cardero St, Vancouver, BC",
    latitude: 49.29129,
    longitude: -123.129859,
    hours: "Mon-Sat 10 AM - 6 PM",
    phone: null,
    image:
      "https://images.unsplash.com/photo-1672426637959-49f39230ad7e?auto=format&fit=crop&w=900&q=85",
    updatedDaysAgo: 16,
    createdDaysAgo: 16,
    description: "Dog grooming salon and boutique near Coal Harbour.",
  },
  {
    key: "fetching-forever",
    category: "services",
    name: "Fetching Forever Dog Daycare & Spa",
    address: "3080 Cambie St, Vancouver, BC",
    latitude: 49.25816,
    longitude: -123.114806,
    hours: null,
    phone: null,
    image:
      "https://images.unsplash.com/photo-1760530327971-f8523426c60a?auto=format&fit=crop&w=900&q=85",
    updatedDaysAgo: 16,
    createdDaysAgo: 16,
    description: "Dog daycare and spa near Cambie Village.",
  },
  {
    key: "pawsh",
    category: "services",
    name: "Pawsh Dog Spa & Boutique",
    address: "80 Smithe St, Vancouver, BC",
    latitude: 49.276008,
    longitude: -123.115186,
    hours: "Mon-Sat 10 AM - 5:30 PM",
    phone: "604-685-6088",
    image:
      "https://images.unsplash.com/photo-1647002380358-fc70ed2f04e0?auto=format&fit=crop&w=900&q=85",
    updatedDaysAgo: 16,
    createdDaysAgo: 16,
    description: "Dog spa and boutique in Yaletown, open since 2007.",
  },
  {
    key: "pet-pantry",
    category: "shops",
    name: "Pet Pantry",
    address: "3272 Main St, Vancouver, BC",
    latitude: 49.256,
    longitude: -123.101,
    hours: null,
    phone: null,
    image: photos.dog2,
    updatedDaysAgo: 2,
    createdDaysAgo: 350,
    description: "Pet food and supply store on Main Street for dogs and cats.",
  },
  {
    key: "main-st-pet-treats",
    category: "shops",
    name: "Main St. Pet Treats",
    address: "4348 Main St, Vancouver, BC",
    latitude: 49.2463,
    longitude: -123.101,
    hours: null,
    phone: null,
    image: photos.dog4,
    updatedDaysAgo: 1,
    createdDaysAgo: 120,
    description:
      "Small Main Street shop for dog and cat treats. Leashed pets are welcome to come in.",
  },
  {
    key: "main-exchange",
    category: "shops",
    name: "The Main Exchange",
    address: "3728 Main St, Vancouver, BC",
    latitude: 49.2517,
    longitude: -123.1008,
    hours: null,
    phone: null,
    image: photos.spot2,
    updatedDaysAgo: 1,
    createdDaysAgo: 90,
    description:
      "Women's consignment clothing boutique on Main Street. Well-behaved dogs are welcome inside while you shop.",
  },
  {
    key: "fairmont-hotel-vancouver",
    category: "stays",
    name: "Fairmont Hotel Vancouver",
    address: "900 W Georgia St, Vancouver, BC",
    latitude: 49.28377,
    longitude: -123.120986,
    hours: "Open 24 hours",
    phone: null,
    image:
      "https://images.unsplash.com/photo-1625244724120-1fd1d34d00f6?auto=format&fit=crop&w=900&q=85",
    updatedDaysAgo: 16,
    createdDaysAgo: 16,
    description:
      "Pet-friendly downtown hotel with resident canine ambassadors. Pet fee applies.",
  },
  {
    key: "burrard-hotel",
    category: "stays",
    name: "The Burrard Hotel",
    address: "Downtown, Vancouver, BC",
    latitude: 49.2796,
    longitude: -123.1287,
    hours: "Check-in from 3 PM",
    phone: null,
    image: photos.spot6,
    updatedDaysAgo: 30,
    createdDaysAgo: 330,
    description: "Boutique hotel with pet-friendly rooms and a courtyard.",
  },
  // Source: vancouver.ca (dogs allowed at Sunset Beach Park in the designated off-leash area)
  {
    key: "sunset-beach-dog-beach",
    category: "parks",
    name: "Sunset Beach Dog Beach",
    address: "1204 Beach Ave, Vancouver, BC",
    latitude: 49.2762,
    longitude: -123.136,
    hours: null,
    phone: null,
    image: photos.spot1,
    updatedDaysAgo: 2,
    createdDaysAgo: 300,
    description:
      "Small off-leash dog beach at the east end of Sunset Beach in the West End, near the Burrard Bridge. Dogs must stay inside the signed off-leash section.",
  },
  // Source: Vancouver Park Board report (all-day off-leash area in Stanley Park)
  {
    key: "stanley-park-off-leash",
    category: "parks",
    name: "Stanley Park Off-Leash Area",
    address: "Stanley Park, Vancouver, BC",
    latitude: 49.2926,
    longitude: -123.1449,
    hours: null,
    phone: null,
    image: photos.dog3,
    updatedDaysAgo: 5,
    createdDaysAgo: 280,
    description:
      "Small fenced off-leash area in Stanley Park, handy for West End and downtown dogs. Keep dogs leashed everywhere else in the park.",
  },
  // Source: City of Vancouver dog guide (off-leash only in designated areas)
  {
    key: "stanley-park-seawall",
    category: "trails",
    name: "Stanley Park Seawall",
    address: "Stanley Park Seawall, Vancouver, BC",
    latitude: 49.299,
    longitude: -123.1405,
    hours: null,
    phone: null,
    image: photos.spot7,
    updatedDaysAgo: 3,
    createdDaysAgo: 260,
    description:
      "Classic waterfront walk around Stanley Park with views of the harbour and the mountains. Dogs are welcome on a leash; off-leash play is only allowed in designated areas.",
  },
  // Source: Daily Hive (dog-friendly patio)
  {
    key: "six-acres",
    category: "food-drink",
    name: "Six Acres",
    address: "203 Carrall St, Vancouver, BC",
    latitude: 49.2834,
    longitude: -123.1044,
    hours: null,
    phone: "604-488-0110",
    image: photos.spot5,
    updatedDaysAgo: 4,
    createdDaysAgo: 240,
    description:
      "Cozy Gastown pub with a dog-friendly patio. Leashed dogs can join you outside.",
  },
  // Source: Daily Hive (downtown location allows dogs on the patio)
  {
    key: "49th-parallel-thurlow",
    category: "cafes",
    name: "49th Parallel Café & Lucky's Doughnuts - Thurlow",
    address: "689 Thurlow St, Vancouver, BC",
    latitude: 49.2861,
    longitude: -123.1229,
    hours: null,
    phone: null,
    image: photos.spot4,
    updatedDaysAgo: 2,
    createdDaysAgo: 230,
    description:
      "Downtown coffee and doughnut shop. Your dog can sit with you on the outdoor patio.",
  },
  // Source: BringFido pet policy (any size, designated rooms)
  {
    key: "fairmont-pacific-rim",
    category: "stays",
    name: "Fairmont Pacific Rim",
    address: "1038 Canada Pl, Vancouver, BC",
    latitude: 49.2882,
    longitude: -123.1167,
    hours: null,
    phone: null,
    image: photos.spot6,
    updatedDaysAgo: 20,
    createdDaysAgo: 330,
    description:
      "Waterfront hotel in Coal Harbour. Dogs and cats of any size stay in designated pet rooms, and food and water bowls are provided. Check the current pet fee when booking.",
  },
  // Source: BringFido pet policy (two dogs, per-pet fee, no cats)
  {
    key: "loden-hotel",
    category: "stays",
    name: "Loden Hotel",
    address: "1177 Melville St, Vancouver, BC",
    latitude: 49.288,
    longitude: -123.122,
    hours: null,
    phone: null,
    image: photos.spot6,
    updatedDaysAgo: 25,
    createdDaysAgo: 320,
    description:
      "Boutique hotel in Coal Harbour that welcomes up to two dogs of any size for a per-pet fee. Dogs can't be left alone in the room. Cats are not allowed.",
  },
  {
    key: "vanpet-yaletown",
    category: "shops",
    name: "Vanpet Yaletown",
    address: "1065 Hamilton St, Vancouver, BC",
    latitude: 49.2764,
    longitude: -123.1208,
    hours: null,
    phone: null,
    image: photos.dog2,
    updatedDaysAgo: 6,
    createdDaysAgo: 210,
    description:
      "Neighbourhood pet store in Yaletown with food, treats and accessories for dogs and cats.",
  },
  {
    key: "barking-babies",
    category: "services",
    name: "Barking Babies",
    address: "1188 Homer St, Vancouver, BC",
    latitude: 49.2754,
    longitude: -123.1228,
    hours: null,
    phone: null,
    image: photos.dog1,
    updatedDaysAgo: 7,
    createdDaysAgo: 200,
    description:
      "Yaletown pet boutique with dog grooming. Book ahead for grooming appointments.",
  },
  {
    key: "vancouver-downtown-pet-hospital",
    category: "vets",
    name: "Vancouver Downtown Pet Hospital",
    address: "1079 Marinaside Cres, Vancouver, BC",
    latitude: 49.2736,
    longitude: -123.118,
    hours: null,
    phone: null,
    image: photos.spot3,
    updatedDaysAgo: 8,
    createdDaysAgo: 220,
    description:
      "Veterinary clinic in Yaletown, right by the False Creek seawall.",
  },
  // Old on purpose: the app shows an "info may be out of date" note after 180 days.
  {
    key: "pacific-spirit",
    category: "trails",
    name: "Pacific Spirit Trail",
    address: "Pacific Spirit Regional Park, Vancouver, BC",
    latitude: 49.255,
    longitude: -123.208,
    hours: "Daily dawn to dusk",
    phone: null,
    image: photos.spot7,
    updatedDaysAgo: 220,
    createdDaysAgo: 450,
    description:
      "Shaded forest trails with several off-leash loops. Check signage: some trails require leashes.",
  },
] as const;

// A time N days ago at noon, but never in the future
// (matters for "0 days ago" when the seed runs before noon).
function daysAgoAtNoon(days: number): Date {
  const date = dateTime(-days, "12:00");
  return date.getTime() > Date.now() ? new Date() : date;
}

export async function seedPlaces() {
  const categories = await prisma.placeCategory.findMany();
  const categoryIds = new Map(categories.map((c) => [c.slug, c.id]));

  for (const place of places) {
    const id = seedUuid(`place:${place.key}`);
    const categoryId = categoryIds.get(place.category);
    if (!categoryId) {
      throw new Error(
        `Category "${place.category}" not found. Run npm run db:seed first.`,
      );
    }
    if (place.createdDaysAgo < place.updatedDaysAgo) {
      throw new Error(
        `${place.key}: createdDaysAgo must be the same as or larger than updatedDaysAgo.`,
      );
    }
    const createdAt = daysAgoAtNoon(place.createdDaysAgo);
    const updatedAt = daysAgoAtNoon(place.updatedDaysAgo);

    // Prisma cannot write the PostGIS "location" column, so we use raw SQL.
    await prisma.$executeRaw`
      INSERT INTO "Place"
        ("id", "categoryId", "name", "description", "address", "latitude", "longitude",
         "location", "openingHours", "phone", "imageUrl", "status", "createdAt", "updatedAt")
      VALUES
        (${id}::uuid, ${categoryId}::uuid, ${place.name}, ${place.description}, ${place.address},
         ${place.latitude}::numeric, ${place.longitude}::numeric,
         ST_SetSRID(ST_MakePoint(${place.longitude}::float8, ${place.latitude}::float8), 4326)::geography,
         ${place.hours}, ${place.phone}::text, ${place.image}, 'ACTIVE'::"PlaceStatus",
         ${createdAt}::timestamptz, ${updatedAt}::timestamptz)
      ON CONFLICT ("id") DO UPDATE SET
        "categoryId" = EXCLUDED."categoryId",
        "name" = EXCLUDED."name",
        "description" = EXCLUDED."description",
        "address" = EXCLUDED."address",
        "latitude" = EXCLUDED."latitude",
        "longitude" = EXCLUDED."longitude",
        "location" = EXCLUDED."location",
        "openingHours" = EXCLUDED."openingHours",
        "phone" = EXCLUDED."phone",
        "imageUrl" = EXCLUDED."imageUrl",
        "createdAt" = EXCLUDED."createdAt",
        "updatedAt" = EXCLUDED."updatedAt"
    `;
  }

  console.log(`Seeded ${places.length} places.`);
}
export const demoPlaceIds = places.map((place) =>
  seedUuid(`place:${place.key}`),
);
