"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Package, ShoppingBag, ArrowRight, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, cn } from "@/lib/utils";
import type { Order, OrderItem } from "@/lib/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const statusColors: Record<string, string> = {
  pending: "text-warning",
  confirmed: "text-blue-600",
  processing: "text-blue-600",
  shipped: "text-accent",
  delivered: "text-success",
  cancelled: "text-destructive",
  refunded: "text-muted-foreground",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<(Order & { items: OrderItem[] })[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const supabase = createClient();

  useEffect(() => {
    async function fetchOrders() {
      setLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setLoading(false);
        return;
      }

      let query = supabase
        .from("orders")
        .select(`
          *,
          items:order_items(*)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (selectedStatus) {
        query = query.eq("status", selectedStatus);
      }

      if (searchQuery) {
        query = query.ilike("order_number", `%${searchQuery}%`);
      }

      const { data } = await query;
      
      if (data) {
        setOrders(data);
      }
      
      setLoading(false);
    }

    fetchOrders();
  }, [supabase, selectedStatus, searchQuery]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-28 pb-24">
        <div className="max-w-4xl mx-auto px-6">
          {/* Header */}
          <div className="mb-12">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Account</p>
            <h1 className="text-3xl lg:text-4xl font-normal tracking-tight">Your Orders</h1>
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-4 mb-12 pb-8 border-b border-border">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by order number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-transparent border border-border rounded-full text-sm focus:outline-none focus:border-foreground transition-colors"
              />
            </div>

            {/* Status Filter */}
            <select
              value={selectedStatus || ""}
              onChange={(e) => setSelectedStatus(e.target.value || null)}
              className="px-5 py-3 bg-transparent border border-border rounded-full text-sm focus:outline-none focus:border-foreground transition-colors appearance-none cursor-pointer"
            >
              <option value="">All Orders</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Orders List */}
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="p-6 border border-border rounded-lg animate-pulse">
                  <div className="flex justify-between mb-4">
                    <div className="h-4 bg-muted rounded w-32" />
                    <div className="h-4 bg-muted rounded w-20" />
                  </div>
                  <div className="h-3 bg-muted rounded w-48 mb-4" />
                  <div className="h-5 bg-muted rounded w-24" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20">
              <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
              <h3 className="text-lg mb-2">No orders found</h3>
              <p className="text-sm text-muted-foreground mb-8">
                {searchQuery || selectedStatus
                  ? "Try adjusting your search or filters"
                  : "You haven't placed any orders yet"}
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 border border-foreground rounded-full text-sm hover:bg-foreground hover:text-background transition-all duration-300"
              >
                Start Shopping
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="group block p-6 border border-border rounded-lg hover:border-foreground transition-colors duration-300"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
                    <div>
                      <p className="font-mono text-sm mb-1">
                        {order.order_number || `#${order.id.slice(0, 8)}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(order.created_at)}
                      </p>
                    </div>
                    <span className={cn(
                      "text-xs uppercase tracking-wider",
                      statusColors[order.status] || "text-muted-foreground"
                    )}>
                      {order.status}
                    </span>
                  </div>

                  {/* Items Preview */}
                  <div className="flex items-center gap-3 mb-6">
                    {order.items?.slice(0, 3).map((item) => (
                      <div 
                        key={item.id}
                        className="relative w-14 h-14 bg-muted rounded overflow-hidden"
                      >
                        {item.product_image ? (
                          <Image
                            src={item.product_image}
                            alt={item.product_name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <ShoppingBag className="w-5 h-5 text-muted-foreground/30" />
                          </div>
                        )}
                      </div>
                    ))}
                    {order.items && order.items.length > 3 && (
                      <div className="w-14 h-14 bg-muted rounded flex items-center justify-center">
                        <span className="text-xs text-muted-foreground">
                          +{order.items.length - 3}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <div>
                      <span className="text-lg font-medium">{formatPrice(order.total)}</span>
                      <span className="text-sm text-muted-foreground ml-2">
                        · {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors flex items-center gap-1">
                      View Details
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
