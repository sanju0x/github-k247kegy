"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/utils";
import type { WishlistItem } from "@/lib/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    fetchWishlist();
  }, []);

  async function fetchWishlist() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from("wishlist_items")
      .select("*, product:products(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) setItems(data);
    setLoading(false);
  }

  async function removeItem(itemId: string) {
    setRemoving(itemId);
    await supabase.from("wishlist_items").delete().eq("id", itemId);
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    setRemoving(null);
  }

  async function moveToCart(item: WishlistItem) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: existing } = await supabase
      .from("cart_items")
      .select("id, quantity")
      .eq("user_id", user.id)
      .eq("product_id", item.product_id)
      .maybeSingle();

    if (existing) {
      await supabase
        .from("cart_items")
        .update({ quantity: existing.quantity + 1 })
        .eq("id", existing.id);
    } else {
      await supabase.from("cart_items").insert({
        user_id: user.id,
        product_id: item.product_id,
        quantity: 1,
      });
    }

    await removeItem(item.id);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-24">
          <div className="max-w-5xl mx-auto px-6 animate-pulse">
            <div className="h-8 bg-muted rounded w-48 mb-12" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i}>
                  <div className="aspect-[3/4] bg-muted rounded-lg mb-3" />
                  <div className="h-3 bg-muted rounded w-2/3 mb-2" />
                  <div className="h-3 bg-muted rounded w-1/3" />
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-28 pb-24">
        <div className="max-w-5xl mx-auto px-6">
          {/* Header */}
          <div className="mb-12">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Account</p>
            <h1 className="text-3xl lg:text-4xl font-normal tracking-tight">Wishlist</h1>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-24">
              <Heart className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
              <h2 className="text-xl mb-2">Your wishlist is empty</h2>
              <p className="text-sm text-muted-foreground mb-8">
                Save items you love to your wishlist.
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 border border-foreground rounded-full text-sm hover:bg-foreground hover:text-background transition-all duration-300"
              >
                Browse Products
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {items.map((item) => (
                <div key={item.id} className="group">
                  <div className="relative aspect-[3/4] bg-card rounded-lg overflow-hidden mb-3">
                    {item.product?.images?.[0] ? (
                      <Image
                        src={item.product.images[0]}
                        alt={item.product?.name || "Product"}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-muted">
                        <ShoppingBag className="w-8 h-8 text-muted-foreground/30" />
                      </div>
                    )}

                    {/* Actions overlay */}
                    <div className="absolute top-3 right-3">
                      <button
                        onClick={() => removeItem(item.id)}
                        disabled={removing === item.id}
                        className="w-9 h-9 bg-background/90 backdrop-blur rounded-full flex items-center justify-center hover:bg-background transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive transition-colors" />
                      </button>
                    </div>

                    {/* Move to Cart */}
                    <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                      <button
                        onClick={() => moveToCart(item)}
                        className="w-full py-3 bg-foreground text-background text-xs uppercase tracking-wider hover:opacity-90 transition-opacity"
                      >
                        Move to Cart
                      </button>
                    </div>
                  </div>

                  <Link href={`/products/${item.product?.slug}`} className="block">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                      {item.product?.tags?.[0] || "Product"}
                    </p>
                    <h3 className="text-sm line-clamp-1 mb-1">{item.product?.name}</h3>
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm">{formatPrice(item.product?.price || 0)}</span>
                      {item.product?.compare_at_price && (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatPrice(item.product.compare_at_price)}
                        </span>
                      )}
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
