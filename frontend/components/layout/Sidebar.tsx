'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, FolderKanban, Settings, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Leads', href: '/leads', icon: Users },
  { name: 'Campaigns', href: '/campaigns', icon: FolderKanban },
  { name: 'Twilio SMS', href: '/dashboard/twilio', icon: MessageSquare },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-20 bg-nav-bg border-r border-gray-200/30 flex flex-col items-center py-6">
      {/* Logo */}
      <div className="mb-8">
        <div className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center shadow-sm">
          <span className="text-white font-bold text-lg">L</span>
        </div>
      </div>
      
      {/* Navigation Icons */}
      <nav className="flex-1 flex flex-col gap-3 w-full px-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center justify-center w-12 h-12 rounded-xl transition-all relative group',
                isActive
                  ? 'bg-white text-nav-icon-active shadow-sm'
                  : 'text-nav-icon hover:bg-white/50 hover:text-nav-icon-active'
              )}
              title={item.name}
            >
              <item.icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} />
            </Link>
          );
        })}
      </nav>
      
      {/* Settings at bottom */}
      <div className="mt-auto">
        <Link
          href="/settings"
          className={cn(
            'flex items-center justify-center w-12 h-12 rounded-xl transition-all',
            pathname === '/settings'
              ? 'bg-white text-nav-icon-active shadow-sm'
              : 'text-nav-icon hover:bg-white/50 hover:text-nav-icon-active'
          )}
          title="Settings"
        >
          <Settings className="h-5 w-5" strokeWidth={pathname === '/settings' ? 2.5 : 2} />
        </Link>
      </div>
    </div>
  );
}
