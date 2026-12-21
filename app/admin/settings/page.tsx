// app/admin/settings/page.tsx
import { getSystemSettings } from "@/lib/actions/admin-settings";
import { PageHeading } from "@/components/business/PageHeading";
import { SettingsForm } from "@/components/admin/settings-form";

export const revalidate = 0;

export default async function AdminSettingsPage() {
  const initialSettings = await getSystemSettings();

  return (
    <div className="space-y-8">
      <PageHeading
        plain="App"
        accent="settings"
        description="Set the money rules, how the app works, delivery prices and safety. Changes apply to everyone."
      />

      <SettingsForm initialSettings={initialSettings} />
    </div>
  );
}
