'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, FolderKanban, Settings, Link2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Leads', href: '/leads', icon: Users },
  { name: 'Campaigns', href: '/campaigns', icon: FolderKanban },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-20 bg-white/80 backdrop-blur-sm border-r border-gray-200/50 flex flex-col items-center py-6">
      {/* Logo */}
      <div className="mb-8">
        <div className="w-10 h-10 rounded-lg bg-gray-900 flex items-center justify-center">
          <span className="text-white font-bold text-lg">L</span>
        </div>
      </div>
      
      {/* Navigation Icons */}
      <nav className="flex-1 flex flex-col gap-4 w-full px-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center justify-center w-12 h-12 rounded-xl transition-all relative group',
                isActive
                  ? 'bg-gray-900 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              )}
              title={item.name}
            >
              <item.icon className="h-5 w-5" />
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gray-900 rounded-r-full"></div>
              )}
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
              ? 'bg-gray-900 text-white shadow-md'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          )}
          title="Settings"
        >
          <Settings className="h-5 w-5" />
        </Link>
      </div>
    </div>
  );
}

