export const MAX_PETS = 3;

// "Sunny", "Sunny and Coco", "Sunny, Coco and Milo"
export function petNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

// All pets in a request, main pet first. Seed requests may only have the main pet.
export function requestPets<P extends { id: string }>(
  main: P,
  linked?: { pet: P }[],
) {
  const others = (linked ?? [])
    .map((link) => link.pet)
    .filter((pet) => pet.id !== main.id)
    .sort((a, b) => a.id.localeCompare(b.id));
  return [main, ...others];
}

export function vaccineLabel(pets: { isVaccinated: boolean }[]) {
  const count = pets.filter((pet) => pet.isVaccinated).length;
  if (count === pets.length) return "Vaccinated";
  return count === 0 ? "Not vaccinated yet" : "Not all vaccinated";
}

// Prisma select for the pet names in notifications
export const petNamesSelect = {
  pet: { select: { id: true, name: true } },
  pets: { select: { pet: { select: { id: true, name: true } } } },
} as const;

type Named = { id: string; name: string };

export function requestPetNames(request: {
  pet: Named;
  pets?: { pet: Named }[];
}) {
  return petNames(
    requestPets(request.pet, request.pets).map((pet) => pet.name),
  );
}
