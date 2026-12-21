import React from 'react';
import { Candidate, JobProfile, RecruiterStats } from '../types/index.ts';
import { useTheme } from '../context/ThemeContext.tsx';
import { 
  BarChart3, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Percent, 
  Award, 
  Layers, 
  GraduationCap, 
  Briefcase 
} from 'lucide-react';

interface AnalyticsViewProps {
  stats: RecruiterStats | null;
  candidates: Candidate[];
  jobs: JobProfile[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ stats, candidates, jobs }) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const total = candidates.length;
  const shortlisted = candidates.filter(c => c.status === 'Shortlisted').length;
  const underReview = candidates.filter(c => c.status === 'Under Review').length;
  const rejected = candidates.filter(c => c.status === 'Rejected').length;

  const avgScore = total > 0 ? Math.round(candidates.reduce((a, b) => a + b.matchScore, 0) / total) : 0;
  const avgExp = total > 0 ? (candidates.reduce((a, b) => a + b.experienceYears, 0) / total).toFixed(1) : '0';

  const eduMatchCount = candidates.filter(c => c.education[0]?.meetsRequirement).length;
  const eduMatchRate = total > 0 ? Math.round((eduMatchCount / total) * 100) : 0;

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h1 className={`text-2xl font-bold tracking-tight flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
          <BarChart3 className="w-6 h-6 text-indigo-400" />
          Recruitment & Skill Match Analytics
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Deep-dive candidate pipeline funnel, skill distribution metrics, and qualification compliance.
        </p>
      </div>

      {/* Top 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Shortlist Conversion</div>
          <div className="text-3xl font-black text-emerald-400">{total > 0 ? Math.round((shortlisted / total) * 100) : 0}%</div>
          <div className="text-[11px] text-slate-500">{shortlisted} candidates passed AI threshold</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Match Quality</div>
          <div className="text-3xl font-black text-indigo-400">{avgScore}%</div>
          <div className="text-[11px] text-slate-500">Across all evaluated applications</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Candidate Exp</div>
          <div className="text-3xl font-black text-white">{avgExp} <span className="text-sm font-normal text-slate-400">Yrs</span></div>
          <div className="text-[11px] text-slate-500">Relevant commercial software experience</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">STEM Degree Match</div>
          <div className="text-3xl font-black text-cyan-400">{eduMatchRate}%</div>
          <div className="text-[11px] text-slate-500">{eduMatchCount} candidates meet degree requirement</div>
        </div>

      </div>

      {/* Candidate Funnel */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white tracking-tight">Automated Screening Funnel</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center space-y-1">
            <span className="text-xs text-slate-400">1. Uploaded Resumes</span>
            <div className="text-2xl font-black text-white">{total}</div>
            <div className="text-[10px] text-slate-500">100% Ingested</div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/40 text-center space-y-1">
            <span className="text-xs text-emerald-400">2. Shortlisted</span>
            <div className="text-2xl font-black text-emerald-400">{shortlisted}</div>
            <div className="text-[10px] text-emerald-500">{total > 0 ? Math.round((shortlisted / total) * 100) : 0}% of pipeline</div>
          </div>

          <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-800/40 text-center space-y-1">
            <span className="text-xs text-amber-400">3. Under Review</span>
            <div className="text-2xl font-black text-amber-400">{underReview}</div>
            <div className="text-[10px] text-amber-500">{total > 0 ? Math.round((underReview / total) * 100) : 0}% of pipeline</div>
          </div>

          <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-800/40 text-center space-y-1">
            <span className="text-xs text-rose-400">4. Disqualified / Rejected</span>
            <div className="text-2xl font-black text-rose-400">{rejected}</div>
            <div className="text-[10px] text-rose-500">{total > 0 ? Math.round((rejected / total) * 100) : 0}% of pipeline</div>
          </div>
        </div>
      </div>

      {/* Breakdown per Job Role */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white tracking-tight">Performance Breakdown by Job Role</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Job Role</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Total Evaluated</th>
                <th className="py-3 px-4">Shortlisted</th>
                <th className="py-3 px-4">Under Review</th>
                <th className="py-3 px-4">Rejected</th>
                <th className="py-3 px-4">Average Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {jobs.map(job => {
                const jobCandidates = candidates.filter(c => c.jobId === job.id);
                const jobShortlisted = jobCandidates.filter(c => c.status === 'Shortlisted').length;
                const jobReview = jobCandidates.filter(c => c.status === 'Under Review').length;
                const jobRejected = jobCandidates.filter(c => c.status === 'Rejected').length;
                const jobAvg = jobCandidates.length > 0
                  ? Math.round(jobCandidates.reduce((a, b) => a + b.matchScore, 0) / jobCandidates.length)
                  : 0;

                return (
                  <tr key={job.id} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-bold text-white">{job.title}</td>
                    <td className="py-3 px-4 text-slate-400">{job.department}</td>
                    <td className="py-3 px-4 font-semibold text-slate-200">{jobCandidates.length}</td>
                    <td className="py-3 px-4 text-emerald-400 font-bold">{jobShortlisted}</td>
                    <td className="py-3 px-4 text-amber-400 font-bold">{jobReview}</td>
                    <td className="py-3 px-4 text-rose-400 font-bold">{jobRejected}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{jobAvg}%</span>
                        <div className="w-16 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${jobAvg >= 75 ? 'bg-emerald-500' : jobAvg >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`}
                            style={{ width: `${jobAvg}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
