import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/utils";
import {
  Package,
  Users,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import Link from "next/link";

async function getDashboardStats() {
  const supabase = await createClient();

  const [
    { count: totalProducts },
    { count: totalCustomers },
    { count: totalOrders },
    { count: pendingOrders },
    { data: recentOrders },
    { data: lowStockProducts },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "customer"),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("orders").select("*, profiles(full_name, email)").order("created_at", { ascending: false }).limit(5),
    supabase.from("products").select("*").lt("quantity", 10).eq("is_active", true).limit(5),
  ]);

  // Calculate total revenue
  const { data: ordersData } = await supabase
    .from("orders")
    .select("total")
    .eq("payment_status", "paid");
  
  const totalRevenue = ordersData?.reduce((sum, order) => sum + Number(order.total), 0) || 0;

  return {
    totalProducts: totalProducts || 0,
    totalCustomers: totalCustomers || 0,
    totalOrders: totalOrders || 0,
    pendingOrders: pendingOrders || 0,
    totalRevenue,
    recentOrders: recentOrders || [],
    lowStockProducts: lowStockProducts || [],
  };
}

export default async function AdminDashboard() {
  const stats = await getDashboardStats();

  const statCards = [
    {
      title: "Total Revenue",
      value: formatPrice(stats.totalRevenue),
      icon: DollarSign,
      change: "+12.5%",
      changeType: "positive",
      href: "/admin/orders",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders.toString(),
      icon: ShoppingCart,
      change: "+8.2%",
      changeType: "positive",
      href: "/admin/orders",
    },
    {
      title: "Total Customers",
      value: stats.totalCustomers.toString(),
      icon: Users,
      change: "+15.3%",
      changeType: "positive",
      href: "/admin/customers",
    },
    {
      title: "Total Products",
      value: stats.totalProducts.toString(),
      icon: Package,
      change: "+3",
      changeType: "neutral",
      href: "/admin/products",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back! Here&apos;s an overview of your store.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.title}
              href={stat.href}
              className="bg-card border border-border rounded-2xl p-6 hover:shadow-lg hover:border-transparent transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div className={`flex items-center gap-1 text-sm font-medium ${
                  stat.changeType === "positive" ? "text-success" : 
                  stat.changeType === "negative" ? "text-destructive" : "text-muted-foreground"
                }`}>
                  {stat.change}
                  {stat.changeType === "positive" && <ArrowUpRight className="w-4 h-4" />}
                  {stat.changeType === "negative" && <ArrowDownRight className="w-4 h-4" />}
                </div>
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{stat.title}</p>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions & Alerts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pending Orders Alert */}
        {stats.pendingOrders > 0 && (
          <div className="bg-warning/10 border border-warning/20 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle className="w-5 h-5 text-warning" />
              <h3 className="font-semibold">Pending Orders</h3>
            </div>
            <p className="text-muted-foreground mb-4">
              You have {stats.pendingOrders} order(s) waiting to be processed.
            </p>
            <Link
              href="/admin/orders?status=pending"
              className="inline-flex items-center gap-2 px-4 py-2 bg-warning text-warning-foreground rounded-lg text-sm font-medium hover:bg-warning/90 transition-colors"
            >
              View Pending Orders
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Low Stock Alert */}
        {stats.lowStockProducts.length > 0 && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              <h3 className="font-semibold">Low Stock Alert</h3>
            </div>
            <p className="text-muted-foreground mb-4">
              {stats.lowStockProducts.length} product(s) are running low on stock.
            </p>
            <Link
              href="/admin/products?filter=low-stock"
              className="inline-flex items-center gap-2 px-4 py-2 bg-destructive text-destructive-foreground rounded-lg text-sm font-medium hover:bg-destructive/90 transition-colors"
            >
              View Low Stock
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Recent Orders & Quick Stats */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg">Recent Orders</h3>
            <Link
              href="/admin/orders"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              View All
            </Link>
          </div>

          {stats.recentOrders.length > 0 ? (
            <div className="space-y-4">
              {stats.recentOrders.map((order: { id: string; order_number: string; total: number; status: string; created_at: string; profiles: { full_name: string | null; email: string } | null }) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-4 bg-secondary/50 rounded-xl"
                >
                  <div>
                    <p className="font-medium">{order.order_number}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.profiles?.full_name || order.profiles?.email || "Guest"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatPrice(order.total)}</p>
                    <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${
                      order.status === "delivered" ? "bg-success/10 text-success" :
                      order.status === "pending" ? "bg-warning/10 text-warning" :
                      order.status === "cancelled" ? "bg-destructive/10 text-destructive" :
                      "bg-primary/10 text-primary"
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No orders yet</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h3 className="font-semibold text-lg mb-6">Quick Actions</h3>
          <div className="space-y-3">
            <Link
              href="/admin/products/new"
              className="flex items-center gap-3 p-4 bg-secondary/50 rounded-xl hover:bg-secondary transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Package className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Add Product</p>
                <p className="text-sm text-muted-foreground">Create new product</p>
              </div>
            </Link>
            <Link
              href="/admin/categories/new"
              className="flex items-center gap-3 p-4 bg-secondary/50 rounded-xl hover:bg-secondary transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Add Category</p>
                <p className="text-sm text-muted-foreground">Create new category</p>
              </div>
            </Link>
            <Link
              href="/admin/orders"
              className="flex items-center gap-3 p-4 bg-secondary/50 rounded-xl hover:bg-secondary transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">View Orders</p>
                <p className="text-sm text-muted-foreground">Manage orders</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
