"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

const sampleProducts: Product[] = [
  {
    id: "1",
    name: "Premium Cotton T-Shirt",
    slug: "premium-cotton-tshirt",
    description: "Soft, breathable cotton t-shirt",
    short_description: "Classic fit cotton tee",
    price: 999,
    compare_at_price: 1499,
    cost_price: null,
    sku: "TSH-001",
    barcode: null,
    quantity: 50,
    category_id: null,
    images: [],
    is_active: true,
    is_featured: true,
    tags: ["clothing"],
    weight: null,
    dimensions: null,
    metadata: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "2",
    name: "Wireless Earbuds",
    slug: "wireless-earbuds",
    description: "High-quality audio experience",
    short_description: "True wireless earbuds",
    price: 2499,
    compare_at_price: 3999,
    cost_price: null,
    sku: "EAR-001",
    barcode: null,
    quantity: 30,
    category_id: null,
    images: [],
    is_active: true,
    is_featured: true,
    tags: ["electronics"],
    weight: null,
    dimensions: null,
    metadata: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "3",
    name: "Minimalist Watch",
    slug: "minimalist-watch",
    description: "Elegant timepiece for everyday wear",
    short_description: "Modern design watch",
    price: 4999,
    compare_at_price: null,
    cost_price: null,
    sku: "WAT-001",
    barcode: null,
    quantity: 20,
    category_id: null,
    images: [],
    is_active: true,
    is_featured: true,
    tags: ["watches"],
    weight: null,
    dimensions: null,
    metadata: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "4",
    name: "Leather Bag",
    slug: "leather-bag",
    description: "Genuine leather bag",
    short_description: "Premium leather bag",
    price: 3499,
    compare_at_price: 4499,
    cost_price: null,
    sku: "BAG-001",
    barcode: null,
    quantity: 15,
    category_id: null,
    images: [],
    is_active: true,
    is_featured: true,
    tags: ["accessories"],
    weight: null,
    dimensions: null,
    metadata: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>(sampleProducts);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const supabase = createClient();

  useEffect(() => {
    async function fetchProducts() {
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .eq("is_featured", true)
        .limit(4);
      
      if (data && data.length > 0) {
        setProducts(data);
      }
    }
    fetchProducts();
  }, [supabase]);

  const toggleWishlist = (id: string) => {
    setWishlist(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  return (
    <section className="py-24 lg:py-32 bg-secondary/50">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="flex items-end justify-between mb-16">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Featured</p>
            <h2 className="text-3xl lg:text-4xl font-normal tracking-tight">
              Best Sellers
            </h2>
          </div>
          <Link
            href="/products"
            className="hidden sm:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors duration-300"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {products.map((product) => (
            <div key={product.id} className="group">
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
                    onClick={() => toggleWishlist(product.id)}
                    className="w-9 h-9 bg-background/90 backdrop-blur rounded-full flex items-center justify-center hover:bg-background transition-colors"
                    aria-label="Add to wishlist"
                  >
                    <Heart 
                      className={cn(
                        "w-4 h-4",
                        wishlist.includes(product.id) 
                          ? "fill-foreground" 
                          : ""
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
                  {product.tags?.[0] || "Product"}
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
          ))}
        </div>

        {/* View All - Mobile */}
        <div className="mt-12 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-3 px-8 py-4 border border-foreground text-sm tracking-wide rounded-full hover:bg-foreground hover:text-background transition-all duration-300"
          >
            View All Products
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
