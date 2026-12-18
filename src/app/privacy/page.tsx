import { LegalPage } from "@/components/legal/legal-page";
import { PRIVACY } from "@/lib/legal/content";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return <LegalPage doc={PRIVACY} />;
}
