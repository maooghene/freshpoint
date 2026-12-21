// app/admin/audit-log/page.tsx
import { getAuditLog } from "@/lib/actions/admin-audit";
import { PageHeading } from "@/components/business/PageHeading";

export const revalidate = 0;

function actionStyle(action: string) {
  if (action.startsWith("BAN"))
    return "bg-destructive/10 text-destructive border-destructive/20";
  if (action.startsWith("UNBAN") || action.startsWith("APPROVE"))
    return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
  return "bg-primary/10 text-primary border-primary/20";
}

export default async function AdminAuditLogPage() {
  const entries = await getAuditLog();

  return (
    <div className="space-y-8">
      <PageHeading
        plain="Admin"
        accent="activity log"
        description="A record of what admins did on the platform, and when."
      />

      {entries.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          No admin actions yet.
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3">
          {entries.map((e) => (
            <li
              key={e.id}
              className="rounded-3xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${actionStyle(e.action)}`}
                >
                  {e.action.replace(/_/g, " ")}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(e.createdAt).toLocaleString("en-NG")}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-foreground">
                {e.actorName}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {e.targetType}: {e.targetLabel ?? e.targetId.slice(0, 8)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
