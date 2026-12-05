import {
  ClipboardList,
  History,
  LayoutDashboard,
  LogOut,
  Pencil,
  ShieldCheck,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSiteMedia } from '../context/SiteMediaContext';
import type { AppRoute } from '../types/order';
import { BrandCrest } from './BrandCrest';

interface SidebarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function Sidebar({ currentRoute, onNavigate }: SidebarProps) {
  const { isAdmin, isOwner, adminProfile, exitToGateway } = useAuth();
  const { openMediaEditor } = useSiteMedia();

  const navItems: { id: AppRoute; label: string; icon: typeof LayoutDashboard; visible: boolean }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, visible: true },
    { id: 'showcase', label: 'Hoodie Showcase', icon: Sparkles, visible: true },
    { id: 'non-zipper', label: 'Non-Zipper Orders', icon: Shirt, visible: true },
    { id: 'zipper', label: 'Zipper Orders', icon: ClipboardList, visible: true },
    { id: 'activity', label: 'Activity Log', icon: History, visible: isAdmin },
    { id: 'admins', label: 'Admin Management', icon: ShieldCheck, visible: isOwner },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[#C9A45C]/15 bg-[#0B0D12] min-h-screen sticky top-0 h-screen">
        <div className="px-5 py-6 border-b border-[#C9A45C]/15 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <BrandCrest size="md" />
            <div className="min-w-0">
              <div className="font-serif text-lg font-bold tracking-tight text-[#F4E8D0] truncate">
                UDDIPTO 27
              </div>
              <div className="text-[11px] text-[#A0A0A0] truncate">
                Rangpur Govt. College
              </div>
            </div>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => openMediaEditor('brandLogo')}
              title="Edit Top-Left Logo"
              aria-label="Edit top-left logo"
              className="shrink-0 rounded-lg border border-[#C9A45C]/30 bg-[#101D39]/70 p-1.5 text-[#C9A45C] hover:border-[#C9A45C] hover:bg-[#101D39] transition-colors cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <nav aria-label="Primary navigation" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {navItems
            .filter((item) => item.visible)
            .map((item) => {
              const Icon = item.icon;
              const active = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#101D39] text-[#C9A45C] border border-[#C9A45C]/35'
                      : 'text-[#A0A0A0] hover:text-[#F4E8D0] hover:bg-white/[0.03] border border-transparent'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
        </nav>

        <div className="p-4 border-t border-[#C9A45C]/15 space-y-3">
          <div className="text-xs">
            <div className="font-medium text-[#F4E8D0] truncate">
              {isAdmin ? adminProfile?.email : 'Guest Mode'}
            </div>
            <div className="text-[11px] text-[#A0A0A0] mt-0.5">
              {isOwner ? 'Initial Owner · Full Access' : isAdmin ? 'Authorized Admin' : 'Read-Only Access'}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void exitToGateway()}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#C9A45C]/25 bg-[#08090C] px-3.5 py-2 text-xs font-medium text-[#F4E8D0] hover:border-[#C9A45C] hover:text-[#C9A45C] transition-colors whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            {isAdmin ? 'Sign Out' : 'Exit Guest Mode'}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation (Compact < 10% height) */}
      <nav
        aria-label="Mobile navigation"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 h-14 border-t border-[#C9A45C]/20 bg-[#0B0D12]/95 backdrop-blur-md grid grid-cols-4"
      >
        {navItems
          .filter((item) => ['dashboard', 'showcase', 'non-zipper', 'zipper'].includes(item.id))
          .map((item) => {
            const Icon = item.icon;
            const active = currentRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                  active ? 'text-[#C9A45C]' : 'text-[#A0A0A0] hover:text-[#F4E8D0]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate max-w-[72px]">
                  {item.id === 'non-zipper'
                    ? 'Non-Zip'
                    : item.id === 'zipper'
                    ? 'Zipper'
                    : item.id === 'showcase'
                    ? 'Hoodies'
                    : 'Dashboard'}
                </span>
              </button>
            );
          })}
      </nav>
    </>
  );
}
