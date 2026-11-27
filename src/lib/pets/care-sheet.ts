// Care sheet helpers: build the Gemini prompt and clean the reply.
// Only pet details go to the AI (no owner name, email, phone or address).
import type { EmergencyContactView, PetDetail, VaccineView } from "./types";
import {
  formatDateTime,
  formatDay,
  genderLabel,
  neuterLabel,
  petAge,
  speciesLabel,
  today,
} from "./format";

export type CareSheetResult =
  { ok: true; text: string } | { ok: false; error: string };

const RECENT_LOGS = 5;
const MAX_NOTES_LENGTH = 1500;

const yesNo = (value: boolean) => (value ? "yes" : "no");

export function buildCareSheetPrompt({ pet, logs }: PetDetail): string {
  const isDog = pet.species === "DOG";
  const headings = isDog
    ? "Feeding, Walks, Personality, Health, Good to know"
    : "Feeding, Personality, Health, Good to know";

  const meals = logs.food.slice(0, RECENT_LOGS).map((log) => {
    const amount =
      log.amount !== null
        ? `${log.amount} ${log.unit ?? ""}`.trim()
        : "amount not set";
    return `- ${formatDateTime(log.eatenAt)}: ${log.foodName} (${amount})`;
  });

  const walks = logs.walk
    .slice(0, RECENT_LOGS)
    .map(
      (log) => `- ${formatDateTime(log.startedAt)}: ${log.durationMinutes} min`,
    );

  const lines = [
    "You write a short pet care sheet for a sitter, friend or family member.",
    "Rules:",
    "- Use only the details below. Do not add new facts.",
    "- For routines, describe the usual pattern you can see in the recent logs (times and amounts).",
    "- Do not give medical advice.",
    "- Plain text only: no markdown, no asterisks, no # symbols.",
    `- Use these headings, each on its own line: ${headings}.`,
    "- Under each heading, write 1 to 3 short lines.",
    "- Skip a heading if there is no information for it.",
    "- Write in English, in a friendly and clear tone.",
    "",
    "Pet details:",
    `Name: ${pet.name}`,
    `Species: ${speciesLabel(pet.species)}`,
    `Breed: ${pet.breed}`,
    `Age: ${petAge(pet.birthDate) ?? "unknown"}`,
    `Gender: ${genderLabel(pet.gender)}`,
    `Weight: ${pet.weight !== null ? `${pet.weight} kg` : "unknown"}`,
    `${neuterLabel(pet.gender)}: ${yesNo(pet.isNeutered)}`,
    `Vaccinated: ${yesNo(pet.isVaccinated)}`,
    "",
    "Owner's notes:",
    pet.notes ? pet.notes.slice(0, MAX_NOTES_LENGTH) : "none",
    "",
    "Recent meals (newest first):",
    meals.length > 0 ? meals.join("\n") : "none",
  ];

  if (isDog) {
    lines.push(
      "",
      "Recent walks (newest first):",
      walks.length > 0 ? walks.join("\n") : "none",
    );
  }

  return lines.join("\n");
}

// A safety net in case the AI still uses markdown.
export function cleanCareSheetText(text: string): string {
  return text
    .replace(/\*\*/g, "") // **bold**
    .replace(/^#+\s*/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// ---------- Facts shown straight from the database (not from the AI) ----------

export type NextVaccine = { vaccineName: string; nextDueOn: string };

export type CareSheetFacts = {
  nextVaccine: NextVaccine | null;
  emergency: EmergencyContactView[];
};

/** The soonest vaccine that is due today or later, or null. */
export function getNextVaccine(vaccines: VaccineView[]): NextVaccine | null {
  const now = today();
  let next: NextVaccine | null = null;

  for (const vaccine of vaccines) {
    if (!vaccine.nextDueOn || vaccine.nextDueOn < now) continue;
    if (!next || vaccine.nextDueOn < next.nextDueOn) {
      next = { vaccineName: vaccine.vaccineName, nextDueOn: vaccine.nextDueOn };
    }
  }
  return next;
}

export function factsToText({
  nextVaccine,
  emergency,
}: CareSheetFacts): string {
  const lines: string[] = [];
  if (nextVaccine) {
    lines.push(
      `Next vaccine: ${nextVaccine.vaccineName} (${formatDay(nextVaccine.nextDueOn)})`,
    );
  }
  for (const contact of emergency) {
    const address = contact.address ? `, ${contact.address}` : "";
    lines.push(
      `Emergency contact: ${contact.clinicName}, ${contact.phone}${address}`,
    );
  }
  return lines.join("\n");
}
