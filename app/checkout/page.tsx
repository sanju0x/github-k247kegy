"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, ArrowLeft, CreditCard, Truck, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, generateOrderNumber } from "@/lib/utils";
import type { CartItem } from "@/lib/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface ShippingForm {
  full_name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [step, setStep] = useState<"shipping" | "payment" | "success">("shipping");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [form, setForm] = useState<ShippingForm>({
    full_name: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postal_code: "",
    country: "India",
  });

  const supabase = createClient();

  useEffect(() => {
    async function fetchCart() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth/login?redirect=/checkout");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, phone, address, city, state, postal_code, country")
        .eq("id", user.id)
        .maybeSingle();

      if (profile) {
        setForm((prev) => ({
          ...prev,
          full_name: profile.full_name || "",
          phone: profile.phone || "",
          address: profile.address || "",
          city: profile.city || "",
          state: profile.state || "",
          postal_code: profile.postal_code || "",
          country: profile.country || "India",
        }));
      }

      const { data } = await supabase
        .from("cart_items")
        .select("*, product:products(*)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (data) setCartItems(data);
      setLoading(false);
    }

    fetchCart();
  }, []);

  const subtotal = cartItems.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0);
  const shippingCost = subtotal >= 999 ? 0 : 99;
  const total = subtotal + shippingCost;

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePlaceOrder = async () => {
    setPlacing(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const orderNumber = generateOrderNumber();
    const shippingAddress = { ...form };

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: user.id,
        status: "pending",
        subtotal,
        shipping_cost: shippingCost,
        tax: 0,
        discount: 0,
        total,
        currency: "INR",
        payment_status: paymentMethod === "cod" ? "pending" : "paid",
        payment_method: paymentMethod,
        shipping_address: shippingAddress,
      })
      .select()
      .single();

    if (orderError || !order) {
      alert("Failed to place order. Please try again.");
      setPlacing(false);
      return;
    }

    // Insert order items
    const orderItems = cartItems.map((item) => ({
      order_id: order.id,
      product_id: item.product_id,
      product_name: item.product?.name || "",
      product_image: item.product?.images?.[0] || null,
      quantity: item.quantity,
      unit_price: item.product?.price || 0,
      total_price: (item.product?.price || 0) * item.quantity,
    }));

    await supabase.from("order_items").insert(orderItems);

    // Clear cart
    await supabase.from("cart_items").delete().eq("user_id", user.id);

    setStep("success");
    setPlacing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-24">
          <div className="max-w-5xl mx-auto px-6 animate-pulse">
            <div className="h-8 bg-muted rounded w-48 mb-12" />
            <div className="grid lg:grid-cols-2 gap-12">
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-muted rounded" />)}
              </div>
              <div className="h-64 bg-muted rounded" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (step === "success") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-24">
          <div className="max-w-lg mx-auto px-6 text-center py-16">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full border border-border flex items-center justify-center">
              <Check className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-normal tracking-tight mb-3">Order Placed!</h1>
            <p className="text-muted-foreground mb-8">
              Thank you for your order. You will receive a confirmation email shortly.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/orders"
                className="px-6 py-3 bg-foreground text-background rounded-full text-sm hover:opacity-90 transition-opacity"
              >
                View Orders
              </Link>
              <Link
                href="/products"
                className="px-6 py-3 border border-border rounded-full text-sm hover:border-foreground transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-24">
          <div className="max-w-lg mx-auto px-6 text-center py-16">
            <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
            <h1 className="text-xl mb-4">Your cart is empty</h1>
            <Link href="/products" className="text-sm underline underline-offset-4">
              Browse products
            </Link>
          </div>
        </main>
        <Footer />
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
            <Link
              href="/cart"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Cart
            </Link>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Checkout</p>
            <h1 className="text-3xl lg:text-4xl font-normal tracking-tight">Complete Your Order</h1>
          </div>

          <div className="grid lg:grid-cols-5 gap-12">
            {/* Left: Form */}
            <div className="lg:col-span-3 space-y-8">
              {/* Steps */}
              <div className="flex items-center gap-4 text-sm">
                <button
                  onClick={() => setStep("shipping")}
                  className={`flex items-center gap-2 ${step === "shipping" ? "text-foreground" : "text-muted-foreground"}`}
                >
                  <Truck className="w-4 h-4" />
                  Shipping
                </button>
                <span className="text-border">—</span>
                <button
                  onClick={() => step !== "shipping" && setStep("payment")}
                  className={`flex items-center gap-2 ${step === "payment" ? "text-foreground" : "text-muted-foreground"}`}
                >
                  <CreditCard className="w-4 h-4" />
                  Payment
                </button>
              </div>

              {step === "shipping" && (
                <div className="space-y-4">
                  <h2 className="font-medium">Shipping Address</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block text-sm text-muted-foreground mb-1.5">Full Name *</label>
                      <input
                        type="text"
                        name="full_name"
                        value={form.full_name}
                        onChange={handleFormChange}
                        required
                        className="w-full px-4 py-3 bg-transparent border border-border rounded-lg text-sm focus:outline-none focus:border-foreground transition-colors"
                        placeholder="Jane Doe"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm text-muted-foreground mb-1.5">Phone *</label>
                      <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleFormChange}
                        required
                        className="w-full px-4 py-3 bg-transparent border border-border rounded-lg text-sm focus:outline-none focus:border-foreground transition-colors"
                        placeholder="+91 99999 99999"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm text-muted-foreground mb-1.5">Address *</label>
                      <input
                        type="text"
                        name="address"
                        value={form.address}
                        onChange={handleFormChange}
                        required
                        className="w-full px-4 py-3 bg-transparent border border-border rounded-lg text-sm focus:outline-none focus:border-foreground transition-colors"
                        placeholder="Street address, apartment, etc."
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-muted-foreground mb-1.5">City *</label>
                      <input
                        type="text"
                        name="city"
                        value={form.city}
                        onChange={handleFormChange}
                        required
                        className="w-full px-4 py-3 bg-transparent border border-border rounded-lg text-sm focus:outline-none focus:border-foreground transition-colors"
                        placeholder="Mumbai"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-muted-foreground mb-1.5">State *</label>
                      <input
                        type="text"
                        name="state"
                        value={form.state}
                        onChange={handleFormChange}
                        required
                        className="w-full px-4 py-3 bg-transparent border border-border rounded-lg text-sm focus:outline-none focus:border-foreground transition-colors"
                        placeholder="Maharashtra"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-muted-foreground mb-1.5">PIN Code *</label>
                      <input
                        type="text"
                        name="postal_code"
                        value={form.postal_code}
                        onChange={handleFormChange}
                        required
                        className="w-full px-4 py-3 bg-transparent border border-border rounded-lg text-sm focus:outline-none focus:border-foreground transition-colors"
                        placeholder="400001"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-muted-foreground mb-1.5">Country</label>
                      <select
                        name="country"
                        value={form.country}
                        onChange={handleFormChange}
                        className="w-full px-4 py-3 bg-transparent border border-border rounded-lg text-sm focus:outline-none focus:border-foreground transition-colors appearance-none"
                      >
                        <option value="India">India</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (!form.full_name || !form.phone || !form.address || !form.city || !form.state || !form.postal_code) {
                        alert("Please fill in all required fields.");
                        return;
                      }
                      setStep("payment");
                    }}
                    className="w-full py-3.5 bg-foreground text-background text-sm tracking-wide rounded-full hover:opacity-90 transition-opacity"
                  >
                    Continue to Payment
                  </button>
                </div>
              )}

              {step === "payment" && (
                <div className="space-y-4">
                  <h2 className="font-medium">Payment Method</h2>
                  <div className="space-y-3">
                    {[
                      { value: "cod", label: "Cash on Delivery" },
                      { value: "upi", label: "UPI" },
                      { value: "card", label: "Credit / Debit Card" },
                    ].map((method) => (
                      <label
                        key={method.value}
                        className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                          paymentMethod === method.value ? "border-foreground" : "border-border hover:border-foreground/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={method.value}
                          checked={paymentMethod === method.value}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="accent-foreground"
                        />
                        <span className="text-sm">{method.label}</span>
                      </label>
                    ))}
                  </div>

                  <button
                    onClick={handlePlaceOrder}
                    disabled={placing}
                    className="w-full py-3.5 bg-foreground text-background text-sm tracking-wide rounded-full hover:opacity-90 transition-opacity disabled:opacity-60"
                  >
                    {placing ? "Placing Order..." : `Place Order — ${formatPrice(total)}`}
                  </button>
                </div>
              )}
            </div>

            {/* Right: Order Summary */}
            <div className="lg:col-span-2">
              <div className="sticky top-28 border border-border rounded-lg p-6 space-y-4">
                <h2 className="font-medium">Order Summary</h2>
                <div className="space-y-4 divide-y divide-border">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex gap-3 pt-4 first:pt-0">
                      <div className="relative w-14 h-14 bg-muted rounded overflow-hidden shrink-0">
                        {item.product?.images?.[0] ? (
                          <Image
                            src={item.product.images[0]}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <ShoppingBag className="w-5 h-5 text-muted-foreground/30" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm line-clamp-1">{item.product?.name}</p>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm shrink-0">
                        {formatPrice((item.product?.price || 0) * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t border-border space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>{shippingCost === 0 ? "Free" : formatPrice(shippingCost)}</span>
                  </div>
                  <div className="flex justify-between font-medium text-base pt-2">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
