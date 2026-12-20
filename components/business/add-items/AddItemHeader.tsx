"use client";

import React from "react";
import { ItemType } from "./index";

interface AddItemHeaderProps {
  type: ItemType;
}

export function AddItemHeader({ type }: AddItemHeaderProps): React.JSX.Element {
  return (
    <div className="fp-rise mb-6 flex flex-col gap-1">
      <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
        {"Add a "}
        <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
          {type === "SERVICE" ? "service" : "product"}
        </span>
      </h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {type === "SERVICE"
          ? "Something customers can book, like a haircut or a massage."
          : "Something customers can buy online, like hair oil or a cream."}
      </p>
    </div>
  );
}
