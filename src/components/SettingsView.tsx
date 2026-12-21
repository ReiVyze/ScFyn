import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { api } from '../services/api.ts';
import {
  Settings,
  Building2,
  ShieldCheck,
  Plus,
  RefreshCw,
  Check,
  Sparkles,
  Trash2
} from 'lucide-react';

interface SettingsViewProps {
  onRefreshData: () => void;
}

const COMPANY_COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#0a2f64', '#86bc25'];

export const SettingsView: React.FC<SettingsViewProps> = ({ onRefreshData }) => {
  const { companies, activeCompanyId, switchCompany, refreshCompanies } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyIndustry, setNewCompanyIndustry] = useState('');
  const [newCompanyLocation, setNewCompanyLocation] = useState('Global / Hybrid');
  const [newCompanyColor, setNewCompanyColor] = useState('#4f46e5');
  const [creating, setCreating] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanyName.trim()) return;

    setCreating(true);
    setSuccessMsg(null);
    try {
      const created = await api.createCompany({
        name: newCompanyName.trim(),
        industry: newCompanyIndustry.trim() || 'Enterprise',
        location: newCompanyLocation.trim() || 'Global / Hybrid',
        color: newCompanyColor,
        description: `Recruiter workspace for ${newCompanyName.trim()}`
      });

      await refreshCompanies(created.id);
      onRefreshData();
      setSuccessMsg(`Company "${created.name}" added! You can now add department roles under Jobs.`);
      setNewCompanyName('');
      setNewCompanyIndustry('');
    } catch (err) {
      console.error('Failed to create company:', err);
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteCompany = async (id: string, name: string) => {
    if (companies.length <= 1) {
      alert('At least one company workspace must remain active.');
      return;
    }
    if (!confirm(`Delete company "${name}" and all its department jobs and evaluated resumes?`)) return;

    try {
      await api.deleteCompany(id);
      await refreshCompanies();
      onRefreshData();
      setSuccessMsg(`Company "${name}" removed.`);
    } catch (err) {
      console.error('Failed to delete company:', err);
    }
  };

  const handleReset = async () => {
    if (confirm('Reset workspace to default companies and clear all uploaded resumes?')) {
      setResetting(true);
      try {
        await api.resetData();
        await refreshCompanies('deloitte');
        onRefreshData();
        setSuccessMsg('Workspace reset to default state.');
      } finally {
        setResetting(false);
      }
    }
  };

  return (
    <div className="space-y-6">

      {/* Title */}
      <div>
        <h1 className={`text-2xl font-bold tracking-tight flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
          <Settings className="w-6 h-6 text-indigo-400" />
          Companies & Shortlisting Configuration
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Add and manage companies, switch active workspaces, and review AI shortlisting rules.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-xs text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Add New Company Form */}
      <div className={`p-6 rounded-2xl border space-y-4 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
        <h3 className={`text-base font-bold flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
          <Plus className="w-5 h-5 text-indigo-400" />
          Add New Company
        </h3>
        <p className="text-xs text-slate-400">
          Create a company workspace so you can define its departments, job roles, and required skills for resume shortlisting.
        </p>

        <form onSubmit={handleCreateCompany} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Company Name *</label>
            <input
              type="text"
              required
              value={newCompanyName}
              onChange={e => setNewCompanyName(e.target.value)}
              placeholder="e.g. Acme Corp"
              className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:border-indigo-500 ${
                isLight ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-slate-950 border-slate-700 text-white placeholder-slate-500'
              }`}
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Industry</label>
            <input
              type="text"
              value={newCompanyIndustry}
              onChange={e => setNewCompanyIndustry(e.target.value)}
              placeholder="e.g. FinTech / SaaS"
              className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:border-indigo-500 ${
                isLight ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-slate-950 border-slate-700 text-white placeholder-slate-500'
              }`}
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Location</label>
            <input
              type="text"
              value={newCompanyLocation}
              onChange={e => setNewCompanyLocation(e.target.value)}
              placeholder="e.g. Remote / New York"
              className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:border-indigo-500 ${
                isLight ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-slate-950 border-slate-700 text-white placeholder-slate-500'
              }`}
            />
          </div>

          <div className="flex items-end gap-2">
            <div className="flex items-center gap-1 pb-1.5">
              {COMPANY_COLORS.slice(0, 4).map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setNewCompanyColor(color)}
                  className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                    newCompanyColor === color ? 'border-white scale-110' : 'border-transparent opacity-70'
                  }`}
                  style={{ backgroundColor: color }}
                  title="Pick badge color"
                />
              ))}
            </div>
            <button
              type="submit"
              disabled={creating}
              className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition cursor-pointer"
            >
              {creating ? 'Adding...' : 'Add Company'}
            </button>
          </div>
        </form>
      </div>

      {/* Configured Companies & AI Engine Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Company List */}
        <div className={`p-6 rounded-2xl border space-y-4 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
          <div className="flex items-center justify-between">
            <h3 className={`text-base font-bold flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
              <Building2 className="w-5 h-5 text-indigo-400" />
              Companies ({companies.length})
            </h3>
            <span className="text-xs text-slate-500">Click Select to switch workspace</span>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {companies.map(c => {
              const isActive = c.id === activeCompanyId;
              return (
                <div
                  key={c.id}
                  className={`p-3.5 rounded-xl border transition flex items-center justify-between ${
                    isActive
                      ? isLight
                        ? 'bg-indigo-50 border-indigo-300'
                        : 'bg-indigo-950/30 border-indigo-700/80'
                      : isLight
                      ? 'bg-slate-50 border-slate-200 hover:border-slate-300'
                      : 'bg-slate-950 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-white text-xs shadow-xs"
                      style={{ backgroundColor: c.color }}
                    >
                      {c.logo}
                    </div>
                    <div>
                      <div className={`font-bold text-xs ${isLight ? 'text-slate-900' : 'text-white'}`}>{c.name}</div>
                      <div className="text-[11px] text-slate-400">{c.industry} • {c.location}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isActive ? (
                      <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        Active
                      </span>
                    ) : (
                      <button
                        onClick={() => switchCompany(c.id)}
                        className={`px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                          isLight ? 'bg-slate-200 hover:bg-slate-300 text-slate-800' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        }`}
                      >
                        Select
                      </button>
                    )}

                    {companies.length > 1 && (
                      <button
                        onClick={() => handleDeleteCompany(c.id, c.name)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                        title={`Delete ${c.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI & Domain Recognition */}
        <div className="space-y-6">
          <div className={`p-6 rounded-2xl border space-y-3 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
            <h3 className={`text-sm font-bold flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Department-Aware Screening Engine
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              ScFyn evaluates resumes strictly from the recruiter's perspective. Each role is scoped to a company and department (e.g., Human Resources, Software Engineering, Data & Analytics, Finance, Marketing, Product & Operations).
            </p>
            <div className={`space-y-1.5 pt-2 text-xs ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Automatic career-domain detection & mismatch rejection</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Multi-department skill alias & synonym matching</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Resume-only ingestion (PDF, DOCX, TXT, ZIP up to 25 MB)</span>
              </div>
            </div>
          </div>

          <div className={`p-6 rounded-2xl border space-y-3 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
            <h3 className={`text-sm font-bold flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
              <Sparkles className="w-5 h-5 text-indigo-400" />
              AI Evaluation Pipeline
            </h3>
            <div className={`p-3 rounded-xl border text-xs space-y-2 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
              <div className="flex justify-between">
                <span className="text-slate-400">Primary AI Model:</span>
                <span className="font-mono text-emerald-500 font-semibold">gemini-2.5-flash</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Fallback Engine:</span>
                <span className="font-mono text-indigo-400 font-semibold">Department NLP & Taxonomy</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Thresholds:</span>
                <span className={isLight ? 'text-slate-800' : 'text-slate-200'}>Shortlist ≥ 75% | Review 50–74%</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleReset}
                disabled={resetting}
                className={`w-full py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                  isLight
                    ? 'bg-slate-100 hover:bg-rose-50 hover:text-rose-600 border-slate-200 hover:border-rose-200 text-slate-700'
                    : 'bg-slate-800 hover:bg-rose-950/40 hover:text-rose-400 border-slate-700 hover:border-rose-800 text-slate-300'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin text-rose-400' : ''}`} />
                <span>Reset Workspace & Clear Resumes</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
