"use client";

import * as React from "react";
import { Image as ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CategoryPicker } from "@/components/CategoryPicker";
import type { RegisterState } from "./actions";

interface CategoryOption {
  label: string;
  value: string;
}

interface Props {
  isPending: boolean;
  state: RegisterState;
  categories: CategoryOption[]; // ADDED
}

export function ImageAndCategoryFields({
  isPending,
  state,
  categories,
}: Props) {
  return (
    <>
      <div className="space-y-1.5">
        <Label
          htmlFor="image"
          className="flex items-center gap-2 text-sm text-foreground font-semibold"
        >
          <ImageIcon className="h-4 w-4 text-muted-foreground" />
          {"Photo of your shop"}
        </Label>
        <Input
          id="image"
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={isPending}
          className="h-12 rounded-2xl pr-3 file:mr-4 file:h-full file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-primary/10 file:text-primary file:cursor-pointer hover:file:bg-primary/20 text-sm"
        />
        {state.errors?.image && (
          <p className="text-xs font-semibold text-destructive mt-0.5">
            {state.errors.image}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          {"JPG, PNG or WebP. Not more than 5MB."}
        </p>
      </div>

      <CategoryPicker
        options={categories}
        disabled={isPending}
        error={state.errors?.category}
        format="multi"
      />
    </>
  );
}
