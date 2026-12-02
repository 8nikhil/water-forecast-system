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

            {/* Left: 3-Line Menu Trigger + Logo + Subtle Section Breadcrumb */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                title="Open Navigation Sections"
                className={`p-2 rounded-xl transition shrink-0 flex items-center justify-center ${
                  theme === 'light'
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    : 'text-zinc-300 hover:text-white hover:bg-[#2a2a32]'
                }`}
              >
                <Menu className="w-5 h-5" />
              </button>

              <div
                className="flex items-center gap-2.5 cursor-pointer select-none min-w-0"
                onClick={() => handleNavClick('landing')}
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-600 via-cyan-500 to-sky-400 p-0.5 flex items-center justify-center shadow-sm shrink-0">
                  <div className={`w-full h-full rounded-[9px] flex items-center justify-center ${
                    theme === 'light' ? 'bg-white' : 'bg-[#18181c]'
                  }`}>
                    <Droplets className="w-4 h-4 text-sky-500" />
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`font-extrabold text-base tracking-tight ${
                      theme === 'light' ? 'text-slate-900' : 'text-white'
                    }`}>AquaPulse</span>
                    <span className={`text-[10px] font-semibold uppercase tracking-wider hidden sm:inline-block ${
                      theme === 'light' ? 'text-sky-600' : 'text-sky-400'
                    }`}>
                      Migsun Vilaasa
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 hidden lg:block truncate max-w-[260px]">
                    Water Consumption Monitoring &amp; Forecasting
                  </p>
                </div>
              </div>

              {currentView !== 'landing' && activeNav && (
                <button
                  onClick={() => setDrawerOpen(true)}
                  className={`hidden md:inline-flex items-center gap-1.5 ml-1 pl-3 border-l text-xs font-medium transition shrink-0 ${
                    theme === 'light'
                      ? 'border-slate-200 text-slate-600 hover:text-slate-900'
                      : 'border-[#34343d] text-zinc-300 hover:text-white'
                  }`}
                  title="Switch section"
                >
                  <ActiveIcon className="w-3.5 h-3.5 text-sky-500" />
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

            {/* Right: Clean Utility Actions & Account Menu */}
            <div className="flex items-center gap-1.5 shrink-0">
              {currentView === 'landing' ? (
                <>
                  {onToggleTheme && (
                    <button
                      onClick={onToggleTheme}
                      title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                      className={`p-2 rounded-xl transition flex items-center justify-center ${
                        theme === 'light'
                          ? 'text-amber-500 hover:bg-slate-100'
                          : 'text-sky-300 hover:bg-[#2a2a32]'
                      }`}
                      aria-label="Toggle theme"
                    >
                      {theme === 'light' ? (
                        <Sun className="w-4 h-4 fill-amber-400 text-amber-500" />
                      ) : (
                        <Moon className="w-4 h-4 fill-sky-400/20 text-sky-300" />
                      )}
                    </button>
                  )}

                  <button
                    onClick={() => onOpenAuth('login', 'resident')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
                      theme === 'light'
                        ? 'text-slate-700 hover:bg-slate-100'
                        : 'text-zinc-200 hover:bg-[#2a2a32]'
                    }`}
                  >
                    <LogIn className="w-3.5 h-3.5 text-sky-500" />
                    <span className="hidden sm:inline">Log In</span>
                  </button>

                  <button
                    onClick={() => handleNavClick('dashboard')}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-sm transition flex items-center gap-1.5"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>Launch Platform</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <>
                  {/* Clean ghost tool actions */}
                  <button
                    onClick={onOpenSimulator}
                    title="Open Live Sensor & Leak Simulator"
                    className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-xl transition ${
                      theme === 'light'
                        ? 'text-slate-600 hover:text-amber-700 hover:bg-amber-50'
                        : 'text-zinc-300 hover:text-amber-300 hover:bg-[#2a2a32]'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 text-amber-500" />
                    <span>Simulator</span>
                  </button>

                  <button
                    onClick={onOpenManualReading}
                    title="Record Manual Meter Dial"
                    className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-xl transition ${
                      theme === 'light'
                        ? 'text-slate-600 hover:text-purple-700 hover:bg-purple-50'
                        : 'text-zinc-300 hover:text-purple-300 hover:bg-[#2a2a32]'
                    }`}
                  >
                    <Gauge className="w-3.5 h-3.5 text-purple-500" />
                    <span>Log Dial</span>
                  </button>

                  {/* Understated Resident / Admin Pill */}
                  <div className={`hidden sm:flex items-center p-0.5 rounded-xl text-[11px] ml-1 ${
                    theme === 'light' ? 'bg-slate-100' : 'bg-[#25252c]'
                  }`}>
                    <button
                      onClick={() => onQuickSwitchRole('resident')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                        currentUser?.role === 'resident'
                          ? theme === 'light'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'bg-[#363640] text-white shadow-xs'
                          : theme === 'light'
                            ? 'text-slate-500 hover:text-slate-900'
                            : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Resident
                    </button>
                    <button
                      onClick={() => onQuickSwitchRole('utility_admin')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                        currentUser?.role === 'utility_admin' || currentUser?.role === 'admin'
                          ? theme === 'light'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'bg-[#363640] text-white shadow-xs'
                          : theme === 'light'
                            ? 'text-slate-500 hover:text-slate-900'
                            : 'text-zinc-400 hover:text-white'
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
                      className={`p-2 rounded-xl transition flex items-center justify-center ${
                        theme === 'light'
                          ? 'text-amber-500 hover:bg-slate-100'
                          : 'text-sky-300 hover:bg-[#2a2a32]'
                      }`}
                      aria-label="Toggle theme"
                    >
                      {theme === 'light' ? (
                        <Sun className="w-4 h-4 fill-amber-400 text-amber-500" />
                      ) : (
                        <Moon className="w-4 h-4 fill-sky-400/20 text-sky-300" />
                      )}
                    </button>
                  )}

                  {/* Clean User Chip & Auth Controls */}
                  {currentUser ? (
                    <div className={`flex items-center gap-1.5 pl-2 ml-1 border-l ${
                      theme === 'light' ? 'border-slate-200' : 'border-[#34343d]'
                    }`}>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAuth('login', currentUser.role === 'utility_admin' ? 'utility_admin' : 'resident')
                        }
                        title="Account Log In / Sign Up"
                        className={`flex items-center gap-2 px-2 py-1 rounded-xl transition text-left ${
                          theme === 'light' ? 'hover:bg-slate-100' : 'hover:bg-[#2a2a32]'
                        }`}
                      >
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          currentUser.role === 'utility_admin'
                            ? theme === 'light' ? 'bg-purple-100 text-purple-700' : 'bg-purple-500/20 text-purple-300'
                            : theme === 'light' ? 'bg-sky-100 text-sky-700' : 'bg-sky-500/20 text-sky-300'
                        }`}>
                          {(currentUser.full_name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className="hidden xl:block">
                          <p className={`text-xs font-semibold leading-tight ${
                            theme === 'light' ? 'text-slate-900' : 'text-white'
                          }`}>
                            {currentUser.full_name}
                          </p>
                          <p className={`text-[10px] leading-tight ${
                            theme === 'light' ? 'text-slate-500' : 'text-zinc-400'
                          }`}>
                            {currentUser.role === 'utility_admin' ? 'Admin Portal' : 'Resident Portal'}
                          </p>
                        </div>
                      </button>

                      <button
                        onClick={onLogout}
                        title="Sign Out"
                        className={`p-2 rounded-xl transition ${
                          theme === 'light'
                            ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                            : 'text-zinc-400 hover:text-rose-400 hover:bg-[#2a2a32]'
                        }`}
                      >
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 pl-1">
                      <button
                        onClick={() => onOpenAuth('login', 'resident')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition ${
                          theme === 'light'
                            ? 'text-slate-700 hover:bg-slate-100'
                            : 'text-zinc-200 hover:bg-[#2a2a32]'
                        }`}
                      >
                        Log In
                      </button>
                      <button
                        onClick={() => onOpenAuth('register', 'resident')}
                        className="px-3 py-1.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow-xs transition"
                      >
                        Sign Up
                      </button>
                    </div>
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
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => { onOpenSimulator(); setDrawerOpen(false); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-xl flex items-center justify-center gap-1.5 transition ${
                  theme === 'light'
                    ? 'bg-amber-50/90 text-amber-700 hover:bg-amber-100/80'
                    : 'bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                }`}
              >
                <Play className="w-3.5 h-3.5" />
                <span>Simulator</span>
              </button>
              <button
                onClick={() => { onOpenManualReading(); setDrawerOpen(false); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-xl flex items-center justify-center gap-1.5 transition ${
                  theme === 'light'
                    ? 'bg-purple-50/90 text-purple-700 hover:bg-purple-100/80'
                    : 'bg-purple-500/10 text-purple-300 hover:bg-purple-500/20'
                }`}
              >
                <Gauge className="w-3.5 h-3.5" />
                <span>Log Dial</span>
              </button>
            </div>

            {/* Auth Section: Log In / Sign Up */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => {
                  onOpenAuth('login', currentUser?.role === 'utility_admin' ? 'utility_admin' : 'resident');
                  setDrawerOpen(false);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition ${
                  theme === 'light'
                    ? 'bg-slate-100 text-slate-800 hover:bg-slate-200/80'
                    : 'bg-[#2a2a32] text-zinc-100 hover:bg-[#34343e]'
                }`}
              >
                <LogIn className="w-3.5 h-3.5 text-sky-500" />
                <span>Log In</span>
              </button>
              <button
                onClick={() => {
                  onOpenAuth('register', currentUser?.role === 'utility_admin' ? 'utility_admin' : 'resident');
                  setDrawerOpen(false);
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition bg-sky-600 hover:bg-sky-500 text-white shadow-xs"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Sign Up</span>
              </button>
            </div>

            {/* Sectional Portal Login (Resident / Admin) + Theme + Sign Out */}
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              <div className={`flex items-center p-0.5 rounded-xl ${
                theme === 'light' ? 'bg-slate-100' : 'bg-[#25252c]'
              }`}>
                <button
                  onClick={() => { onQuickSwitchRole('resident'); setDrawerOpen(false); }}
                  title="Switch / Log In to Residential Section"
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition ${
                    currentUser?.role === 'resident'
                      ? theme === 'light'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'bg-[#363640] text-white shadow-xs'
                      : theme === 'light'
                        ? 'text-slate-500 hover:text-slate-900'
                        : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <User className="w-3 h-3" />
                  <span>Resident</span>
                </button>
                <button
                  onClick={() => { onQuickSwitchRole('utility_admin'); setDrawerOpen(false); }}
                  title="Switch / Log In to Admin Section"
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition ${
                    currentUser?.role === 'utility_admin' || currentUser?.role === 'admin'
                      ? theme === 'light'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'bg-[#363640] text-white shadow-xs'
                      : theme === 'light'
                        ? 'text-slate-500 hover:text-slate-900'
                        : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Shield className="w-3 h-3" />
                  <span>Admin</span>
                </button>
              </div>

              <div className="flex items-center gap-1">
                {onToggleTheme && (
                  <button
                    onClick={onToggleTheme}
                    className={`px-2 py-1.5 rounded-xl text-[11px] font-medium flex items-center gap-1 transition ${
                      theme === 'light'
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                        : 'bg-[#2a2a32] text-zinc-200 hover:bg-[#34343e]'
                    }`}
                  >
                    {theme === 'light' ? (
                      <>
                        <Sun className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        <span>Light</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5 fill-sky-400/20 text-sky-300" />
                        <span>Dark</span>
                      </>
                    )}
                  </button>
                )}
                {currentUser && (
                  <button
                    onClick={() => { onLogout(); setDrawerOpen(false); }}
                    title="Sign Out"
                    className={`p-1.5 rounded-xl transition ${
                      theme === 'light'
                        ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                        : 'text-zinc-400 hover:text-rose-400 hover:bg-[#2a2a32]'
                    }`}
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

