// components/admin/user-search-table.tsx
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  PlatformUserRow,
  searchPlatformUsers,
} from "@/lib/actions/admin-users";
import { toggleCustomerBanAction } from "@/lib/actions/admin-complaints";
import { toast } from "@/lib/toast";
import { Search, Ban, ShieldCheck, Link2 } from "lucide-react";

interface UserSearchTableProps {
  initialUsers: PlatformUserRow[];
  initialQuery: string;
}

export function UserSearchTable({
  initialUsers,
  initialQuery,
}: UserSearchTableProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [users, setUsers] = useState(initialUsers);
  const [isSearching, startSearch] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const runSearch = (value: string) => {
    setQuery(value);
    startSearch(async () => {
      const results = await searchPlatformUsers(value);
      setUsers(results);
      router.replace(
        value ? `/admin/users?q=${encodeURIComponent(value)}` : "/admin/users",
        { scroll: false },
      );
    });
  };

  const handleBanToggle = async (userId: string, currentlyBanned: boolean) => {
    setPendingId(userId);
    const response = await toggleCustomerBanAction(userId, !currentlyBanned);
    if (response.success) {
      const refreshed = await searchPlatformUsers(query);
      setUsers(refreshed);
      toast.success(response.message);
    } else {
      toast.error(response.message);
    }
    setPendingId(null);
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => runSearch(e.target.value)}
          placeholder="Search by name or email"
          aria-label="Search customers"
          className="h-12 w-full rounded-full border border-border bg-card pl-11 pr-4 text-base text-foreground shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
        />
      </div>

      {isSearching ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Searching...
        </p>
      ) : users.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          No one matches that search.
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3">
          {users.map((u) => (
            <li
              key={u.id}
              className="rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-base font-extrabold text-foreground">
                    {u.firstName} {u.lastName || ""}
                  </p>
                  <Link
                    href={`/admin/users/${u.id}`}
                    className="block truncate text-sm font-semibold text-primary hover:underline"
                  >
                    {u.email}
                  </Link>
                </div>
                {u.isBanned ? (
                  <span className="shrink-0 rounded-full border border-destructive/20 bg-destructive/10 px-2.5 py-0.5 text-xs font-bold text-destructive">
                    Banned
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                    Active
                  </span>
                )}
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-3">
                <div className="min-w-0">
                  <dt className="text-xs font-semibold text-muted-foreground">
                    Shop
                  </dt>
                  <dd className="mt-0.5 space-y-1">
                    {u.businesses.length === 0 ? (
                      <span className="text-xs text-muted-foreground">
                        No shop
                      </span>
                    ) : (
                      u.businesses.map((b) => (
                        <div key={b.id} className="flex items-center gap-1.5">
                          <Link
                            href={`/admin/businesses/${b.id}`}
                            className="inline-flex min-w-0 items-center gap-1 text-xs font-semibold text-primary hover:underline"
                          >
                            <span className="truncate">{b.name}</span>
                            <Link2 className="size-3 shrink-0 opacity-60" />
                          </Link>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-bold ${
                              b.isActive
                                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700"
                                : "border-destructive/20 bg-destructive/10 text-destructive"
                            }`}
                          >
                            {b.isActive ? "Live" : "Frozen"}
                          </span>
                        </div>
                      ))
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-muted-foreground">
                    Activity
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {u._count.bookings} bookings, {u._count.orders} orders
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-muted-foreground">
                    Joined
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {new Date(u.createdAt).toLocaleDateString("en-NG")}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  disabled={pendingId === u.id}
                  onClick={() => handleBanToggle(u.id, u.isBanned)}
                  className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border px-5 text-sm font-bold transition disabled:opacity-50 ${
                    u.isBanned
                      ? "border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/10"
                      : "border-destructive/30 text-destructive hover:bg-destructive/10"
                  }`}
                >
                  {u.isBanned ? (
                    <>
                      <ShieldCheck className="size-4" /> Allow back
                    </>
                  ) : (
                    <>
                      <Ban className="size-4" /> Ban account
                    </>
                  )}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
