// Care sheet helpers: build the Gemini prompt
// Only pet details go to the AI (no owner name, email, phone or address).
// Safe on the server and in the browser.

import type { EmergencyContactView, PetDetail, VaccineView } from "./types";
import {
  formatDateTime,
  formatDay,
  genderLabel,
  neuterLabel,
  petAge,
  speciesLabel,
} from "./format";
import { vaccineOrder } from "./health-summary";

export type CareSheetResult =
  { ok: true; text: string } | { ok: false; error: string };

// The headings the AI must use, in order. The UI uses the same list to split the text.
export const CARE_SHEET_HEADINGS = [
  "Feeding",
  "Walks",
  "Personality",
  "Health",
  "Good to know",
] as const;

export type CareSheetHeading = (typeof CARE_SHEET_HEADINGS)[number];

const RECENT_LOGS = 5;
const MAX_NOTES_LENGTH = 1500;

const yesNo = (value: boolean) => (value ? "yes" : "no");

// ---------- Prompt ----------

export function buildCareSheetPrompt({ pet, logs }: PetDetail): string {
  const isDog = pet.species === "DOG";
  const headings = CARE_SHEET_HEADINGS.filter(
    (heading) => isDog || heading !== "Walks",
  );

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
    '- For routines, describe the usual pattern in the recent logs. List each meal or walk time separately, e.g. "Morning: 1 cup at about 8 a.m."',
    "- Do not give medical advice.",
    "- Plain text only: no markdown, no asterisks, no # symbols.",
    `- Use these headings in this order, each alone on its own line: ${headings.join(", ")}.`,
    "- Under each heading, write 1 to 3 short sentences, each on its own line.",
    "- Personality: behaviour, likes and dislikes only.",
    "- Health: age, weight, neutered or spayed, vaccinated, allergies and medicine.",
    "- Good to know: only useful tips not covered above, such as fears, habits or house rules.",
    "- Never repeat the same information under two headings.",
    '- If there is nothing to say under a heading, leave the heading out completely. Never write "none" or "no additional notes".',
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

// ---------- Reply ----------

// A safety net in case the AI still uses markdown.
export function cleanCareSheetText(text: string): string {
  return text
    .replace(/\*\*/g, "") // **bold**
    .replace(/^#+\s*/gm, "") // "## Heading"
    .replace(/\n{3,}/g, "\n\n") // extra blank lines
    .trim();
}

export type CareSheetBlock = {
  heading: CareSheetHeading | null; // null = text before the first heading
  lines: string[];
};

/** "Feeding" or "feeding:" -> "Feeding". Any other line -> null. */
function matchHeading(line: string): CareSheetHeading | null {
  const cleaned = line.replace(/:$/, "").trim().toLowerCase();
  return (
    CARE_SHEET_HEADINGS.find((heading) => heading.toLowerCase() === cleaned) ??
    null
  );
}

/** Split the AI text into blocks, one per heading. */
export function parseCareSheet(text: string): CareSheetBlock[] {
  const blocks: CareSheetBlock[] = [];

  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (!line) continue;

    const heading = matchHeading(line);
    if (heading) {
      blocks.push({ heading, lines: [] });
      continue;
    }

    const content = line.replace(/^[-•]\s*/, ""); // drop "- " or "• "
    const current = blocks.at(-1);
    if (current) current.lines.push(content);
    else blocks.push({ heading: null, lines: [content] });
  }

  return blocks.filter((block) => block.lines.length > 0);
}

// ---------- Facts shown straight from the database (not from the AI) ----------

export type NextVaccine = { vaccineName: string; nextDueOn: string };

export type CareSheetFacts = {
  nextVaccine: NextVaccine | null;
  emergency: EmergencyContactView[];
};

/** The soonest vaccine due today or later, or null. Reuses the dashboard order. */
export function getNextVaccine(vaccines: VaccineView[]): NextVaccine | null {
  const first = vaccineOrder(vaccines)[0];
  if (!first?.upcoming || !first.log.nextDueOn) return null;
  return { vaccineName: first.log.vaccineName, nextDueOn: first.log.nextDueOn };
}

/** The facts as plain text, added to the end when the owner copies the sheet. */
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
