"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Search, ShoppingBag } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState(query);
  const supabase = createClient();

  useEffect(() => {
    setInputValue(query);
    if (query.length < 2) {
      setProducts([]);
      return;
    }
    search(query);
  }, [query]);

  async function search(q: string) {
    setLoading(true);
    const { data } = await supabase
      .from("products")
      .select("*, category:categories(*)")
      .eq("is_active", true)
      .or(`name.ilike.%${q}%,description.ilike.%${q}%,tags.cs.{${q}}`)
      .limit(24);

    if (data) setProducts(data);
    setLoading(false);
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(inputValue.trim())}`;
    }
  };

  return (
    <main className="pt-28 pb-24">
      <div className="max-w-5xl mx-auto px-6">
        {/* Header */}
        <div className="mb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Search</p>
          <h1 className="text-3xl lg:text-4xl font-normal tracking-tight mb-8">
            {query ? `Results for "${query}"` : "Search Products"}
          </h1>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="relative max-w-lg">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search for products..."
              className="w-full pl-12 pr-6 py-4 bg-transparent border border-border rounded-full text-sm focus:outline-none focus:border-foreground transition-colors"
              autoFocus
            />
          </form>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[3/4] bg-muted rounded-lg mb-3" />
                <div className="h-3 bg-muted rounded w-2/3 mb-2" />
                <div className="h-3 bg-muted rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : query.length < 2 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Search className="w-10 h-10 mx-auto mb-4 opacity-30" />
            <p className="text-sm">Type at least 2 characters to search</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag className="w-10 h-10 mx-auto mb-4 text-muted-foreground/30" />
            <p className="mb-2">No products found for &ldquo;{query}&rdquo;</p>
            <p className="text-sm text-muted-foreground mb-6">Try a different search term or browse categories.</p>
            <Link
              href="/products"
              className="text-sm underline underline-offset-4"
            >
              Browse all products
            </Link>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-8">{products.length} results</p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <Link key={product.id} href={`/products/${product.slug}`} className="group">
                  <div className="relative aspect-[3/4] bg-card rounded-lg overflow-hidden mb-3">
                    {product.images?.[0] ? (
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-muted">
                        <ShoppingBag className="w-8 h-8 text-muted-foreground/30" />
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                    {product.category?.name || product.tags?.[0] || "Product"}
                  </p>
                  <h3 className="text-sm line-clamp-1 mb-1">{product.name}</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm">{formatPrice(product.price)}</span>
                    {product.compare_at_price && (
                      <span className="text-xs text-muted-foreground line-through">
                        {formatPrice(product.compare_at_price)}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Suspense fallback={
        <main className="pt-28 pb-24">
          <div className="max-w-5xl mx-auto px-6 animate-pulse">
            <div className="h-8 bg-muted rounded w-64 mb-12" />
          </div>
        </main>
      }>
        <SearchResults />
      </Suspense>
      <Footer />
    </div>
  );
}
