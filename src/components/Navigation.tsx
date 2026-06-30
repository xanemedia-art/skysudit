import { type User } from 'firebase/auth';
import { LayoutDashboard, Settings, DollarSign, Cpu, LogOut, CheckCircle, RefreshCw, Layers, Wrench, ClipboardList } from 'lucide-react';

interface NavigationProps {
  currentTab: string;
  setTab: (tab: string) => void;
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
  isLoggingIn: boolean;
}

export function Navigation({
  currentTab,
  setTab,
  user,
  onLogin,
  onLogout,
  isLoggingIn
}: NavigationProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md" id="app-header">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-md shadow-slate-900/15" id="header-logo">
            {/* Minimalist Drone Icon Overlay */}
            <Cpu className="h-5 w-5 animate-pulse text-indigo-400" />
            <div className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-bold tracking-tight text-slate-900" id="brand-title">SkyAudit™ Pro</h1>
              <span className="text-[9px] font-extrabold uppercase tracking-widest text-[rgb(79,70,229)] bg-indigo-50 px-2 py-0.5 rounded ring-1 ring-indigo-600/10">
                Xane Media
              </span>
            </div>
            <p className="text-[10px] font-medium tracking-wide text-slate-500 uppercase">
              Developed by Xane Media
            </p>
          </div>
        </div>

        {/* Tab Selection Navigation */}
        <nav className="hidden md:flex items-center gap-1.5" id="desktop-nav">
          {[
            { id: 'dashboard', label: 'Executive ROI', icon: LayoutDashboard },
            { id: 'specs', label: 'Specs Sourcing', icon: Settings },
            { id: 'costs', label: 'Budget Details', icon: DollarSign },
            { id: 'blueprint', label: 'CAD Blueprint', icon: Wrench },
            { id: 'bom', label: 'BOM Detail', icon: ClipboardList },
            { id: 'simulator', label: 'Aisle Simulator', icon: Layers },
          ].map((tab) => {
            const IconComponent = tab.icon;
            const IsActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-btn-${tab.id}`}
                onClick={() => setTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all duration-200 ${
                  IsActive
                    ? 'bg-slate-950 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <IconComponent className={`h-4 w-4 ${IsActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* User Info & OAuth Authentication Status */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50 p-1.5 pl-3" id="user-profile-widget">
              <div className="flex flex-col text-right">
                <span className="text-xs font-bold text-slate-800 leading-tight">{user.displayName || 'Warehouse Admin'}</span>
                <span className="text-[10px] text-emerald-600 font-semibold flex items-center justify-end gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                  Sheets Connected
                </span>
              </div>
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  referrerPolicy="no-referrer"
                  alt="User Avatar"
                  className="h-8 w-8 rounded-md object-cover ring-2 ring-indigo-50"
                  id="user-avatar-img"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-600 font-bold text-white text-xs">
                  {user.email ? user.email[0].toUpperCase() : 'U'}
                </div>
              )}
              <button
                onClick={onLogout}
                id="btn-logout"
                title="Disconnect OAuth"
                className="flex items-center justify-center h-8 w-8 rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="hidden lg:inline text-[11px] font-medium text-slate-500 mr-1">
                Sync forecasts with Google Sheets?
              </span>
              <button
                onClick={onLogin}
                id="btn-google-login"
                disabled={isLoggingIn}
                className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 active:bg-slate-100 rounded-lg shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-wait"
              >
                {isLoggingIn ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-slate-500" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" clipRule="evenodd" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path fillRule="evenodd" clipRule="evenodd" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" fill="#FBBC05" />
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                    <span>Connect Sheets</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile navigation tab list */}
      <div className="flex md:hidden border-t border-slate-100 bg-slate-50/80 px-4 py-2 justify-between items-center" id="mobile-nav">
        {[
          { id: 'dashboard', label: 'ROI', icon: LayoutDashboard },
          { id: 'specs', label: 'Specs', icon: Settings },
          { id: 'costs', label: 'Budget', icon: DollarSign },
          { id: 'blueprint', label: 'Blueprint', icon: Wrench },
          { id: 'bom', label: 'BOM', icon: ClipboardList },
          { id: 'simulator', label: 'Map Scan', icon: Layers },
        ].map((tab) => {
          const IconComponent = tab.icon;
          const IsActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setTab(tab.id)}
              className={`flex flex-col items-center gap-1 flex-1 py-1 text-[10px] font-bold transition-all ${
                IsActive ? 'text-indigo-600' : 'text-slate-500'
              }`}
            >
              <IconComponent className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
