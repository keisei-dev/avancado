import { LegalPage } from "@/components/legal/legal-page";
import { PRIVACY } from "@/lib/legal/content";

export default function TermsPage() {
  return <LegalPage doc={PRIVACY} />;
}