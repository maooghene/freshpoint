"use client";

import React from "react";
import { UsersIcon } from "lucide-react";

export function EmptyStaffState(): React.JSX.Element {
  return (
    <div className="fp-pop text-center py-14 border border-dashed border-primary/20 rounded-3xl bg-primary/5">
      <UsersIcon className="mx-auto w-10 h-10 text-muted-foreground/40 mb-3" />
      <h3 className="text-base font-bold text-foreground mb-1">
        No team members yet
      </h3>
      <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed px-4">
        {
          "Tap Add a team member above and type their email. We will send them an invitation."
        }
      </p>
    </div>
  );
}
