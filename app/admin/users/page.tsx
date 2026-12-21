// app/admin/users/page.tsx
import { searchPlatformUsers } from "@/lib/actions/admin-users";
import { PageHeading } from "@/components/business/PageHeading";
import { UserSearchTable } from "@/components/admin/user-search-table";

export const revalidate = 0;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const users = await searchPlatformUsers(q ?? "");

  return (
    <div className="space-y-8">
      <PageHeading
        plain="Customer"
        accent="list"
        description="Search people by name or email. You can also stop an account from using the app."
      />

      <UserSearchTable initialUsers={users} initialQuery={q ?? ""} />
    </div>
  );
}
