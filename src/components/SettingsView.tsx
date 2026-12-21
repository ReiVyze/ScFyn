import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { api } from '../services/api.ts';
import { 
  Settings, 
  Building2, 
  ShieldCheck, 
  Key, 
  Plus, 
  RefreshCw, 
  Check, 
  Sparkles,
  Lock,
  Mail,
  UserCheck
} from 'lucide-react';

interface SettingsViewProps {
  onRefreshData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onRefreshData }) => {
  const { user, company, companies, activeCompanyId, switchCompany, refreshCompanies, isAdmin } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // Admin New Company Form
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyIndustry, setNewCompanyIndustry] = useState('');
  const [newCompanyEmail, setNewCompanyEmail] = useState('');
  const [newCompanyLocation, setNewCompanyLocation] = useState('Global / Hybrid');
  const [creating, setCreating] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanyName.trim()) return;

    setCreating(true);
    setSuccessMsg(null);
    try {
      await api.createCompany({
        name: newCompanyName,
        industry: newCompanyIndustry || 'Enterprise Technology',
        recruiterEmail: newCompanyEmail || `recruiter@${newCompanyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
        recruiterName: `${newCompanyName} Talent Team`,
        location: newCompanyLocation,
        website: `https://www.${newCompanyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
        description: `Enterprise workspace for ${newCompanyName}`,
        password: `${newCompanyName.toLowerCase().replace(/[^a-z0-9]/g, '')}123`
      });

      await refreshCompanies();
      setSuccessMsg(`Company "${newCompanyName}" account provisioned successfully!`);
      setNewCompanyName('');
      setNewCompanyIndustry('');
      setNewCompanyEmail('');
    } catch (err) {
      console.error('Failed to create company:', err);
    } finally {
      setCreating(false);
    }
  };

  const handleReset = async () => {
    if (confirm('Reset application data back to default demo state?')) {
      setResetting(true);
      try {
        await api.resetData();
        onRefreshData();
        setSuccessMsg('System reset to initial verified seed state.');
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
          System Settings & Multi-Tenant Administration
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage isolated enterprise accounts, authentication rules, and AI shortlisting parameters.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-xs text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Account Profiles Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Company Account Profile or Admin Workspace List */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-400" />
              {isAdmin ? `Configured Company Workspaces (${companies.length})` : `${company?.name || 'Company'} Profile`}
            </h3>
            <span className="text-xs text-slate-500">
              {isAdmin ? 'Admin multi-tenant control' : 'Dedicated recruiter workspace'}
            </span>
          </div>

          {isAdmin ? (
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {companies.map(c => {
                const isActive = c.id === activeCompanyId;
                return (
                  <div
                    key={c.id}
                    className={`p-3.5 rounded-xl border transition flex items-center justify-between ${
                      isActive
                        ? 'bg-indigo-950/30 border-indigo-700/80'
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
                        <div className="font-bold text-white text-xs">{c.name}</div>
                        <div className="text-[11px] text-slate-400">{c.recruiterEmail}</div>
                      </div>
                    </div>

                    <div>
                      {isActive ? (
                        <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Active View
                        </span>
                      ) : (
                        <button
                          onClick={() => switchCompany(c.id)}
                          className="px-3 py-1 rounded-md text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                        >
                          Inspect
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white text-base shadow-md"
                  style={{ backgroundColor: company?.color || '#4f46e5' }}
                >
                  {company?.logo || 'CO'}
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">{company?.name}</h4>
                  <p className="text-xs text-indigo-400">{company?.industry}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                <div>
                  <span className="text-slate-500 block">Recruiter Contact:</span>
                  <span className="text-slate-200 font-medium">{company?.recruiterEmail}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">HQ / Operations:</span>
                  <span className="text-slate-200 font-medium">{company?.location}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Official Website:</span>
                  <span className="text-slate-200 font-medium">{company?.website}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Data Isolation:</span>
                  <span className="text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5" /> Enforced (Locked to {company?.name})
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* AI & Security Details */}
        <div className="space-y-6">
          
          {/* Security & Multi-Tenant Model */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Tenant Data Isolation & Security Architecture
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every company operates in a strictly isolated partition. Resumes uploaded to <strong>Deloitte</strong> are never queryable or accessible by <strong>JPMorgan Chase</strong>, <strong>Google</strong>, or any other tenant.
            </p>
            <div className="space-y-1.5 pt-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Bearer token session validation on every candidate & job API endpoint</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Automatic multi-tenant filtering on backend database queries</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>File size limit (25 MB) and sanitization for PDF, DOCX, TXT, ZIP uploads</span>
              </div>
            </div>
          </div>

          {/* AI / NLP Engine Configuration */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              Semantic Matching Engine
            </h3>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Primary AI Model:</span>
                <span className="font-mono text-emerald-400 font-semibold">gemini-2.5-flash (@google/genai)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Fallback NLP Engine:</span>
                <span className="font-mono text-indigo-400 font-semibold">Semantic Regex & TF-IDF Tokenizer</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Classification Thresholds:</span>
                <span className="text-slate-200">Shortlist &ge; 75% | Review 50-74% | Reject &lt; 50%</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleReset}
                disabled={resetting}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-rose-950/40 hover:text-rose-400 border border-slate-700 hover:border-rose-800 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin text-rose-400' : ''}`} />
                <span>Reset Application to Seed State</span>
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Admin: Provision New Company Account */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Plus className="w-5 h-5 text-indigo-400" />
          Provision New Company Account (Admin)
        </h3>
        <p className="text-xs text-slate-400">
          Create an independent company tenant with its own dedicated recruiter login, custom job profiles, and candidate pool.
        </p>

        <form onSubmit={handleCreateCompany} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Company Name *</label>
            <input
              type="text"
              required
              value={newCompanyName}
              onChange={e => setNewCompanyName(e.target.value)}
              placeholder="e.g. Cisco Systems"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Industry</label>
            <input
              type="text"
              value={newCompanyIndustry}
              onChange={e => setNewCompanyIndustry(e.target.value)}
              placeholder="e.g. Telecommunications"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Recruiter Email</label>
            <input
              type="email"
              value={newCompanyEmail}
              onChange={e => setNewCompanyEmail(e.target.value)}
              placeholder="e.g. recruiter@cisco.com"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={creating}
              className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition cursor-pointer"
            >
              {creating ? 'Creating...' : 'Provision Company'}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};
