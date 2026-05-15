import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { formatPrice, formatDateTime, getStatusColor } from "@/lib/utils";
import { ArrowLeft, MapPin, CreditCard, Package, Truck } from "lucide-react";
import OrderStatusUpdate from "@/components/admin/OrderStatusUpdate";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select(`
      *,
      profile:profiles(full_name, email, phone),
      items:order_items(*)
    `)
    .eq("id", id)
    .single();

  if (!order) notFound();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link
          href="/admin/orders"
          className="mt-1 p-2 rounded-lg hover:bg-secondary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-bold tracking-tight">{order.order_number}</h1>
            <span className={`inline-block px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
              {order.status}
            </span>
          </div>
          <p className="text-muted-foreground mt-1">{formatDateTime(order.created_at)}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-secondary/30">
              <h2 className="font-semibold">Order Items ({order.items?.length || 0})</h2>
            </div>
            <div className="divide-y divide-border">
              {order.items?.map((item: {
                id: string;
                product_image: string | null;
                product_name: string;
                quantity: number;
                unit_price: number;
                total_price: number;
              }) => (
                <div key={item.id} className="p-4 flex items-center gap-4">
                  <div className="w-14 h-14 bg-secondary rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                    {item.product_image ? (
                      <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                    ) : (
                      <Package className="w-6 h-6 text-muted-foreground/40" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{item.product_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.quantity} × {formatPrice(item.unit_price)}
                    </p>
                  </div>
                  <p className="font-medium shrink-0">{formatPrice(item.total_price)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
          {order.shipping_address && (
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-border bg-secondary/30 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <h2 className="font-semibold">Shipping Address</h2>
              </div>
              <div className="p-6">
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
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Status Management */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-secondary/30">
              <h2 className="font-semibold">Order Status</h2>
            </div>
            <div className="p-6 space-y-3">
              <div>
                <label className="block text-sm text-muted-foreground mb-2">Update Status</label>
                <OrderStatusUpdate orderId={order.id} currentStatus={order.status} />
              </div>
              {order.tracking_number && (
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Tracking Number</label>
                  <p className="font-mono text-sm">{order.tracking_number}</p>
                </div>
              )}
            </div>
          </div>

          {/* Customer */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-secondary/30">
              <h2 className="font-semibold">Customer</h2>
            </div>
            <div className="p-6">
              <p className="font-medium">{order.profile?.full_name || "Guest"}</p>
              <p className="text-sm text-muted-foreground mt-1">{order.profile?.email}</p>
              {order.profile?.phone && (
                <p className="text-sm text-muted-foreground">{order.profile.phone}</p>
              )}
            </div>
          </div>

          {/* Payment */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-secondary/30 flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              <h2 className="font-semibold">Payment</h2>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(order.payment_status)}`}>
                  {order.payment_status}
                </span>
              </div>
              {order.payment_method && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Method</span>
                  <span className="font-medium">{order.payment_method}</span>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-secondary/30">
              <h2 className="font-semibold">Summary</h2>
            </div>
            <div className="p-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>{order.shipping_cost > 0 ? formatPrice(order.shipping_cost) : "Free"}</span>
              </div>
              {order.tax > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span>{formatPrice(order.tax)}</span>
                </div>
              )}
              {order.discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="pt-3 border-t border-border flex justify-between font-semibold text-base">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
