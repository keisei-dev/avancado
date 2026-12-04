import { LegalPage } from "@/components/legal/legal-page";
import { TERMS } from "@/lib/legal/content";

export const metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return <LegalPage doc={TERMS} />;
}
