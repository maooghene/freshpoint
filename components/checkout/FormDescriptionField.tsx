"use client";

import * as React from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileText } from "lucide-react";

interface FormDescriptionFieldProps {
  isPending: boolean;
}

export function FormDescriptionField({ isPending }: FormDescriptionFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label
        htmlFor="description"
        className="flex items-center gap-2 text-sm text-foreground font-semibold"
      >
        <FileText className="h-4 w-4 text-muted-foreground" />
        About your shop
      </Label>
      <Textarea
        id="description"
        name="description"
        placeholder="Tell customers what you do and what you are good at"
        rows={3}
        disabled={isPending}
        className="rounded-2xl px-4 py-3 text-base sm:text-sm resize-none"
      />
    </div>
  );
}
