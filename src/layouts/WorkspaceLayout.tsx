import type { ReactNode } from 'react';
import { Footer } from '../components/Footer';
import { Sidebar } from '../components/Sidebar';
import { TopBar } from '../components/TopBar';
import type { AppRoute } from '../types/order';

interface WorkspaceLayoutProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  children: ReactNode;
}

export function WorkspaceLayout({
  currentRoute,
  onNavigate,
  children,
}: WorkspaceLayoutProps) {
  return (
    <div className="min-h-screen bg-[#08090C] text-[#F4E8D0] flex flex-col lg:flex-row">
      <Sidebar currentRoute={currentRoute} onNavigate={onNavigate} />

      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        <TopBar currentRoute={currentRoute} onNavigate={onNavigate} />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
        <Footer tone="dark" />
      </div>
    </div>
  );
}
