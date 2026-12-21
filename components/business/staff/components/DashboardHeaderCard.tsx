"use client";

import React from "react";
import { UsersIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StaffMember } from "../types";

interface DashboardHeaderCardProps {
  staffList: StaffMember[];
  showAddForm: boolean;
  onToggleAddForm: () => void;
}

export function DashboardHeaderCard({
  staffList,
  showAddForm,
  onToggleAddForm,
}: DashboardHeaderCardProps): React.JSX.Element {
  const activeCount = staffList.filter((s) => s.isActive).length;

  return (
    /* Delay the horizontal row transformation to medium screens to prevent small-device layout squishing */
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-border bg-card p-4 rounded-3xl shadow-sm transition-colors duration-200 w-full min-w-0 fp-rise">
      <div className="flex items-center gap-3 min-w-0">
        <div className="size-11 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
          <UsersIcon className="w-5 h-5 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="font-bold text-sm text-foreground truncate">
            {staffList.length} team member{staffList.length !== 1 ? "s" : ""}
          </p>
          <p className="text-xs text-muted-foreground font-medium truncate">
            {activeCount} active
          </p>
        </div>
      </div>
      <Button
        onClick={onToggleAddForm}
        className="fp-press rounded-full font-bold gap-2 cursor-pointer shadow-sm text-sm h-11 px-6 w-full md:w-auto shrink-0"
      >
        <PlusIcon className="w-4 h-4" />
        {showAddForm ? "Close" : "Add a team member"}
      </Button>
    </div>
  );
}
