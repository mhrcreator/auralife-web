'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Topbar } from './Topbar';
import { Sidebar } from './Sidebar';
import { ActiveTasksIndicator } from '@/components/common/ActiveTasksIndicator';
import { useRoleStore } from '@/store/useRoleStore';
import { useUIStore } from '@/store/useUIStore';

export function AppShell({ children }: { children: React.ReactNode }) {
  const seedDefaultRoles = useRoleStore((s) => s.seedDefaultRoles);
  const pathname = usePathname();

  // Roadmap canvas pages need full-height, no padding
  const isCanvasPage = /^\/roadmap\/.+/.test(pathname);
  // Role detail pages need full-height with internal scroll
  const isRoleDetailPage = /^\/roles\/.+/.test(pathname);

  useEffect(() => {
    seedDefaultRoles();
  }, [seedDefaultRoles]);

  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);

  return (
    <>
      <Topbar />
      <Sidebar />
      {/** main content adjusts left offset responsively based on sidebar state */}
      <main className={`fixed top-12 left-0 right-0 bottom-0 bg-[#0D0D0F] transition-all ${
        isCanvasPage || isRoleDetailPage ? 'overflow-hidden' : 'overflow-y-auto pb-24 md:pb-6'
      } ${sidebarCollapsed ? 'md:left-16' : 'md:left-60'}`}>
        {isCanvasPage ? (
          <div className="w-full h-full">{children}</div>
        ) : isRoleDetailPage ? (
          <div className="w-full h-full flex flex-col overflow-hidden">{children}</div>
        ) : (
          <div className="p-3 sm:p-4 md:p-6">{children}</div>
        )}
      </main>
      <ActiveTasksIndicator />
    </>
  );
}
