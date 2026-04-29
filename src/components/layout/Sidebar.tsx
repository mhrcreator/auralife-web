'use client';

import { useUIStore } from '@/store/useUIStore';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Award, Users, MapPin, BarChart2 } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'HOME', href: '/', icon: 'home' },
  { label: 'SKILLS', href: '/skills', icon: 'skills' },
  { label: 'ROLES', href: '/roles', icon: 'roles' },
  { label: 'ROADMAP', href: '/roadmap', icon: 'roadmap' },
  { label: 'REPORTS', href: '/reports', icon: 'reports' },
];

const ICON_MAP: Record<string, any> = {
  home: Home,
  skills: Award,
  roles: Users,
  roadmap: MapPin,
  reports: BarChart2,
};

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, mobileSidebarOpen, toggleMobileSidebar } = useUIStore();
  const pathname = usePathname();

  const renderNav = (isMobile = false) => (
    <div className="p-4 space-y-6">
      {!sidebarCollapsed && !isMobile && (
        <div className="text-xs font-mono text-[#52525B] uppercase tracking-widest">NAVIGATION</div>
      )}

      <nav className="space-y-3">
        {NAV_ITEMS.map((item, idx) => {
          const isActive = pathname === item.href;
          const colors = ['#7C3AED', '#06D6A0', '#FFD166', '#FF6B6B', '#00B4D8'];
          const bg = colors[idx % colors.length];
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => isMobile && toggleMobileSidebar && toggleMobileSidebar()}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                isActive ? 'bg-white/6 text-white border-l-2 border-white/10' : 'text-[#A1A1AA] hover:bg-white/3'
              }`}
            >
              <div style={{ background: `linear-gradient(135deg, ${bg}, ${bg}88)` }} className="w-9 h-9 rounded-full flex items-center justify-center shadow-md ring-1 ring-black/20">
                {(() => {
                  const Icon = ICON_MAP[item.icon];
                  return Icon ? <Icon size={16} strokeWidth={1.6} className="text-white" /> : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect width="24" height="24" rx="4" fill="white" fillOpacity="0.06" />
                    </svg>
                  );
                })()}
              </div>
              {!sidebarCollapsed && (
                <span className="text-sm font-semibold tracking-wider">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#2A2A30] pt-4">
        {!sidebarCollapsed && <div className="text-xs font-mono text-[#52525B]">v2.0.0</div>}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden" aria-hidden={!mobileSidebarOpen}>
          <div className="fixed inset-0 bg-black/40" onClick={() => toggleMobileSidebar && toggleMobileSidebar()} />
          <aside className="fixed left-0 top-12 bottom-0 w-72 bg-[#0D0D0F] border-r border-[#2A2A30] z-50 overflow-y-auto">
            {renderNav(true)}
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className={`hidden md:block fixed left-0 top-12 bottom-0 bg-[#0D0D0F] border-r border-[#2A2A30] transition-all ${
        sidebarCollapsed ? 'w-16' : 'w-60'
      } z-10 overflow-y-auto`}>
        {renderNav(false)}
      </div>
    </>
  );
}
