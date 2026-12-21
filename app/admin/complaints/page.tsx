// app/admin/complaints/page.tsx
import { getAllPlatformComplaints } from "@/lib/actions/admin-complaints";
import { PageHeading } from "@/components/business/PageHeading";
import { ComplaintCard } from "@/components/admin/complaint-card";

export const revalidate = 0;

export default async function AdminComplaintsPage() {
  const complaints = await getAllPlatformComplaints();

  const openTickets = complaints.filter((c) => c.status !== "RESOLVED");
  const resolvedTickets = complaints.filter((c) => c.status === "RESOLVED");

  return (
    <div className="space-y-8">
      <PageHeading
        plain="Customer"
        accent="complaints"
        description="See what customers and shops are complaining about, and mark each one when it is fixed."
      />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            Open complaints ({openTickets.length})
          </h2>
          {openTickets.length === 0 ? (
            <div className="text-sm text-muted-foreground border border-dashed border-border rounded-3xl p-8 text-center bg-card">
              Nothing to fix right now. No open complaints.
            </div>
          ) : (
            openTickets.map((c) => <ComplaintCard key={c.id} complaint={c} />)
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            Fixed complaints ({resolvedTickets.length})
          </h2>
          {resolvedTickets.length === 0 ? (
            <div className="text-sm text-muted-foreground border border-dashed border-border rounded-3xl p-8 text-center bg-card">
              No fixed complaints yet.
            </div>
          ) : (
            resolvedTickets.map((c) => (
              <ComplaintCard key={c.id} complaint={c} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
