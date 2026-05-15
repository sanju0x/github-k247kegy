import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { Plus, Search, Tags, Edit, Trash2, MoreHorizontal } from "lucide-react";
import CategoryActions from "@/components/admin/CategoryActions";

export default async function CategoriesPage() {
  const supabase = await createClient();
  
  const { data: categories } = await supabase
    .from("categories")
    .select("*, products(count)")
    .order("sort_order", { ascending: true });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
          <p className="text-muted-foreground mt-1">
            Organize your products with categories
          </p>
        </div>
        <Link
          href="/admin/categories/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </Link>
      </div>

      {/* Categories Grid */}
      {categories && categories.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <div
              key={category.id}
              className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-lg hover:border-transparent transition-all group"
            >
              {/* Image */}
              <div className="aspect-video bg-secondary flex items-center justify-center relative">
                {category.image_url ? (
                  <img
                    src={category.image_url}
                    alt={category.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Tags className="w-12 h-12 text-muted-foreground/30" />
                )}
                
                {/* Status Badge */}
                <span className={`absolute top-3 right-3 px-2 py-1 text-xs font-medium rounded-full ${
                  category.is_active
                    ? "bg-success/10 text-success"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {category.is_active ? "Active" : "Hidden"}
                </span>
              </div>

              {/* Info */}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{category.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {category.products?.[0]?.count || 0} products
                    </p>
                  </div>
                  <CategoryActions categoryId={category.id} />
                </div>

                {category.description && (
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                    {category.description}
                  </p>
                )}

                <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-sm text-muted-foreground">
                  <span>/{category.slug}</span>
                  <span>Sort: {category.sort_order}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <Tags className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
          <p className="font-medium">No categories yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Create categories to organize your products
          </p>
          <Link
            href="/admin/categories/new"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Category
          </Link>
        </div>
      )}
    </div>
  );
}
