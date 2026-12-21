// app/admin/categories/page.tsx
import {
  getBusinessCategories,
  getItemCategories,
} from "@/lib/actions/admin-categories";
import { PageHeading } from "@/components/business/PageHeading";
import { CategoriesManager } from "./CategoriesManager";

export default async function AdminCategoriesPage() {
  const [businessCategories, itemCategories] = await Promise.all([
    getBusinessCategories(),
    getItemCategories(),
  ]);

  return (
    <div className="space-y-8">
      <PageHeading
        plain="Shop"
        accent="categories"
        description="Manage the shop types and item groups used across FreshPoint."
      />

      <CategoriesManager
        initialBusinessCategories={businessCategories}
        initialItemCategories={itemCategories}
      />
    </div>
  );
}
