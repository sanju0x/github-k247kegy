import { createClient } from "@/lib/supabase/server";
import { formatDate, getInitials } from "@/lib/utils";
import { Shield, UserPlus, MoreHorizontal, Mail } from "lucide-react";
import AdminRoleUpdate from "@/components/admin/AdminRoleUpdate";

export default async function AdminsPage() {
  const supabase = await createClient();
  
  // Get current user to check if super_admin
  const { data: { user } } = await supabase.auth.getUser();
  const { data: currentProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user?.id)
    .single();
  
  const isSuperAdmin = currentProfile?.role === "super_admin";

  const { data: admins } = await supabase
    .from("profiles")
    .select("*")
    .in("role", ["admin", "super_admin"])
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Users</h1>
          <p className="text-muted-foreground mt-1">
            Manage administrator access
          </p>
        </div>
        {isSuperAdmin && (
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors">
            <UserPlus className="w-4 h-4" />
            Invite Admin
          </button>
        )}
      </div>

      {/* Info Banner */}
      <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-primary mt-0.5" />
          <div>
            <p className="font-medium">Admin Roles</p>
            <p className="text-sm text-muted-foreground mt-1">
              <strong>Super Admin:</strong> Full access including managing other admins.
              <br />
              <strong>Admin:</strong> Can manage products, orders, and customers.
            </p>
          </div>
        </div>
      </div>

      {/* Admins Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left p-4 font-medium text-muted-foreground">Admin</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Email</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Role</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Joined</th>
                <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins && admins.length > 0 ? (
                admins.map((admin) => (
                  <tr key={admin.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-medium text-sm">
                          {getInitials(admin.full_name)}
                        </div>
                        <div>
                          <p className="font-medium">{admin.full_name || "No name"}</p>
                          {admin.id === user?.id && (
                            <span className="text-xs text-primary">(You)</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-muted-foreground">{admin.email}</td>
                    <td className="p-4">
                      {isSuperAdmin && admin.id !== user?.id ? (
                        <AdminRoleUpdate adminId={admin.id} currentRole={admin.role} />
                      ) : (
                        <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                          admin.role === "super_admin"
                            ? "bg-primary/10 text-primary"
                            : "bg-secondary text-secondary-foreground"
                        }`}>
                          {admin.role === "super_admin" ? "Super Admin" : "Admin"}
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      {formatDate(admin.created_at)}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <a
                          href={`mailto:${admin.email}`}
                          className="p-2 rounded-lg hover:bg-secondary transition-colors"
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-12 text-center">
                    <Shield className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="font-medium">No admins found</p>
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
