import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { 
  Building2, 
  ShieldCheck, 
  ChevronDown, 
  Sparkles, 
  RefreshCw, 
  LogOut, 
  LogIn, 
  Briefcase,
  CheckCircle2,
  Menu,
  Sun,
  Moon
} from 'lucide-react';
import { api } from '../services/api.ts';

interface NavbarProps {
  onOpenLogin: () => void;
  onRefresh: () => void;
  onToggleMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenLogin, onRefresh, onToggleMobileMenu }) => {
  const { user, company, companies, activeCompanyId, switchCompany, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const activeComp = companies.find(c => c.id === activeCompanyId) || company || companies[0];
  const isLight = theme === 'light';

  const handleCompanySelect = async (compId: string) => {
    setDropdownOpen(false);
    await switchCompany(compId);
    onRefresh();
  };

  const handleResetData = async () => {
    if (confirm('Reset application data back to default demo state?')) {
      setResetting(true);
      try {
        await api.resetData();
        onRefresh();
      } finally {
        setResetting(false);
      }
    }
  };

  return (
    <header className={`sticky top-0 z-30 border-b transition-colors duration-200 ${
      isLight ? 'bg-white border-slate-200 text-slate-900 shadow-xs' : 'bg-slate-900 border-slate-800 text-white'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand & Mobile Hamburger Toggle */}
        <div className="flex items-center gap-3">
          {onToggleMobileMenu && (
            <button
              onClick={onToggleMobileMenu}
              className={`lg:hidden p-2 rounded-lg border transition cursor-pointer ${
                isLight ? 'bg-slate-100 border-slate-200 text-slate-700' : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
              title="Toggle Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 font-bold text-white tracking-wider text-sm shrink-0">
            ARS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`font-bold text-base sm:text-lg tracking-tight ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                Automated Resume Shortlisting
              </span>
              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border hidden sm:inline-flex ${
                isLight ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              }`}>
                <Sparkles className="w-3 h-3 mr-1 text-emerald-500" /> AI Engine
              </span>
            </div>
            <p className={`text-xs hidden sm:block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Explainable AI matching & multi-tenant recruiter intelligence
            </p>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-2.5">
          
          {/* Company Badge / Switcher (Switcher ONLY for Admin) */}
          <div className="relative">
            {isAdmin ? (
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition cursor-pointer ${
                  isLight 
                    ? 'bg-indigo-50 border-indigo-200 hover:bg-indigo-100 text-indigo-900' 
                    : 'bg-indigo-950/40 hover:bg-indigo-900/50 border-indigo-700/60 text-white'
                }`}
                title="Admin: Switch Inspected Company"
              >
                <div 
                  className="w-5 h-5 rounded flex items-center justify-center text-xs font-bold text-white shadow-xs"
                  style={{ backgroundColor: activeComp?.color || '#4f46e5' }}
                >
                  {activeComp?.logo || 'C'}
                </div>
                <span className={`hidden md:inline text-xs font-semibold ${isLight ? 'text-indigo-700' : 'text-indigo-300'}`}>Admin View:</span>
                <span className="font-semibold">{activeComp?.name || 'Deloitte'}</span>
                <ChevronDown className="w-4 h-4 text-indigo-500" />
              </button>
            ) : (
              <div 
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg border text-sm font-medium ${
                  isLight ? 'bg-slate-100 border-slate-200 text-slate-800' : 'bg-slate-800/80 border-slate-700/80 text-white'
                }`}
                title="Logged in Company"
              >
                <div 
                  className="w-5 h-5 rounded flex items-center justify-center text-xs font-bold text-white shadow-xs"
                  style={{ backgroundColor: activeComp?.color || '#4f46e5' }}
                >
                  {activeComp?.logo || 'C'}
                </div>
                <span className="font-semibold">{activeComp?.name || 'Company'}</span>
              </div>
            )}

            {isAdmin && dropdownOpen && (
              <div className={`absolute right-0 mt-2 w-72 border rounded-xl shadow-2xl py-2 z-50 divide-y animate-in fade-in zoom-in-95 duration-100 ${
                isLight ? 'bg-white border-slate-200 divide-slate-100 text-slate-800' : 'bg-slate-900 border-slate-700 divide-slate-800 text-slate-100'
              }`}>
                <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Admin: Select Company
                </div>
                <div className="max-h-72 overflow-y-auto py-1">
                  {companies.map(c => (
                    <button
                      key={c.id}
                      onClick={() => handleCompanySelect(c.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-left text-sm transition cursor-pointer ${
                        c.id === activeCompanyId 
                          ? isLight ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'bg-indigo-500/10 text-indigo-400 font-semibold'
                          : isLight ? 'hover:bg-slate-50 text-slate-700' : 'hover:bg-slate-800/70 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-6 h-6 rounded flex items-center justify-center text-xs font-bold text-white"
                          style={{ backgroundColor: c.color }}
                        >
                          {c.logo}
                        </div>
                        <div>
                          <div className="font-medium">{c.name}</div>
                          <div className="text-[11px] text-slate-400">{c.recruiterEmail}</div>
                        </div>
                      </div>
                      {c.id === activeCompanyId && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>

                <div className={`p-2 ${isLight ? 'bg-slate-50' : 'bg-slate-950/40'}`}>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5 px-1 py-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    Admin company inspection
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg border transition cursor-pointer ${
              isLight 
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700' 
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
            }`}
            title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {isLight ? (
              <Moon className="w-4 h-4 text-indigo-600" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
          </button>

          {/* Reset Demo Data Button */}
          <button
            onClick={handleResetData}
            disabled={resetting}
            className={`p-2 rounded-lg border transition cursor-pointer ${
              isLight 
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-600' 
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-400'
            }`}
            title="Reset to default seed data"
          >
            <RefreshCw className={`w-4 h-4 ${resetting ? 'animate-spin text-indigo-400' : ''}`} />
          </button>

          {/* Auth State Button */}
          {user && (
            <div className={`flex items-center pl-1.5 border-l ${isLight ? 'border-slate-200' : 'border-slate-800'}`}>
              <button
                onClick={logout}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition cursor-pointer ${
                  isLight
                    ? 'bg-slate-100 hover:bg-rose-50 border-slate-200 hover:border-rose-200 text-slate-700 hover:text-rose-600'
                    : 'bg-slate-800 hover:bg-rose-950/40 border-slate-700 hover:border-rose-800/60 text-slate-300 hover:text-rose-300'
                }`}
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}

        </div>

      </div>
    </header>
  );
};
