// src/components/AppShell.jsx
'use client';

import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';

export default function AppShell({ children }) {
  const pathname = usePathname();
  const isFullBleed = pathname === '/vezbaonica';

  return (
    <div className="flex flex-col md:flex-row min-h-screen w-full">
      <Sidebar />

      <div className="flex-1 flex flex-col w-full min-w-0">
        <Navbar />

        {isFullBleed ? (
          <main className="flex-1 w-full min-w-0 overflow-hidden">
            {children}
          </main>
        ) : (
          <main className="flex-1 w-full px-4 py-6 sm:px-6 md:px-10 lg:px-12 overflow-x-hidden">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
