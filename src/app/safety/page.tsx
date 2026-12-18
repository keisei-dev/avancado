import { LegalPage } from "@/components/legal/legal-page";
import { SAFETY } from "@/lib/legal/content";

export const metadata = { title: "Safety Centre" };

export default function SafetyPage() {
  return <LegalPage doc={SAFETY} />;
}
