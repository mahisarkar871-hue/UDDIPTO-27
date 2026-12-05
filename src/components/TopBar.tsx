import { LogOut, Menu, Pencil, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSiteMedia } from '../context/SiteMediaContext';
import type { AppRoute } from '../types/order';
import { BrandCrest } from './BrandCrest';

interface TopBarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const ROUTE_TITLES: Record<AppRoute, string> = {
  dashboard: 'Order Dashboard',
  showcase: 'UDDIPTO 27 Showcase',
  'non-zipper': 'Non-Zipper Orders (৳670)',
  zipper: 'Zipper Orders (৳720)',
  activity: 'Admin Activity Log',
  admins: 'Admin Management',
};

export function TopBar({ currentRoute, onNavigate }: TopBarProps) {
  const { isAdmin, isOwner, exitToGateway } = useAuth();
  const { openMediaEditor } = useSiteMedia();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#C9A45C]/15 bg-[#08090C]/90 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16">
        {/* Zone 1: Context / Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="lg:hidden flex items-center gap-1.5">
            <BrandCrest size="sm" />
            {isAdmin && (
              <button
                type="button"
                onClick={() => openMediaEditor('brandLogo')}
                title="Edit Logo"
                aria-label="Edit top-left logo"
                className="rounded-lg border border-[#C9A45C]/30 bg-[#101D39]/70 p-1 text-[#C9A45C] hover:border-[#C9A45C]"
              >
                <Pencil className="h-3 w-3" />
              </button>
            )}
          </div>
          <span className="font-serif text-base sm:text-lg font-semibold text-[#F4E8D0] whitespace-nowrap truncate">
            {ROUTE_TITLES[currentRoute]}
          </span>
        </div>

        {/* Zone 2: Clean text mode label on desktop */}
        <div className="hidden md:flex items-center gap-3 text-xs text-[#A0A0A0] whitespace-nowrap">
          <span>HSC 2027</span>
          <span aria-hidden="true">·</span>
          <span className={isAdmin ? 'text-[#C9A45C] font-medium' : 'text-[#F4E8D0]/80'}>
            {isOwner ? 'Owner Session' : isAdmin ? 'Admin Session' : 'Guest Read-Only'}
          </span>
        </div>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-lg border border-[#C9A45C]/25 text-[#F4E8D0]"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => void exitToGateway()}
            className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-[#C9A45C]/30 bg-[#0D111A] px-3.5 py-2 text-xs font-medium text-[#F4E8D0] hover:border-[#C9A45C] hover:text-[#C9A45C] transition-colors whitespace-nowrap shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            {isAdmin ? 'Logout' : 'Exit'}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible Drawer for Extra Admin Routes & Exit */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#C9A45C]/15 bg-[#0B0D12] px-4 py-3 space-y-2">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'dashboard', label: 'Dashboard', show: true },
                { id: 'showcase', label: 'Showcase', show: true },
                { id: 'non-zipper', label: 'Non-Zipper', show: true },
                { id: 'zipper', label: 'Zipper', show: true },
                { id: 'activity', label: 'Activity Log', show: isAdmin },
                { id: 'admins', label: 'Admin Management', show: isOwner },
              ] as const
            )
              .filter((r) => r.show)
              .map((route) => (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => {
                    onNavigate(route.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                    currentRoute === route.id
                      ? 'bg-[#101D39] text-[#C9A45C] border border-[#C9A45C]/40'
                      : 'text-[#A0A0A0] bg-[#08090C] border border-[#C9A45C]/15'
                  }`}
                >
                  {route.label}
                </button>
              ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              void exitToGateway();
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#C9A45C]/30 bg-[#08090C] py-2 text-xs font-medium text-[#F4E8D0]"
          >
            <LogOut className="h-3.5 w-3.5" />
            {isAdmin ? 'Sign Out to Entry Screen' : 'Exit Guest Mode'}
          </button>
        </div>
      )}
    </header>
  );
}
