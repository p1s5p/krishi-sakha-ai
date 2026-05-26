"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import AdminSidebar from '@/components/AdminSidebar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/ks-management/login';

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <AdminSidebar />
      <div className="flex-1">
        {children}
      </div>
    </div>
  );
}
