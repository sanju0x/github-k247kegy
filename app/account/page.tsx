"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Package, MapPin, LogOut, Save, CreditCard as Edit2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AccountPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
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
    async function fetchProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth/login?redirect=/account");
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (data) {
        setProfile(data);
        setForm({
          full_name: data.full_name || "",
          phone: data.phone || "",
          address: data.address || "",
          city: data.city || "",
          state: data.state || "",
          postal_code: data.postal_code || "",
          country: data.country || "India",
        });
      }
      setLoading(false);
    }

    fetchProfile();
  }, []);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);

    const { error } = await supabase
      .from("profiles")
      .update(form)
      .eq("id", profile.id);

    if (!error) {
      setProfile((prev) => prev ? { ...prev, ...form } : prev);
      setEditing(false);
    }
    setSaving(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-24">
          <div className="max-w-2xl mx-auto px-6 animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-48 mb-12" />
            <div className="h-48 bg-muted rounded-lg" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-28 pb-24">
        <div className="max-w-2xl mx-auto px-6">
          {/* Header */}
          <div className="mb-12">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Account</p>
            <h1 className="text-3xl lg:text-4xl font-normal tracking-tight">My Account</h1>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-2 gap-4 mb-12">
            <Link
              href="/orders"
              className="flex items-center gap-3 p-5 border border-border rounded-lg hover:border-foreground transition-colors group"
            >
              <Package className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
              <div>
                <p className="text-sm font-medium">My Orders</p>
                <p className="text-xs text-muted-foreground">Track & manage</p>
              </div>
            </Link>
            <Link
              href="/wishlist"
              className="flex items-center gap-3 p-5 border border-border rounded-lg hover:border-foreground transition-colors group"
            >
              <MapPin className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
              <div>
                <p className="text-sm font-medium">Wishlist</p>
                <p className="text-xs text-muted-foreground">Saved items</p>
              </div>
            </Link>
          </div>

          {/* Profile */}
          <div className="border border-border rounded-lg overflow-hidden mb-6">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-muted-foreground" />
                <h2 className="font-medium">Profile Information</h2>
              </div>
              <button
                onClick={() => setEditing(!editing)}
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
                {editing ? "Cancel" : "Edit"}
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Email (read only) */}
              <div>
                <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider">Email</label>
                <p className="text-sm">{profile?.email}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider">Full Name</label>
                  {editing ? (
                    <input
                      type="text"
                      value={form.full_name}
                      onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-transparent border border-border rounded-lg text-sm focus:outline-none focus:border-foreground transition-colors"
                    />
                  ) : (
                    <p className="text-sm">{profile?.full_name || "—"}</p>
                  )}
                </div>

                <div className="col-span-2">
                  <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider">Phone</label>
                  {editing ? (
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-transparent border border-border rounded-lg text-sm focus:outline-none focus:border-foreground transition-colors"
                    />
                  ) : (
                    <p className="text-sm">{profile?.phone || "—"}</p>
                  )}
                </div>

                <div className="col-span-2">
                  <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider">Address</label>
                  {editing ? (
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-transparent border border-border rounded-lg text-sm focus:outline-none focus:border-foreground transition-colors"
                    />
                  ) : (
                    <p className="text-sm">{profile?.address || "—"}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider">City</label>
                  {editing ? (
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-transparent border border-border rounded-lg text-sm focus:outline-none focus:border-foreground transition-colors"
                    />
                  ) : (
                    <p className="text-sm">{profile?.city || "—"}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider">State</label>
                  {editing ? (
                    <input
                      type="text"
                      value={form.state}
                      onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-transparent border border-border rounded-lg text-sm focus:outline-none focus:border-foreground transition-colors"
                    />
                  ) : (
                    <p className="text-sm">{profile?.state || "—"}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider">PIN Code</label>
                  {editing ? (
                    <input
                      type="text"
                      value={form.postal_code}
                      onChange={(e) => setForm((p) => ({ ...p, postal_code: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-transparent border border-border rounded-lg text-sm focus:outline-none focus:border-foreground transition-colors"
                    />
                  ) : (
                    <p className="text-sm">{profile?.postal_code || "—"}</p>
                  )}
                </div>
              </div>

              {editing && (
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 bg-foreground text-background text-sm rounded-full hover:opacity-90 transition-opacity disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              )}
            </div>
          </div>

          {/* Sign Out */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
