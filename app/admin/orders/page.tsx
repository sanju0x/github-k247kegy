import { createClient } from "@/lib/supabase/server";
import { formatPrice, formatDateTime, getStatusColor } from "@/lib/utils";
import Link from "next/link";
import { Search, Filter, ShoppingCart, Eye, ChevronRight } from "lucide-react";
import OrderStatusUpdate from "@/components/admin/OrderStatusUpdate";

export default async function OrdersPage() {
  const supabase = await createClient();
  
  const { data: orders } = await supabase
    .from("orders")
    .select(`
      *,
      profiles(full_name, email),
      order_items(count)
    `)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
        <p className="text-muted-foreground mt-1">
          Manage and track customer orders
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by order number or customer..."
            className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
        </div>
        <select className="px-4 py-2 bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left p-4 font-medium text-muted-foreground">Order</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Customer</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Items</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Total</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Payment</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders && orders.length > 0 ? (
                orders.map((order) => (
                  <tr key={order.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="p-4">
                      <p className="font-mono font-medium">{order.order_number}</p>
                    </td>
                    <td className="p-4">
                      <div>
                        <p className="font-medium">{order.profiles?.full_name || "Guest"}</p>
                        <p className="text-sm text-muted-foreground">{order.profiles?.email}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-muted-foreground">
                        {order.order_items?.[0]?.count || 0} items
                      </span>
                    </td>
                    <td className="p-4">
                      <p className="font-medium">{formatPrice(order.total)}</p>
                    </td>
                    <td className="p-4">
                      <OrderStatusUpdate orderId={order.id} currentStatus={order.status} />
                    </td>
                    <td className="p-4">
                      <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.payment_status)}`}>
                        {order.payment_status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      {formatDateTime(order.created_at)}
                    </td>
                    <td className="p-4">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-sm bg-secondary hover:bg-secondary/80 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="p-12 text-center">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="font-medium">No orders yet</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Orders will appear here when customers make purchases
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
