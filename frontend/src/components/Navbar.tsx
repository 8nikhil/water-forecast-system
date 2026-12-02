import React, { useState } from 'react';
import {
  Droplets,
  LayoutDashboard,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  Users,
  FileSpreadsheet,
  ShieldAlert,
  Play,
  Gauge,
  User,
  LogOut,
  Menu,
  X,
  Compass,
  CloudSun,
  Sun,
  Moon,
  Cpu,
  ShieldCheck,
  ArrowRight,
  LogIn,
  UserPlus,
  Shield
} from 'lucide-react';
import { User as UserType } from '../types';

interface Props {
  currentView: string;
  onSelectView: (view: string) => void;
  currentUser: UserType | null;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onOpenAuth: (mode?: 'login' | 'register', role?: 'resident' | 'utility_admin') => void;
  onOpenManualReading: () => void;
  onOpenSimulator: () => void;
  onLogout: () => void;
  onQuickSwitchRole: (role: 'resident' | 'utility_admin') => void;
  activeAlertsCount: number;
}

export const Navbar: React.FC<Props> = ({
  currentView,
  onSelectView,
  currentUser,
  theme = 'light',
  onToggleTheme,
  onOpenAuth,
  onOpenManualReading,
  onOpenSimulator,
  onLogout,
  onQuickSwitchRole,
  activeAlertsCount,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = [
    { id: 'landing', label: 'Overview', icon: Compass },
    { id: 'dashboard', label: 'Live Monitor', icon: LayoutDashboard },
    { id: 'analytics', label: 'Usage Trends', icon: BarChart3 },
    { id: 'forecasting', label: 'Demand Forecasting', icon: TrendingUp },
    { id: 'conservation', label: 'Conservation Analytics', icon: ShieldCheck },
    { id: 'model-metrics', label: 'Model Diagnostics', icon: Cpu },
    { id: 'anomalies', label: 'Leak Alerts', icon: AlertTriangle, badge: activeAlertsCount > 0 ? activeAlertsCount : undefined },
    { id: 'weather', label: 'Weather Impact', icon: CloudSun },
    { id: 'recommendations', label: 'Conservation Tips', icon: Lightbulb },
    { id: 'reports', label: 'Audit Reports', icon: FileSpreadsheet },
    { id: 'community', label: 'Peer Community', icon: Users },
    { id: 'admin', label: 'Admin & Datasets', icon: ShieldAlert },
  ];

  const activeNav = navItems.find((item) => item.id === currentView);
  const ActiveIcon = activeNav?.icon || LayoutDashboard;

  const handleNavClick = (viewId: string) => {
    onSelectView(viewId);
    setDrawerOpen(false);
  };

  const handleScrollToSection = (sectionId: string) => {
    if (currentView !== 'landing') {
      onSelectView('landing');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
    setDrawerOpen(false);
  };

  const landingNavItems = [
    { id: 'solutions', label: 'Solutions' },
    { id: 'technology', label: 'Technology' },
    { id: 'impact', label: 'Impact' },
    { id: 'resources', label: 'Resources' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">

            {/* Left: 3-Line Menu Trigger + Logo + Current Section Badge */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                title="Open Navigation Sections"
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/70 text-slate-200 hover:text-cyan-400 transition shrink-0 flex items-center justify-center"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div
                className="flex items-center gap-2.5 cursor-pointer select-none min-w-0"
                onClick={() => handleNavClick('landing')}
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 via-sky-500 to-blue-400 p-0.5 flex items-center justify-center shadow-lg shadow-cyan-500/20 shrink-0">
                  <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                    <Droplets className="w-4 h-4 text-cyan-400" />
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-white text-base sm:text-lg tracking-tight">AquaPulse</span>
                    <span className="px-1.5 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 hidden xs:inline-block">
                      Migsun Vilaasa
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 hidden md:block truncate max-w-[260px]">
                    Water Consumption Monitoring &amp; Forecasting Platform
                  </p>
                </div>
              </div>

              {currentView !== 'landing' && activeNav && (
                <button
                  onClick={() => setDrawerOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 ml-2 px-3 py-1 rounded-xl text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25 transition shrink-0"
                  title="Switch section from left menu"
                >
                  <ActiveIcon className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{activeNav.label}</span>
                  {activeNav.badge !== undefined && (
                    <span className="px-1.5 py-0.2 text-[9px] font-bold rounded-full bg-rose-500 text-white">
                      {activeNav.badge}
                    </span>
                  )}
                </button>
              )}
            </div>

            {/* Center: Landing Anchor Links (when on Overview landing page) */}
            {currentView === 'landing' && (
              <nav className="hidden lg:flex items-center gap-2">
                {landingNavItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleScrollToSection(item.id)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 transition"
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            )}

            {/* Right: Action buttons & User Menu */}
            <div className="flex items-center gap-2 shrink-0">
              {currentView === 'landing' ? (
                <>
                  {/* Theme Toggle Button */}
                  {onToggleTheme && (
                    <button
                      onClick={onToggleTheme}
                      title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                      className="p-2 rounded-xl transition flex items-center justify-center bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-amber-400 hover:text-amber-300"
                      aria-label="Toggle theme"
                    >
                      {theme === 'light' ? (
                        <Sun className="w-4 h-4 fill-amber-400 text-amber-500" />
                      ) : (
                        <Moon className="w-4 h-4 fill-cyan-400/20 text-cyan-300" />
                      )}
                    </button>
                  )}

                  <button
                    onClick={() => onOpenAuth('login', 'resident')}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-200 hover:text-white transition flex items-center gap-1.5"
                  >
                    <LogIn className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="hidden sm:inline">Sign In</span>
                  </button>

                  <button
                    onClick={() => handleNavClick('dashboard')}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-600/20 transition flex items-center gap-1.5"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>Launch Platform</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <>
                  {/* Live simulator trigger */}
                  <button
                    onClick={onOpenSimulator}
                    title="Open Live Sensor & Leak Simulator"
                    className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 transition"
                  >
                    <Play className="w-3.5 h-3.5 text-amber-400" />
                    <span>Simulator</span>
                  </button>

                  {/* Manual dial reading trigger */}
                  <button
                    onClick={onOpenManualReading}
                    title="Record Homeowner Manual Meter Dial"
                    className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-purple-500/10 text-purple-300 border border-purple-500/30 hover:bg-purple-500/20 transition"
                  >
                    <Gauge className="w-3.5 h-3.5 text-purple-400" />
                    <span>Log Dial</span>
                  </button>

                  {/* Quick Demo Switcher */}
                  <div className="hidden md:flex items-center bg-slate-950 p-0.5 rounded-xl border border-slate-800 text-[11px]">
                    <button
                      onClick={() => onQuickSwitchRole('resident')}
                      className={`px-2 py-1 rounded-lg font-medium transition ${
                        currentUser?.role === 'resident'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Resident
                    </button>
                    <button
                      onClick={() => onQuickSwitchRole('utility_admin')}
                      className={`px-2 py-1 rounded-lg font-medium transition ${
                        currentUser?.role === 'utility_admin' || currentUser?.role === 'admin'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Admin
                    </button>
                  </div>

                  {/* Theme Toggle Button */}
                  {onToggleTheme && (
                    <button
                      onClick={onToggleTheme}
                      title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                      className="p-2 rounded-xl transition flex items-center justify-center bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-amber-400 hover:text-amber-300"
                      aria-label="Toggle theme"
                    >
                      {theme === 'light' ? (
                        <Sun className="w-4 h-4 fill-amber-400 text-amber-500" />
                      ) : (
                        <Moon className="w-4 h-4 fill-cyan-400/20 text-cyan-300" />
                      )}
                    </button>
                  )}

                  {/* User profile / Auth button */}
                  {currentUser ? (
                    <div className="flex items-center gap-2 pl-1 border-l border-slate-800">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAuth('login', currentUser.role === 'utility_admin' ? 'utility_admin' : 'resident')
                        }
                        title="Account Login / Register"
                        className="hidden xl:block text-right hover:opacity-80 transition"
                      >
                        <p className="text-xs font-semibold text-white leading-tight">{currentUser.full_name}</p>
                        <p className="text-[10px] text-slate-400 leading-tight">
                          {currentUser.role === 'utility_admin' ? 'Utility Director' : 'Resident Member'} · Switch
                        </p>
                      </button>
                      <button
                        onClick={() =>
                          onOpenAuth('login', currentUser.role === 'utility_admin' ? 'utility_admin' : 'resident')
                        }
                        title="Log In / Sign Up"
                        className="p-2 text-slate-400 hover:text-cyan-400 rounded-xl hover:bg-slate-800 transition"
                      >
                        <User className="w-4 h-4" />
                      </button>
                      <button
                        onClick={onLogout}
                        title="Sign Out"
                        className="p-2 text-slate-400 hover:text-rose-400 rounded-xl hover:bg-slate-800 transition"
                      >
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => onOpenAuth('login', 'resident')}
                      className="px-3.5 py-1.5 text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl shadow-md shadow-cyan-600/30 transition flex items-center gap-1.5"
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Sign In</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Left-Side Sliding Navigation Drawer */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!drawerOpen}
      >
        {/* Lightly blurred translucent overlay */}
        <div
          onClick={() => setDrawerOpen(false)}
          style={{
            backgroundColor: theme === 'dark' ? 'rgba(10, 14, 22, 0.22)' : 'rgba(15, 23, 42, 0.05)',
          }}
          className="fixed inset-0 backdrop-blur-[2px]"
        />

        {/* Floating Glass Drawer Panel */}
        <aside
          style={{
            backgroundColor:
              theme === 'light' ? 'rgba(255, 255, 255, 0.78)' : 'rgba(28, 28, 33, 0.82)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border:
              theme === 'light'
                ? '1px solid rgba(255, 255, 255, 0.85)'
                : '1px solid rgba(255, 255, 255, 0.11)',
          }}
          className={`fixed top-2.5 bottom-2.5 left-2.5 w-72 max-w-[calc(100vw-1.25rem)] rounded-2xl flex flex-col transform transition-all duration-300 ease-out overflow-hidden ${
            drawerOpen ? 'translate-x-0 opacity-100' : '-translate-x-[110%] opacity-0'
          } ${
            theme === 'light'
              ? 'text-slate-900 shadow-[0_16px_44px_rgba(15,23,42,0.12)]'
              : 'text-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
          }`}
        >
          {/* Drawer Header */}
          <div
            style={{
              borderBottom:
                theme === 'light'
                  ? '1px solid rgba(15, 23, 42, 0.06)'
                  : '1px solid rgba(255, 255, 255, 0.06)',
            }}
            className="flex items-center justify-between px-4 mx-1 h-16 shrink-0"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-600 via-cyan-500 to-sky-400 p-0.5 flex items-center justify-center shadow-sm">
                <div className={`w-full h-full rounded-[9px] flex items-center justify-center ${
                  theme === 'light' ? 'bg-white' : 'bg-[#18181c]'
                }`}>
                  <Droplets className="w-4 h-4 text-sky-400" />
                </div>
              </div>
              <div>
                <span className={`font-extrabold text-sm tracking-tight block ${
                  theme === 'light' ? 'text-slate-900' : 'text-slate-100'
                }`}>AquaPulse</span>
                <span className={`text-[10px] font-semibold uppercase tracking-wider block ${
                  theme === 'light' ? 'text-sky-600' : 'text-sky-300'
                }`}>
                  Migsun Vilaasa · 120 Units
                </span>
              </div>
            </div>
            <button
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
              className={`p-1.5 rounded-lg transition ${
                theme === 'light'
                  ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                  : 'text-zinc-300 hover:text-white hover:bg-[#2c2c34]'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Section List */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
            <p className={`px-3 pb-1.5 pt-0.5 text-[10px] font-bold uppercase tracking-widest ${
              theme === 'light' ? 'text-slate-400' : 'text-slate-300'
            }`}>
              Platform Navigation
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  style={{ borderColor: 'transparent', borderWidth: 0 }}
                  className={`w-full px-3 py-2 rounded-xl text-[13px] flex items-center justify-between transition-all ${
                    isActive
                      ? theme === 'light'
                        ? 'bg-sky-50 text-sky-700 font-semibold shadow-[inset_3px_0_0_#0284c7]'
                        : 'bg-sky-500/20 text-white font-semibold shadow-[inset_3px_0_0_#38bdf8]'
                      : theme === 'light'
                        ? 'bg-transparent text-slate-600 font-medium hover:bg-slate-100/90 hover:text-slate-900'
                        : 'bg-transparent text-zinc-200 font-medium hover:bg-[#2a2a32] hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? theme === 'light' ? 'text-sky-600' : 'text-sky-300'
                        : theme === 'light' ? 'text-slate-400' : 'text-slate-300'
                    }`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white leading-none">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {currentView === 'landing' && (
              <div className="pt-3 mt-3 border-t border-slate-800">
                <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Overview Shortcuts
                </p>
                <div className="grid grid-cols-2 gap-1.5 px-1">
                  {landingNavItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleScrollToSection(item.id)}
                      className="py-1.5 px-2 text-xs font-semibold text-center rounded-lg text-slate-300 hover:bg-slate-800 bg-slate-950/70 border border-slate-800"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer Controls */}
          <div
            style={{
              borderTop:
                theme === 'light'
                  ? '1px solid rgba(15, 23, 42, 0.06)'
                  : '1px solid rgba(255, 255, 255, 0.06)',
            }}
            className="p-3 mx-1 space-y-2 shrink-0"
          >
            {/* Quick Tools */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => { onOpenSimulator(); setDrawerOpen(false); }}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 flex items-center justify-center gap-1.5 transition"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Simulator</span>
              </button>
              <button
                onClick={() => { onOpenManualReading(); setDrawerOpen(false); }}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-purple-500/10 text-purple-300 border border-purple-500/30 hover:bg-purple-500/20 flex items-center justify-center gap-1.5 transition"
              >
                <Gauge className="w-3.5 h-3.5" />
                <span>Log Dial</span>
              </button>
            </div>

            {/* Auth Section: Log In / Sign Up + Account Status */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  onOpenAuth('login', currentUser?.role === 'utility_admin' ? 'utility_admin' : 'resident');
                  setDrawerOpen(false);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition ${
                  theme === 'light'
                    ? 'bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100'
                    : 'bg-sky-500/15 text-sky-300 border border-sky-500/30 hover:bg-sky-500/25'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Log In</span>
              </button>
              <button
                onClick={() => {
                  onOpenAuth('register', currentUser?.role === 'utility_admin' ? 'utility_admin' : 'resident');
                  setDrawerOpen(false);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition ${
                  theme === 'light'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                    : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Sign Up</span>
              </button>
            </div>

            {/* Sectional Portal Login (Resident / Admin) + Theme + Sign Out */}
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => { onQuickSwitchRole('resident'); setDrawerOpen(false); }}
                  title="Switch / Log In to Residential Section"
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                    currentUser?.role === 'resident'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  <User className="w-3 h-3" />
                  <span>Resident</span>
                </button>
                <button
                  onClick={() => { onQuickSwitchRole('utility_admin'); setDrawerOpen(false); }}
                  title="Switch / Log In to Admin Section"
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                    currentUser?.role === 'utility_admin' || currentUser?.role === 'admin'
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  <Shield className="w-3 h-3" />
                  <span>Admin</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {onToggleTheme && (
                  <button
                    onClick={onToggleTheme}
                    className="px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 bg-slate-800 text-amber-400 border border-slate-700"
                  >
                    {theme === 'light' ? (
                      <>
                        <Sun className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        <span>Light</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5 fill-cyan-400/20 text-cyan-300" />
                        <span>Dark</span>
                      </>
                    )}
                  </button>
                )}
                {currentUser && (
                  <button
                    onClick={() => { onLogout(); setDrawerOpen(false); }}
                    title="Sign Out"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 bg-slate-800 border border-slate-700 transition"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {currentUser && (
              <div className={`px-2.5 py-1.5 rounded-lg text-[11px] flex items-center justify-between ${
                theme === 'light' ? 'bg-slate-100/80 text-slate-600' : 'bg-[#25252c] text-zinc-300'
              }`}>
                <span className="truncate font-medium">{currentUser.full_name}</span>
                <span className={`text-[10px] font-bold uppercase shrink-0 ml-2 ${
                  currentUser.role === 'utility_admin' ? 'text-purple-400' : 'text-cyan-400'
                }`}>
                  {currentUser.role === 'utility_admin' ? 'Admin' : 'Resident'}
                </span>
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
};

