import React from 'react';
import { 
  LayoutDashboard, 
  Briefcase, 
  UploadCloud, 
  Users, 
  CheckCircle, 
  Clock, 
  XCircle, 
  BarChart3, 
  Settings, 
  Building,
  Sparkles,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';

export type TabType = 
  | 'dashboard'
  | 'jobs'
  | 'upload'
  | 'candidates'
  | 'shortlisted'
  | 'review'
  | 'rejected'
  | 'analytics'
  | 'settings';

interface SidebarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  counts?: {
    total: number;
    shortlisted: number;
    review: number;
    rejected: number;
    jobsCount: number;
  };
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  onTabChange, 
  counts,
  mobileOpen = false,
  onCloseMobile
}) => {
  const { company, companies, activeCompanyId } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const currentCompany = companies.find(c => c.id === activeCompanyId) || company;

  const navItems: { id: TabType; label: string; icon: React.ReactNode; badge?: number; badgeColor?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'jobs', label: 'Jobs', icon: <Briefcase className="w-4 h-4" />, badge: counts?.jobsCount, badgeColor: isLight ? 'bg-slate-200 text-slate-700' : 'bg-slate-700 text-slate-300' },
    { id: 'upload', label: 'Upload Resumes', icon: <UploadCloud className="w-4 h-4 text-indigo-500" /> },
    { id: 'candidates', label: 'Candidates', icon: <Users className="w-4 h-4" />, badge: counts?.total, badgeColor: isLight ? 'bg-slate-200 text-slate-700' : 'bg-slate-700 text-slate-300' },
    { id: 'shortlisted', label: 'Shortlisted', icon: <CheckCircle className="w-4 h-4 text-emerald-500" />, badge: counts?.shortlisted, badgeColor: isLight ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/40' },
    { id: 'review', label: 'Review', icon: <Clock className="w-4 h-4 text-amber-500" />, badge: counts?.review, badgeColor: isLight ? 'bg-amber-100 text-amber-800' : 'bg-amber-950/80 text-amber-400 border border-amber-800/40' },
    { id: 'rejected', label: 'Rejected', icon: <XCircle className="w-4 h-4 text-rose-500" />, badge: counts?.rejected, badgeColor: isLight ? 'bg-rose-100 text-rose-800' : 'bg-rose-950/80 text-rose-400 border border-rose-800/40' },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const handleItemClick = (id: TabType) => {
    onTabChange(id);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <div className={`flex flex-col h-full border-r transition-colors duration-200 ${
      isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900/95 border-slate-800 text-slate-100'
    }`}>
      
      {/* Active Company Banner */}
      <div className={`p-4 border-b flex items-center justify-between ${
        isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/30 border-slate-800/80'
      }`}>
        <div className="flex items-center gap-3 overflow-hidden">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold text-white shadow-md shrink-0"
            style={{ backgroundColor: currentCompany?.color || '#4f46e5' }}
          >
            {currentCompany?.logo || 'CO'}
          </div>
          <div className="overflow-hidden">
            <div className={`text-sm font-semibold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {currentCompany?.name || 'Company Portal'}
            </div>
            <div className={`text-xs truncate ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              {currentCompany?.industry || 'Enterprise Workspace'}
            </div>
          </div>
        </div>

        {onCloseMobile && (
          <button 
            onClick={onCloseMobile}
            className={`lg:hidden p-1.5 rounded-lg ${
              isLight ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-200' : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className={`px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider ${
          isLight ? 'text-slate-400' : 'text-slate-500'
        }`}>
          Navigation
        </div>
        {navItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={isActive ? 'text-white' : isLight ? 'text-slate-500' : 'text-slate-400'}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {typeof item.badge === 'number' && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-md font-semibold ${
                    isActive ? 'bg-white/20 text-white' : item.badgeColor || (isLight ? 'bg-slate-100 text-slate-600' : 'bg-slate-800 text-slate-300')
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className={`p-3 border-t ${
        isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/40 border-slate-800'
      }`}>
        <div className={`px-3 py-2.5 rounded-lg border text-xs ${
          isLight ? 'bg-indigo-50/80 border-indigo-100 text-indigo-900' : 'bg-indigo-950/30 border-indigo-900/40 text-slate-200'
        }`}>
          <div className={`flex items-center gap-1.5 font-semibold mb-1 ${
            isLight ? 'text-indigo-700' : 'text-indigo-300'
          }`}>
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Explainable NLP AI
          </div>
          <p className={`text-[11px] leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            Every candidate receives transparent score rationale & skill gap verification.
          </p>
        </div>
      </div>

    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="w-64 shrink-0 min-h-[calc(100vh-4rem)] hidden lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-xs" 
            onClick={onCloseMobile} 
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 animate-in slide-in-from-left duration-200 shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
