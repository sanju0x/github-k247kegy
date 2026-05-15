"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Search, SlidersHorizontal, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, cn } from "@/lib/utils";
import type { Product, Category } from "@/lib/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState("newest");

  const supabase = createClient();

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      
      const { data: categoriesData } = await supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("name");
      
      if (categoriesData) setCategories(categoriesData);

      let query = supabase
        .from("products")
        .select("*, category:categories(*)")
        .eq("is_active", true);

      if (selectedCategory) {
        query = query.eq("category_id", selectedCategory);
      }

      if (searchQuery) {
        query = query.ilike("name", `%${searchQuery}%`);
      }

      switch (sortBy) {
        case "price_low":
          query = query.order("price", { ascending: true });
          break;
        case "price_high":
          query = query.order("price", { ascending: false });
          break;
        case "name":
          query = query.order("name", { ascending: true });
          break;
        default:
          query = query.order("created_at", { ascending: false });
      }

      const { data: productsData } = await query;
      
      if (productsData) {
        setProducts(productsData);
      }
      
      setLoading(false);
    }

    fetchData();
  }, [supabase, selectedCategory, searchQuery, sortBy]);

  const toggleWishlist = (id: string) => {
    setWishlist(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory(null);
    setSortBy("newest");
  };

  const hasActiveFilters = searchQuery || selectedCategory;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-28 pb-24">
        <div className="max-w-6xl mx-auto px-6">
          {/* Header */}
          <div className="mb-12">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Collection</p>
            <h1 className="text-3xl lg:text-4xl font-normal tracking-tight">All Products</h1>
          </div>

          {/* Controls */}
          <div className="flex flex-col lg:flex-row gap-4 mb-12 pb-8 border-b border-border">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-transparent border border-border rounded-full text-sm focus:outline-none focus:border-foreground transition-colors"
              />
            </div>

            <div className="flex gap-3">
              {/* Filter Toggle (Mobile) */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden flex items-center gap-2 px-5 py-3 border border-border rounded-full text-sm hover:border-foreground transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </button>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-5 py-3 bg-transparent border border-border rounded-full text-sm focus:outline-none focus:border-foreground transition-colors appearance-none cursor-pointer"
              >
                <option value="newest">Newest</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="name">Name</option>
              </select>
            </div>
          </div>

          <div className="flex gap-12">
            {/* Sidebar Filters */}
            <aside className={cn(
              "w-48 shrink-0",
              "lg:block",
              showFilters ? "fixed inset-0 z-50 bg-background p-6 lg:relative lg:p-0" : "hidden"
            )}>
              {/* Mobile Close */}
              <div className="lg:hidden flex items-center justify-between mb-8">
                <h3 className="text-sm uppercase tracking-[0.15em]">Filters</h3>
                <button onClick={() => setShowFilters(false)} className="p-2">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-8">
                {/* Categories */}
                <div>
                  <h3 className="text-xs uppercase tracking-[0.15em] text-muted-foreground mb-4">Categories</h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className={cn(
                        "block text-sm transition-colors",
                        !selectedCategory ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      All
                    </button>
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.id)}
                        className={cn(
                          "block text-sm transition-colors",
                          selectedCategory === category.id ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {category.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Clear */}
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </aside>

            {/* Products Grid */}
            <div className="flex-1">
              {/* Results */}
              <p className="text-sm text-muted-foreground mb-8">
                {loading ? "Loading..." : `${products.length} products`}
              </p>

              {loading ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="aspect-[3/4] bg-muted rounded-lg mb-4" />
                      <div className="h-3 bg-muted rounded w-1/3 mb-2" />
                      <div className="h-4 bg-muted rounded w-2/3 mb-2" />
                      <div className="h-4 bg-muted rounded w-1/4" />
                    </div>
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-20">
                  <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
                  <h3 className="text-lg mb-2">No products found</h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Try adjusting your filters
                  </p>
                  <button
                    onClick={clearFilters}
                    className="text-sm underline underline-offset-4"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isWishlisted={wishlist.includes(product.id)}
                      onToggleWishlist={() => toggleWishlist(product.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function ProductCard({ 
  product, 
  isWishlisted, 
  onToggleWishlist 
}: { 
  product: Product; 
  isWishlisted: boolean;
  onToggleWishlist: () => void;
}) {
  return (
    <div className="group">
      {/* Image */}
      <div className="relative aspect-[3/4] bg-card rounded-lg overflow-hidden mb-4">
        {product.images && product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-muted">
            <ShoppingBag className="w-10 h-10 text-muted-foreground/30" />
          </div>
        )}

        {/* Sale Badge */}
        {product.compare_at_price && product.compare_at_price > product.price && (
          <div className="absolute top-3 left-3 px-2 py-1 bg-foreground text-background text-[10px] uppercase tracking-wider">
            Sale
          </div>
        )}

        {/* Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={(e) => { e.preventDefault(); onToggleWishlist(); }}
            className="w-9 h-9 bg-background/90 backdrop-blur rounded-full flex items-center justify-center hover:bg-background transition-colors"
            aria-label="Add to wishlist"
          >
            <Heart 
              className={cn(
                "w-4 h-4",
                isWishlisted ? "fill-foreground" : ""
              )} 
              strokeWidth={1.5}
            />
          </button>
        </div>

        {/* Quick Add */}
        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button className="w-full py-3 bg-foreground text-background text-xs uppercase tracking-wider hover:opacity-90 transition-opacity">
            Add to Cart
          </button>
        </div>
      </div>

      {/* Info */}
      <Link href={`/products/${product.slug}`} className="block">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
          {product.category?.name || product.tags?.[0] || "Product"}
        </p>
        <h3 className="text-sm mb-2 line-clamp-1">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-2">
          <span className="text-sm">{formatPrice(product.price)}</span>
          {product.compare_at_price && (
            <span className="text-xs text-muted-foreground line-through">
              {formatPrice(product.compare_at_price)}
            </span>
          )}
        </div>
      </Link>
    </div>
  );
}
