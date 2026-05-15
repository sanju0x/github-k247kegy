"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/utils";
import type { CartItem } from "@/lib/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    fetchCart();
  }, []);

  async function fetchCart() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from("cart_items")
      .select("*, product:products(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) setCartItems(data);
    setLoading(false);
  }

  async function updateQuantity(itemId: string, newQty: number) {
    if (newQty < 1) return;
    setUpdating(itemId);
    await supabase.from("cart_items").update({ quantity: newQty }).eq("id", itemId);
    setCartItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, quantity: newQty } : item))
    );
    setUpdating(null);
  }

  async function removeItem(itemId: string) {
    setUpdating(itemId);
    await supabase.from("cart_items").delete().eq("id", itemId);
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));
    setUpdating(null);
  }

  const subtotal = cartItems.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0);

  const shippingCost = subtotal >= 999 ? 0 : 99;
  const total = subtotal + shippingCost;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-24">
          <div className="max-w-5xl mx-auto px-6 animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-48 mb-12" />
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-28 bg-muted rounded-lg" />
            ))}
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
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Shopping</p>
            <h1 className="text-3xl lg:text-4xl font-normal tracking-tight">Your Cart</h1>
          </div>

          {cartItems.length === 0 ? (
            <div className="text-center py-24">
              <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
              <h2 className="text-xl mb-2">Your cart is empty</h2>
              <p className="text-sm text-muted-foreground mb-8">Add some products to get started.</p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 border border-foreground rounded-full text-sm hover:bg-foreground hover:text-background transition-all duration-300"
              >
                <ArrowLeft className="w-4 h-4" />
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-12">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-0 divide-y divide-border">
                {cartItems.map((item) => (
                  <div key={item.id} className="py-6 flex gap-5">
                    {/* Image */}
                    <div className="relative w-24 h-24 bg-muted rounded-lg overflow-hidden shrink-0">
                      {item.product?.images?.[0] ? (
                        <Image
                          src={item.product.images[0]}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <ShoppingBag className="w-8 h-8 text-muted-foreground/30" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                        {item.product?.category_id || "Product"}
                      </p>
                      <Link
                        href={`/products/${item.product?.slug}`}
                        className="font-medium hover:underline underline-offset-4 line-clamp-1"
                      >
                        {item.product?.name}
                      </Link>
                      <p className="text-sm mt-1">{formatPrice(item.product?.price || 0)}</p>

                      <div className="flex items-center gap-4 mt-3">
                        {/* Quantity */}
                        <div className="flex items-center border border-border rounded-full overflow-hidden">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1 || updating === item.id}
                            className="px-3 py-1.5 hover:bg-secondary transition-colors disabled:opacity-40"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 text-sm tabular-nums">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={updating === item.id || item.quantity >= (item.product?.quantity || 99)}
                            className="px-3 py-1.5 hover:bg-secondary transition-colors disabled:opacity-40"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(item.id)}
                          disabled={updating === item.id}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Line Total */}
                    <div className="text-right shrink-0">
                      <p className="font-medium">
                        {formatPrice((item.product?.price || 0) * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="lg:col-span-1">
                <div className="sticky top-28 border border-border rounded-lg p-6 space-y-4">
                  <h2 className="font-medium text-lg">Order Summary</h2>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span>{shippingCost === 0 ? "Free" : formatPrice(shippingCost)}</span>
                    </div>
                    {shippingCost > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Add {formatPrice(999 - subtotal)} more for free shipping
                      </p>
                    )}
                    <div className="pt-3 border-t border-border flex justify-between font-medium text-base">
                      <span>Total</span>
                      <span>{formatPrice(total)}</span>
                    </div>
                  </div>

                  <Link
                    href="/checkout"
                    className="block w-full py-3.5 bg-foreground text-background text-sm text-center tracking-wide rounded-full hover:opacity-90 transition-opacity"
                  >
                    Checkout
                    <ArrowRight className="inline ml-2 w-4 h-4" />
                  </Link>

                  <Link
                    href="/products"
                    className="block text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
