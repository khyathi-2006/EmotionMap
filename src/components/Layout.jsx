import { Outlet, Link, useLocation } from 'react-router-dom';
import { Map, BarChart3, MapPin, Home, LogOut, Star } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useState } from 'react';

const navItems = [
  { path: '/Landing', icon: Home, label: 'Home' },
  { path: '/EmotionMap', icon: Map, label: 'Map' },
  { path: '/CheckIn', icon: MapPin, label: 'Check In' },
  { path: '/Recommendations', icon: Star, label: 'Recommendations' },
  { path: '/Dashboard', icon: BarChart3, label: 'Dashboard' },
];

export default function Layout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white">
        <div className="p-6 border-b border-slate-700/50">
          <Link to="/Landing" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-slate-900" />
            </div>
            <span className="text-lg font-semibold tracking-tight">EmotionMap</span>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ path, icon: Icon, label }) => {
            const active = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-5 h-5" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-700/50">
          <button
            onClick={() => base44.auth.logout()}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all duration-200 w-full"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="flex flex-col flex-1 min-w-0">
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200">
          <Link to="/Landing" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-slate-900" />
            </div>
            <span className="font-semibold text-slate-900">EmotionMap</span>
          </Link>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg hover:bg-slate-100">
            <div className="space-y-1.5">
              <div className="w-5 h-0.5 bg-slate-600" />
              <div className="w-5 h-0.5 bg-slate-600" />
              <div className="w-5 h-0.5 bg-slate-600" />
            </div>
          </button>
        </header>

        {/* Mobile Nav Dropdown */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 space-y-1">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link
                key={path}
                to={path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === path ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}