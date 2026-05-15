"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface AdminRoleUpdateProps {
  adminId: string;
  currentRole: string;
}

export default function AdminRoleUpdate({ adminId, currentRole }: AdminRoleUpdateProps) {
  const [role, setRole] = useState(currentRole);
  const [isUpdating, setIsUpdating] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleRoleChange = async (newRole: string) => {
    if (newRole === role) return;
    
    if (!confirm(`Are you sure you want to change this user's role to ${newRole}?`)) {
      return;
    }

    setIsUpdating(true);
    const { error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", adminId);

    if (error) {
      console.error("Error updating role:", error);
      alert("Failed to update role");
    } else {
      setRole(newRole);
      router.refresh();
    }
    
    setIsUpdating(false);
  };

  return (
    <select
      value={role}
      onChange={(e) => handleRoleChange(e.target.value)}
      disabled={isUpdating}
      className={`px-2 py-1 text-xs font-medium rounded-full border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50 ${
        role === "super_admin"
          ? "bg-primary/10 text-primary"
          : "bg-secondary text-secondary-foreground"
      }`}
    >
      <option value="admin" className="bg-card text-foreground">Admin</option>
      <option value="super_admin" className="bg-card text-foreground">Super Admin</option>
    </select>
  );
}
