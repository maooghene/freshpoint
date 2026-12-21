// app/admin/businesses/page.tsx
import { getAllPlatformVendors } from "@/lib/actions/admin-vendors";
import { BusinessRow } from "@/components/admin/business-row";
import { PageHeading } from "@/components/business/PageHeading";

export const revalidate = 0;

export default async function AdminVendorsPage() {
  const vendors = await getAllPlatformVendors();

  return (
    <div className="space-y-8">
      <PageHeading
        plain="Registered"
        accent="shops"
        description="See every shop on FreshPoint. Approve, suspend or freeze payouts."
      />

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-foreground">All shops</h2>
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
          {vendors.length} total
        </span>
      </div>

      {vendors.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          No shops have registered yet.
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3">
          {vendors.map((vendor) => (
            <BusinessRow key={vendor.id} business={vendor} />
          ))}
        </ul>
      )}
    </div>
  );
}
