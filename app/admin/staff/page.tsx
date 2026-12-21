// app/admin/staff/page.tsx
import {
  getPlatformAdminCrewList,
  provisionPlatformAdminAction,
  togglePlatformStaffStatusAction,
} from "@/lib/actions/admin-staff-management";
import { PlatformAdminRole } from "@prisma/client";
import { PageHeading } from "@/components/business/PageHeading";
import { ShieldCheck, UserMinus, UserCheck } from "lucide-react";

export const revalidate = 0;

const ROLE_LABEL: Record<string, string> = {
  SUPPORT_AGENT: "Support agent",
  LOGISTICS_AUDITOR: "Delivery checker",
  PLATFORM_MANAGER: "Platform manager",
};

const fieldClass =
  "h-12 w-full rounded-2xl border border-border bg-background px-4 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm";

export default async function AdminStaffPage() {
  const crew = await getPlatformAdminCrewList();

  async function handleAddStaffSubmit(formData: FormData) {
    "use server";
    const email = formData.get("email") as string;
    const role = formData.get("role") as PlatformAdminRole;

    if (email && role) {
      await provisionPlatformAdminAction(email, role);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeading
        plain="Admin"
        accent="team"
        description="Give someone from your team access to the admin area, and switch it off when they leave."
      />

      <div className="grid items-start gap-6 md:grid-cols-3">
        <section className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6 md:col-span-1">
          <h2 className="text-lg font-extrabold text-foreground">
            Add a team member
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            They must already have a FreshPoint account. Use the email they
            signed up with.
          </p>
          <form action={handleAddStaffSubmit} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="text-sm font-semibold text-foreground"
              >
                Their email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="name@email.com"
                required
                className={fieldClass}
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="role"
                className="text-sm font-semibold text-foreground"
              >
                What they can do
              </label>
              <select id="role" name="role" required className={fieldClass}>
                <option value="SUPPORT_AGENT">
                  Support agent (complaints only)
                </option>
                <option value="LOGISTICS_AUDITOR">
                  Delivery checker (delivery prices)
                </option>
                <option value="PLATFORM_MANAGER">
                  Platform manager (everything)
                </option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
            >
              <ShieldCheck className="size-4" /> Give access
            </button>
          </form>
        </section>

        <section className="md:col-span-2">
          <h2 className="mb-3 text-lg font-extrabold text-foreground">
            People with access
          </h2>
          {crew.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
              No one has been added yet.
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3">
              {crew.map((member) => (
                <li
                  key={member.id}
                  className="flex items-center justify-between gap-3 rounded-3xl border border-border bg-card p-4 shadow-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate text-base font-extrabold text-foreground">
                      {member.user.firstName} {member.user.lastName || ""}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {member.user.email}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-xs font-semibold text-foreground">
                        {ROLE_LABEL[member.adminRole] ?? member.adminRole}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                          member.isActive
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700"
                            : "border-destructive/20 bg-destructive/10 text-destructive"
                        }`}
                      >
                        {member.isActive ? "Active" : "Switched off"}
                      </span>
                    </div>
                  </div>
                  <form
                    action={async () => {
                      "use server";
                      await togglePlatformStaffStatusAction(
                        member.id,
                        !member.isActive,
                      );
                    }}
                  >
                    <button
                      type="submit"
                      aria-label={
                        member.isActive
                          ? "Switch off access"
                          : "Switch on access"
                      }
                      className={`inline-flex size-11 cursor-pointer items-center justify-center rounded-full border transition ${
                        member.isActive
                          ? "border-destructive/30 text-destructive hover:bg-destructive/10"
                          : "border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/10"
                      }`}
                    >
                      {member.isActive ? (
                        <UserMinus className="size-4" />
                      ) : (
                        <UserCheck className="size-4" />
                      )}
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
