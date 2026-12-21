import React from 'react';
import { Candidate, JobProfile, RecruiterStats } from '../types/index.ts';
import { 
  Users, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  UploadCloud, 
  Briefcase, 
  ArrowRight, 
  Sparkles,
  ShieldCheck,
  Plus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';

interface DashboardViewProps {
  stats: RecruiterStats | null;
  candidates: Candidate[];
  jobs: JobProfile[];
  onNavigate: (tab: any) => void;
  onViewCandidate: (candidate: Candidate) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  candidates,
  jobs,
  onNavigate,
  onViewCandidate
}) => {
  const { company, companies, activeCompanyId } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const activeComp = companies.find(c => c.id === activeCompanyId) || company;

  const total = candidates.length;
  const shortlisted = candidates.filter(c => c.status === 'Shortlisted').length;
  const underReview = candidates.filter(c => c.status === 'Under Review').length;
  const rejected = candidates.filter(c => c.status === 'Rejected').length;

  return (
    <div className="space-y-6 max-w-5xl">
      
      {/* Small, Neat Header */}
      <div className={`p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm transition-colors ${
        isLight ? 'bg-white border-slate-200 shadow-slate-200/50' : 'bg-slate-900 border-slate-800'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className={`text-xl font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {activeComp?.name || 'Company'} Recruiter Workspace
            </h1>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <ShieldCheck className="w-3 h-3 mr-1" /> Isolated Portal
            </span>
          </div>
          <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
            {activeComp?.industry || 'Enterprise Recruitment'} &bull; {jobs.length} Active Job Roles
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('upload')}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 flex items-center gap-2 transition cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Resumes</span>
          </button>
          <button
            onClick={() => onNavigate('jobs')}
            className={`px-3.5 py-2 rounded-xl font-semibold text-xs border transition cursor-pointer ${
              isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700' : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
            }`}
          >
            <span>Job Profiles</span>
          </button>
        </div>
      </div>

      {/* 4 Clean, Neat KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Resumes */}
        <div 
          onClick={() => onNavigate('candidates')}
          className={`p-5 rounded-2xl border space-y-1 transition cursor-pointer ${
            isLight
              ? 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-semibold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Total Resumes</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <div className={`text-2xl font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>{total}</div>
          <div className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>Uploaded for screening</div>
        </div>

        {/* Shortlisted */}
        <div 
          onClick={() => onNavigate('shortlisted')}
          className={`p-5 rounded-2xl border space-y-1 transition cursor-pointer ${
            isLight
              ? 'bg-white border-slate-200 hover:border-emerald-300 shadow-xs'
              : 'bg-slate-900 border-slate-800 hover:border-emerald-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-500">Shortlisted</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-500">{shortlisted}</div>
          <div className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>Passed skill benchmarks</div>
        </div>

        {/* Under Review */}
        <div 
          onClick={() => onNavigate('review')}
          className={`p-5 rounded-2xl border space-y-1 transition cursor-pointer ${
            isLight
              ? 'bg-white border-slate-200 hover:border-amber-300 shadow-xs'
              : 'bg-slate-900 border-slate-800 hover:border-amber-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-500">Under Review</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-500">{underReview}</div>
          <div className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>Pending review</div>
        </div>

        {/* Rejected */}
        <div 
          onClick={() => onNavigate('rejected')}
          className={`p-5 rounded-2xl border space-y-1 transition cursor-pointer ${
            isLight
              ? 'bg-white border-slate-200 hover:border-rose-300 shadow-xs'
              : 'bg-slate-900 border-slate-800 hover:border-rose-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-500">Rejected</span>
            <XCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black text-rose-500">{rejected}</div>
          <div className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>Missing core criteria</div>
        </div>

      </div>

      {/* Recent Candidates or Empty State */}
      {total > 0 ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className={`text-base font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Recent Candidate Screenings
              </h3>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Latest applicants evaluated against active job descriptions
              </p>
            </div>
            <button
              onClick={() => onNavigate('candidates')}
              className="text-xs font-semibold text-indigo-500 hover:text-indigo-400 flex items-center gap-1 cursor-pointer"
            >
              <span>View All ({total})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {candidates
              .slice()
              .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
              .slice(0, 6)
              .map(candidate => (
                <div
                  key={candidate.id}
                  onClick={() => onViewCandidate(candidate)}
                  className={`p-4 rounded-xl border cursor-pointer transition flex flex-col justify-between gap-3 ${
                    isLight
                      ? 'bg-white border-slate-200 hover:border-indigo-400 shadow-xs hover:shadow-md'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className={`font-bold text-sm truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {candidate.name}
                      </div>
                      <div className="text-xs text-slate-400 truncate mt-0.5">
                        {candidate.jobTitle}
                      </div>
                    </div>
                    <div className={`px-2 py-0.5 rounded-lg text-xs font-black shrink-0 border ${
                      candidate.matchScore >= 75
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                        : candidate.matchScore >= 50
                        ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                        : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                    }`}>
                      {candidate.matchScore}%
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800/80">
                    <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      candidate.status === 'Shortlisted' ? 'bg-emerald-500/10 text-emerald-500' :
                      candidate.status === 'Under Review' ? 'bg-amber-500/10 text-amber-500' :
                      'bg-rose-500/10 text-rose-500'
                    }`}>
                      {candidate.status === 'Shortlisted' && <CheckCircle2 className="w-3 h-3" />}
                      {candidate.status === 'Under Review' && <Clock className="w-3 h-3" />}
                      {candidate.status === 'Rejected' && <XCircle className="w-3 h-3" />}
                      {candidate.status}
                    </span>
                    <span className="text-[11px] text-indigo-500 hover:underline font-medium">
                      View Report &rarr;
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      ) : (
        <div className={`p-8 rounded-2xl border text-center space-y-4 py-16 ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
        }`}>
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto shadow-sm">
            <UploadCloud className="w-7 h-7" />
          </div>
          
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className={`text-base font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Workspace Ready for Screening
            </h3>
            <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              You haven't uploaded resumes for {activeComp?.name || 'this company'} yet. Upload resumes to automatically rank candidates based on your required skills and job criteria.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => onNavigate('upload')}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shadow-md shadow-indigo-600/20 transition"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Candidate Resumes</span>
            </button>

            <button
              onClick={() => onNavigate('jobs')}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border cursor-pointer transition ${
                isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700' : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Configure Job Requirements</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
