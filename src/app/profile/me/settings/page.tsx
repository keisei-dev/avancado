import { redirect } from "next/navigation";
import SettingForm from "@/components/profile/setting-form";
import { getCurrentMember } from "@/lib/auth/member";
import { getEnabledGroups } from "@/lib/notifications/preferences";

export default async function AccountSettingsPage() {
  const member = await getCurrentMember();
  if (!member) redirect("/login");

  const enabledGroups = await getEnabledGroups(member.id);

  return (
    <main className="p-6 sm:p-8">
      <SettingForm
        mode="page"
        email={member.email}
        enabledGroups={enabledGroups}
      />
    </main>
  );
}
