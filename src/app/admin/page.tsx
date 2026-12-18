import React, { Suspense } from "react";
import { getAdminSession, isAdminAuthConfigured } from "@/lib/admin-auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

async function AdminGateContent() {
  const session = await getAdminSession();
  const authConfigured = isAdminAuthConfigured();

  return (
    <AdminDashboardClient
      initialEmail={session?.email ?? null}
      authConfigured={authConfigured}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto px-4 py-20 text-center text-sm text-slate-500">
          Loading admin workspace...
        </div>
      }
    >
      <AdminGateContent />
    </Suspense>
  );
}
