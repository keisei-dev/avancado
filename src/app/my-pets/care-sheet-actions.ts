"use server";

import { generateText } from "@/lib/ai/gemini";
import { getCurrentMember } from "@/lib/auth/member";
import {
  buildCareSheetPrompt,
  cleanCareSheetText,
  type CareSheetResult,
} from "@/lib/pets/care-sheet";
import { getMyPetDetail } from "@/lib/pets/queries";

export async function makeCareSheet(petId: string): Promise<CareSheetResult> {
  // 1. Who is asking?
  const member = await getCurrentMember();
  if (!member) return { ok: false, error: "Please sign in again." };

  // 2. Load the pet.
  const detail = await getMyPetDetail(member.id, petId);
  if (!detail) return { ok: false, error: "Pet not found." };

  // 3. Ask Gemini.
  const text = await generateText(buildCareSheetPrompt(detail));
  if (!text) {
    return {
      ok: false,
      error: "AI is busy right now. Please try again in a minute.",
    };
  }

  return { ok: true, text: cleanCareSheetText(text) };
}
