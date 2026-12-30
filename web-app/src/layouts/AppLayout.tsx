import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Camera,
  Crown,
  History,
  Home,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/scan', label: 'Scan & Analyze', icon: Camera },
  { to: '/hidden-ingredients', label: 'Hidden Names', icon: Search },
  { to: '/history', label: 'History', icon: History },
  { to: '/reports', label: 'Monthly Report', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const AppLayout: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const initials = (user?.full_name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#FFFDF7] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-amber-100/80 px-4 py-6">
        <div
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2.5 px-3 mb-8 cursor-pointer"
        >
          <div className="h-10 w-10 rounded-xl bg-[#FFF8E1] border border-amber-200 flex items-center justify-center text-[#EC407A]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">IngreSafe</span>
            <p className="text-[11px] font-medium text-slate-500 -mt-0.5">Pregnancy Safety</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#FFF8E1] text-[#D81B60] font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4.5 w-4.5" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-6 pt-4 border-t border-slate-100 space-y-3">
          <button
            type="button"
            onClick={() => navigate('/premium')}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F48FB1] to-[#EC407A] px-3.5 py-2.5 text-xs font-semibold text-white shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Crown className="h-4 w-4" />
            IngreSafe Premium
          </button>

          <div
            onClick={() => navigate('/profile')}
            className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors"
          >
            {user?.profile_pic ? (
              <img
                src={user.profile_pic}
                alt={user.full_name}
                className="h-9 w-9 rounded-full object-cover border border-cyan-200 bg-[#B2EBF2]"
              />
            ) : (
              <div className="h-9 w-9 rounded-full bg-[#B2EBF2] text-teal-900 font-bold text-xs flex items-center justify-center">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {user?.full_name || 'User'}
              </p>
              <p className="text-xs text-slate-500">
                {user?.pregnancy_week ? `Week ${user.pregnancy_week}` : 'Pregnancy profile'}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-amber-100 px-4 py-3 flex items-center justify-between">
        <div
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 cursor-pointer"
        >
          <div className="h-8 w-8 rounded-lg bg-[#FFF8E1] border border-amber-200 flex items-center justify-center text-[#EC407A]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <span className="text-lg font-extrabold text-slate-900">IngreSafe</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/premium')}
            className="rounded-full bg-[#F48FB1] px-3 py-1.5 text-xs font-semibold text-white"
          >
            Subscribe
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="w-64 h-full bg-white p-4 space-y-1 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100">
              <span className="font-bold text-slate-900">Menu</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                      isActive
                        ? 'bg-[#FFF8E1] text-[#D81B60] font-semibold'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`
                  }
                >
                  <Icon className="h-4.5 w-4.5" />
                  {item.label}
                </NavLink>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pb-20 lg:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation (mirrors Android BottomNavigationView) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-amber-100 flex items-center justify-around py-2 px-1">
        {[
          { to: '/dashboard', label: 'Home', icon: Home },
          { to: '/history', label: 'History', icon: History },
          { to: '/reports', label: 'Report', icon: BarChart3 },
          { to: '/settings', label: 'Settings', icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[11px] font-medium ${
                  isActive ? 'text-[#EC407A]' : 'text-slate-500'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};
