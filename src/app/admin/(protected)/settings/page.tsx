import { getSiteSettings } from "@/lib/settings";
import { toggleShopComingSoon } from "@/lib/admin-actions";
import { Button } from "@/components/ui/button";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="space-y-4">
      <h1 className="font-heading text-2xl font-bold">Settings</h1>

      <form
        action={toggleShopComingSoon}
        className="flex items-center justify-between rounded-xl border border-border p-4"
      >
        <div>
          <p className="font-medium">Shop coming soon</p>
          <p className="text-sm text-muted-foreground">
            When on, /shop shows a coming-soon page instead of the product grid.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="shopComingSoon"
              defaultChecked={settings.shopComingSoon}
              className="h-4 w-4"
            />
            On
          </label>
          <Button size="sm" type="submit">
            Save
          </Button>
        </div>
      </form>
    </div>
  );
}
