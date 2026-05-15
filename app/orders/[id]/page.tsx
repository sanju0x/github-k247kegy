"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { Package, ChevronRight, ShoppingBag, Clock, Truck, CheckCircle, XCircle, MapPin, CreditCard, ArrowLeft, Download, RefreshCw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, formatDateTime, cn, getStatusColor } from "@/lib/utils";
import type { Order, OrderItem } from "@/lib/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const statusConfig: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string }> = {
  pending: { icon: Clock, color: "text-yellow-600" },
  confirmed: { icon: CheckCircle, color: "text-blue-600" },
  processing: { icon: Package, color: "text-purple-600" },
  shipped: { icon: Truck, color: "text-indigo-600" },
  delivered: { icon: CheckCircle, color: "text-green-600" },
  cancelled: { icon: XCircle, color: "text-red-600" },
  refunded: { icon: RefreshCw, color: "text-gray-600" },
};

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<(Order & { items: OrderItem[] }) | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    async function fetchOrder() {
      setLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("orders")
        .select(`
          *,
          items:order_items(*)
        `)
        .eq("id", id)
        .eq("user_id", user.id)
        .single();

      if (data) {
        setOrder(data);
      }
      
      setLoading(false);
    }

    fetchOrder();
  }, [supabase, id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-24 pb-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="animate-pulse space-y-6">
              <div className="h-8 bg-secondary rounded w-48" />
              <div className="h-64 bg-secondary rounded-2xl" />
              <div className="h-48 bg-secondary rounded-2xl" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-24 pb-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20">
            <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
            <h1 className="text-2xl font-bold mb-2">Order Not Found</h1>
            <p className="text-muted-foreground mb-6">
              This order does not exist or you don&apos;t have permission to view it.
            </p>
            <Link
              href="/orders"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Orders
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const { icon: StatusIcon, color: statusColor } = statusConfig[order.status] || statusConfig.pending;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm mb-8">
            <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
            <Link href="/orders" className="text-muted-foreground hover:text-foreground transition-colors">
              My Orders
            </Link>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
            <span className="text-foreground font-medium">{order.order_number}</span>
          </nav>

          {/* Back Button */}
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Orders
          </Link>

          {/* Order Header */}
          <div className="bg-card border border-border rounded-2xl p-6 mb-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-bold">{order.order_number}</h1>
                  <span className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1 text-sm font-medium rounded-full",
                    getStatusColor(order.status)
                  )}>
                    <StatusIcon className="w-4 h-4" />
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </div>
                <p className="text-muted-foreground">
                  Placed on {formatDateTime(order.created_at)}
                </p>
              </div>
              <div className="flex gap-3">
                {order.tracking_number && (
                  <button className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-secondary transition-colors">
                    <Truck className="w-4 h-4" />
                    Track Package
                  </button>
                )}
                <button className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-secondary transition-colors">
                  <Download className="w-4 h-4" />
                  Invoice
                </button>
              </div>
            </div>

            {/* Order Timeline */}
            {order.status !== "cancelled" && order.status !== "refunded" && (
              <div className="mt-8">
                <OrderTimeline 
                  status={order.status} 
                  shippedAt={order.shipped_at} 
                  deliveredAt={order.delivered_at}
                  createdAt={order.created_at}
                />
              </div>
            )}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Order Items */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-border bg-secondary/30">
                  <h2 className="font-semibold">Order Items ({order.items?.length || 0})</h2>
                </div>
                <div className="divide-y divide-border">
                  {order.items?.map((item) => (
                    <div key={item.id} className="p-4 flex gap-4">
                      <div className="relative w-20 h-20 bg-secondary rounded-lg overflow-hidden shrink-0">
                        {item.product_image ? (
                          <Image
                            src={item.product_image}
                            alt={item.product_name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <ShoppingBag className="w-8 h-8 text-muted-foreground/30" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium mb-1">{item.product_name}</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Qty: {item.quantity} x {formatPrice(item.unit_price)}
                        </p>
                        <p className="font-semibold">{formatPrice(item.total_price)}</p>
                      </div>
                      {item.product_id && (
                        <Link
                          href={`/products/${item.product_id}`}
                          className="self-center px-3 py-1.5 text-sm border border-border rounded-lg hover:bg-secondary transition-colors"
                        >
                          View Product
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Summary & Details */}
            <div className="space-y-6">
              {/* Order Summary */}
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-border bg-secondary/30">
                  <h2 className="font-semibold">Order Summary</h2>
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatPrice(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>{order.shipping_cost > 0 ? formatPrice(order.shipping_cost) : "Free"}</span>
                  </div>
                  {order.tax > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax</span>
                      <span>{formatPrice(order.tax)}</span>
                    </div>
                  )}
                  {order.discount > 0 && (
                    <div className="flex justify-between text-sm text-success">
                      <span>Discount</span>
                      <span>-{formatPrice(order.discount)}</span>
                    </div>
                  )}
                  <div className="pt-3 border-t border-border flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span>{formatPrice(order.total)}</span>
                  </div>
                </div>
              </div>

              {/* Payment Info */}
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-border bg-secondary/30">
                  <h2 className="font-semibold flex items-center gap-2">
                    <CreditCard className="w-4 h-4" />
                    Payment
                  </h2>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-muted-foreground text-sm">Status</span>
                    <span className={cn(
                      "px-2 py-0.5 text-xs font-medium rounded-full",
                      getStatusColor(order.payment_status)
                    )}>
                      {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                    </span>
                  </div>
                  {order.payment_method && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground text-sm">Method</span>
                      <span className="text-sm font-medium">{order.payment_method}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Shipping Address */}
              {order.shipping_address && (
                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-border bg-secondary/30">
                    <h2 className="font-semibold flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Shipping Address
                    </h2>
                  </div>
                  <div className="p-4">
                    <p className="font-medium mb-1">{order.shipping_address.full_name}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {order.shipping_address.address}<br />
                      {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}<br />
                      {order.shipping_address.country}
                    </p>
                    {order.shipping_address.phone && (
                      <p className="text-sm text-muted-foreground mt-2">
                        Phone: {order.shipping_address.phone}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Tracking Info */}
              {order.tracking_number && (
                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-border bg-secondary/30">
                    <h2 className="font-semibold flex items-center gap-2">
                      <Truck className="w-4 h-4" />
                      Tracking
                    </h2>
                  </div>
                  <div className="p-4">
                    <p className="text-sm text-muted-foreground mb-1">Tracking Number</p>
                    <p className="font-mono font-medium">{order.tracking_number}</p>
                  </div>
                </div>
              )}

              {/* Order Notes */}
              {order.notes && (
                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-border bg-secondary/30">
                    <h2 className="font-semibold">Order Notes</h2>
                  </div>
                  <div className="p-4">
                    <p className="text-sm text-muted-foreground">{order.notes}</p>
                  </div>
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

function OrderTimeline({ 
  status, 
  shippedAt, 
  deliveredAt,
  createdAt 
}: { 
  status: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
}) {
  const steps = [
    { key: "pending", label: "Order Placed", date: createdAt },
    { key: "confirmed", label: "Confirmed", date: null },
    { key: "processing", label: "Processing", date: null },
    { key: "shipped", label: "Shipped", date: shippedAt },
    { key: "delivered", label: "Delivered", date: deliveredAt },
  ];

  const currentIndex = steps.findIndex(s => s.key === status);

  return (
    <div className="relative">
      {/* Progress Line */}
      <div className="absolute top-4 left-4 right-4 h-0.5 bg-border" />
      <div 
        className="absolute top-4 left-4 h-0.5 bg-success transition-all duration-500"
        style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
      />

      {/* Steps */}
      <div className="relative flex justify-between">
        {steps.map((step, index) => {
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;
          const StepIcon = statusConfig[step.key]?.icon || CheckCircle;

          return (
            <div key={step.key} className="flex flex-col items-center">
              <div 
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
                  isCompleted ? "bg-success text-white" : "bg-border text-muted-foreground"
                )}
              >
                <StepIcon className="w-4 h-4" />
              </div>
              <p className={cn(
                "mt-2 text-xs font-medium text-center",
                isCurrent ? "text-foreground" : "text-muted-foreground"
              )}>
                {step.label}
              </p>
              {step.date && isCompleted && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {new Date(step.date).toLocaleDateString("en-IN", { 
                    month: "short", 
                    day: "numeric" 
                  })}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
