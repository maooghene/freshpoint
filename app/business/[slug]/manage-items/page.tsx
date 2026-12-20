import * as React from "react";
import { notFound } from "next/navigation";
import ManageItemsDashboard from "@/components/business/manage-items/index";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ManageItemsPageRoute({ params }: PageProps) {
  // Capture the dynamic tenant identifier (e.g., 'boyzltd') from the URL
  const { slug } = await params;

  if (!slug) {
    notFound();
  }

  return (
    <div className="w-full space-y-6 max-w-5xl mx-auto pb-24">
      <div className="flex flex-col gap-1 fp-rise">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          My{" "}
          <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
            items
          </span>
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Everything you sell. Hide, edit or delete anything you sell.
        </p>
      </div>

      {/* Render the clean, segmented architecture with the active business slug */}
      <ManageItemsDashboard businessSlug={slug} />
    </div>
  );
}
