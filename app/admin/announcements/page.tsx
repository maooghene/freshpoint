import { listAnnouncementsForAdmin } from "@/lib/actions/admin-announcements";
import { prisma } from "@/lib/prisma";
import { PageHeading } from "@/components/business/PageHeading";
import { CreateAnnouncementForm } from "@/components/admin/announcements/CreateAnnouncementForm";
import { AnnouncementsTable } from "@/components/admin/announcements/AnnouncementsTable";

export default async function AdminAnnouncementsPage() {
  const [announcements, businesses] = await Promise.all([
    listAnnouncementsForAdmin(),
    prisma.business.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-8 max-w-5xl mx-auto text-foreground">
      <PageHeading
        plain="App"
        accent="announcements"
        description="Tell people about changes, downtime or maintenance. Shops and customers will see it at the top of the page."
      />

      <div className="bg-card rounded-3xl border border-border p-5 sm:p-6">
        <h2 className="text-lg font-bold mb-4 text-foreground">
          Write a new announcement
        </h2>
        <CreateAnnouncementForm businesses={businesses} />
      </div>

      <div className="bg-card rounded-3xl border border-border p-5 sm:p-6">
        <h2 className="text-lg font-bold mb-4 text-foreground">
          All announcements ({announcements.length})
        </h2>
        <AnnouncementsTable announcements={announcements} />
      </div>
    </div>
  );
}
