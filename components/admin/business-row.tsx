// components/admin/business-row.tsx
"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  updateVendorStatusAction,
  toggleVendorPayoutFreezeAction,
  VendorDetails,
} from "@/lib/actions/admin-vendors";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/lib/toast";
import {
  MoreHorizontal,
  ShieldCheck,
  AlertOctagon,
  RefreshCw,
  Coins,
  Lock,
  ExternalLink,
} from "lucide-react";

interface BusinessRowProps {
  business: VendorDetails & {
    owner?: {
      isBanned: boolean;
    };
  };
}

export function BusinessRow({ business }: BusinessRowProps) {
  const [isPending, startTransition] = useTransition();
  const [localStatus, setLocalStatus] = useState(business.status);
  const [isFrozen, setIsFrozen] = useState(business.isPayoutFrozen);

  const handleStatusUpdate = (
    status: "approved" | "suspended" | "pending",
    isActive: boolean,
  ) => {
    startTransition(async () => {
      const response = await updateVendorStatusAction(
        business.id,
        status,
        isActive,
      );
      if (response.success) {
        setLocalStatus(status);
        toast.success(response.message ?? "Business status updated.");
      } else {
        toast.error(response.message);
      }
    });
  };

  const handleToggleFreeze = () => {
    const nextFreezeState = !isFrozen;
    startTransition(async () => {
      const response = await toggleVendorPayoutFreezeAction(
        business.id,
        nextFreezeState,
      );
      if (response.success) {
        setIsFrozen(nextFreezeState);
        toast.success(response.message ?? "Payout status updated.");
      } else {
        toast.error(response.message);
      }
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-primary/10 text-primary border-primary/20";
      case "suspended":
        return "bg-destructive/10 text-destructive border-destructive/20";
      default:
        return "bg-accent/10 text-accent border-accent/20";
    }
  };

  const statusLabel =
    localStatus === "approved"
      ? "Approved"
      : localStatus === "suspended"
        ? "Suspended"
        : "Waiting";

  return (
    <li
      className={`rounded-3xl border border-border bg-card p-4 sm:p-5 shadow-sm transition-colors hover:border-primary/30 ${isPending ? "opacity-60 pointer-events-none" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/admin/businesses/${business.id}`}
              className="truncate text-base font-extrabold text-primary hover:underline"
            >
              {business.name}
            </Link>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${getStatusStyle(localStatus)}`}
            >
              {statusLabel}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            /{business.slug}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {business.owner?.isBanned && (
              <span className="inline-flex items-center rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-bold text-white">
                Owner is banned
              </span>
            )}
            {isFrozen && (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/20 bg-rose-500/10 px-2.5 py-0.5 text-xs font-bold text-rose-600">
                <Lock className="size-3" /> Payouts frozen
              </span>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Shop actions"
              className="size-11 rounded-full hover:bg-muted cursor-pointer"
            >
              <MoreHorizontal className="h-4 w-4 text-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-52 bg-card border border-border text-card-foreground shadow-md rounded-xl"
          >
            <DropdownMenuLabel className="text-muted-foreground text-xs font-medium px-2 py-1.5">
              Actions
            </DropdownMenuLabel>

            {/* Direct access to full detail page explicitly inside the drop menu list */}
            <DropdownMenuItem asChild>
              <Link
                href={`/admin/businesses/${business.id}`}
                className="w-full flex items-center gap-2 cursor-pointer font-semibold text-xs py-2 hover:bg-muted"
              >
                <ExternalLink className="h-4 w-4" />
                <span>See full details</span>
              </Link>
            </DropdownMenuItem>

            {localStatus !== "approved" && (
              <DropdownMenuItem
                onClick={() => handleStatusUpdate("approved", true)}
                className="text-primary hover:bg-muted gap-2 cursor-pointer font-semibold text-xs py-2"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Approve shop</span>
              </DropdownMenuItem>
            )}

            <DropdownMenuItem
              onClick={handleToggleFreeze}
              className={`gap-2 cursor-pointer font-semibold text-xs py-2 ${
                isFrozen
                  ? "text-emerald-600 hover:bg-emerald-50/10"
                  : "text-amber-600 hover:bg-amber-500/10"
              }`}
            >
              <Coins className="h-4 w-4" />
              <span>{isFrozen ? "Unfreeze payouts" : "Freeze payouts"}</span>
            </DropdownMenuItem>

            {localStatus !== "suspended" && (
              <DropdownMenuItem
                onClick={() => handleStatusUpdate("suspended", false)}
                className="text-destructive hover:bg-destructive/10 gap-2 cursor-pointer font-semibold text-xs py-2"
              >
                <AlertOctagon className="h-4 w-4" />
                <span>Suspend shop</span>
              </DropdownMenuItem>
            )}

            {localStatus !== "pending" && (
              <DropdownMenuItem
                onClick={() => handleStatusUpdate("pending", false)}
                className="text-accent hover:bg-muted gap-2 cursor-pointer font-semibold text-xs py-2"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Set back to waiting</span>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-3">
        <div className="min-w-0">
          <dt className="text-xs font-semibold text-muted-foreground">
            Contact
          </dt>
          <dd className="mt-0.5 truncate font-medium text-foreground">
            {business.email}
          </dd>
          <dd className="truncate text-xs text-muted-foreground">
            {business.phone}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs font-semibold text-muted-foreground">
            Delivery price
          </dt>
          <dd className="mt-0.5 font-medium text-foreground">
            ₦{business.baseDeliveryFee} + ₦{business.deliveryFeePerKm}/km
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs font-semibold text-muted-foreground">
            Joined
          </dt>
          <dd className="mt-0.5 font-medium text-foreground">
            {new Date(business.createdAt).toLocaleDateString("en-NG")}
          </dd>
        </div>
      </dl>
    </li>
  );
}
