import React, { useState, useMemo, useEffect } from 'react';
import { Candidate, CandidateStatus, JobProfile } from '../types/index.ts';
import { useTheme } from '../context/ThemeContext.tsx';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Eye, 
  Download, 
  Briefcase, 
  Calendar,
  Sparkles,
  ChevronDown,
  UploadCloud
} from 'lucide-react';

interface CandidatesTableProps {
  candidates: Candidate[];
  jobs: JobProfile[];
  initialStatusFilter?: string;
  onViewCandidate: (candidate: Candidate) => void;
  onStatusChange?: (id: string, newStatus: CandidateStatus) => void;
}

export const CandidatesTable: React.FC<CandidatesTableProps> = ({
  candidates,
  jobs,
  initialStatusFilter = 'all',
  onViewCandidate,
  onStatusChange
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [jobFilter, setJobFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'score-desc' | 'score-asc' | 'exp-desc' | 'date-desc'>('score-desc');

  useEffect(() => {
    setStatusFilter(initialStatusFilter);
  }, [initialStatusFilter]);

  // Filtered and sorted list
  const filteredCandidates = useMemo(() => {
    let result = [...candidates];

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(c => c.status.toLowerCase() === statusFilter.toLowerCase());
    }

    // Job filter
    if (jobFilter !== 'all') {
      result = result.filter(c => c.jobId === jobFilter);
    }

    // Search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      result = result.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.skills.some(s => s.toLowerCase().includes(q)) ||
        c.jobTitle.toLowerCase().includes(q) ||
        c.reasons.some(r => r.toLowerCase().includes(q))
      );
    }

    // Sorting
    if (sortBy === 'score-desc') {
      result.sort((a, b) => b.matchScore - a.matchScore);
    } else if (sortBy === 'score-asc') {
      result.sort((a, b) => a.matchScore - b.matchScore);
    } else if (sortBy === 'exp-desc') {
      result.sort((a, b) => b.experienceYears - a.experienceYears);
    } else if (sortBy === 'date-desc') {
      result.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
    }

    return result;
  }, [candidates, statusFilter, jobFilter, searchTerm, sortBy]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'Job Role', 'Match Score', 'Status', 'Experience (Yrs)', 'Matching Skills', 'Missing Skills'];
    const rows = filteredCandidates.map(c => [
      `"${c.name}"`,
      `"${c.email}"`,
      `"${c.phone}"`,
      `"${c.jobTitle}"`,
      `"${c.matchScore}%"`,
      `"${c.status}"`,
      `"${c.experienceYears}"`,
      `"${c.matchingRequiredSkills.join('; ')}"`,
      `"${c.missingRequiredSkills.join('; ')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `shortlisted_candidates_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status: CandidateStatus) => {
    switch (status) {
      case 'Shortlisted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3 h-3" /> Shortlisted
          </span>
        );
      case 'Under Review':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-3 h-3" /> Under Review
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Search and Filters Bar */}
      <div className={`p-4 rounded-2xl border space-y-3 transition-colors ${
        isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900 border-slate-800'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search candidate name, email, skills (e.g. Java, Python, SQL)..."
              className={`w-full border rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-hidden transition ${
                isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400 focus:bg-white focus:border-indigo-500'
                  : 'bg-slate-950 border-slate-700/80 text-slate-200 placeholder-slate-500 focus:border-indigo-500'
              }`}
            />
          </div>

          {/* Job Filter */}
          <div className="flex items-center gap-2">
            <select
              value={jobFilter}
              onChange={e => setJobFilter(e.target.value)}
              className={`border rounded-xl px-3 py-2 text-xs font-medium focus:outline-hidden transition ${
                isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-800 focus:bg-white focus:border-indigo-500'
                  : 'bg-slate-950 border-slate-700/80 text-slate-200 focus:border-indigo-500'
              }`}
            >
              <option value="all">All Job Roles ({jobs.length})</option>
              {jobs.map(j => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>

            {/* Sort Filter */}
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className={`border rounded-xl px-3 py-2 text-xs font-medium focus:outline-hidden transition ${
                isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-800 focus:bg-white focus:border-indigo-500'
                  : 'bg-slate-950 border-slate-700/80 text-slate-200 focus:border-indigo-500'
              }`}
            >
              <option value="score-desc">Highest Match Score</option>
              <option value="score-asc">Lowest Match Score</option>
              <option value="exp-desc">Most Experience</option>
              <option value="date-desc">Recently Uploaded</option>
            </select>

            {/* Export Button */}
            <button
              onClick={handleExportCSV}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                  : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
              }`}
              title="Export Candidates to CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>

        </div>

        {/* Status Filter Tabs */}
        <div className={`flex items-center justify-between pt-2 border-t ${
          isLight ? 'border-slate-100' : 'border-slate-800/80'
        }`}>
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              All Candidates ({candidates.length})
            </button>
            <button
              onClick={() => setStatusFilter('shortlisted')}
              className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                statusFilter === 'shortlisted'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              Shortlisted ({candidates.filter(c => c.status === 'Shortlisted').length})
            </button>
            <button
              onClick={() => setStatusFilter('under review')}
              className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                statusFilter === 'under review'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              Under Review ({candidates.filter(c => c.status === 'Under Review').length})
            </button>
            <button
              onClick={() => setStatusFilter('rejected')}
              className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                statusFilter === 'rejected'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              Rejected ({candidates.filter(c => c.status === 'Rejected').length})
            </button>
          </div>

          <span className={`text-xs hidden sm:block ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
            Showing {filteredCandidates.length} of {candidates.length} candidates
          </span>
        </div>
      </div>

      {/* Main Table */}
      <div className={`border rounded-2xl overflow-hidden transition-colors ${
        isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900 border-slate-800 shadow-xl'
      }`}>
        <div className="overflow-x-auto">
          <table className={`w-full text-left text-sm ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
            <thead className={`text-xs font-bold uppercase tracking-wider border-b ${
              isLight ? 'bg-slate-50 text-slate-500 border-slate-200' : 'bg-slate-950 text-slate-400 border-slate-800'
            }`}>
              <tr>
                <th className="py-3.5 px-4">Candidate Profile</th>
                <th className="py-3.5 px-4">Target Job</th>
                <th className="py-3.5 px-4">Match Score</th>
                <th className="py-3.5 px-4">Skills Coverage</th>
                <th className="py-3.5 px-4">Experience</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Evaluation</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isLight ? 'divide-slate-100' : 'divide-slate-800/80'}`}>
              {filteredCandidates.map(candidate => (
                <tr
                  key={candidate.id}
                  onClick={() => onViewCandidate(candidate)}
                  className={`transition cursor-pointer group ${
                    isLight ? 'hover:bg-slate-50' : 'hover:bg-slate-800/40'
                  }`}
                >
                  
                  {/* Candidate Name & Contact */}
                  <td className="py-4 px-4">
                    <div className={`font-bold transition text-sm ${
                      isLight ? 'text-slate-900 group-hover:text-indigo-600' : 'text-white group-hover:text-indigo-400'
                    }`}>
                      {candidate.name}
                    </div>
                    <div className={`text-xs mt-0.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{candidate.email}</div>
                    <div className="text-[11px] text-slate-400">{candidate.location || 'Remote'}</div>
                  </td>

                  {/* Target Job */}
                  <td className="py-4 px-4">
                    <span className={`text-xs font-semibold block truncate max-w-[160px] ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                      {candidate.jobTitle}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {candidate.fileName}
                    </span>
                  </td>

                  {/* Match Score with Progress Bar */}
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className={`text-base font-black ${
                        candidate.matchScore >= 75
                          ? 'text-emerald-400'
                          : candidate.matchScore >= 50
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      }`}>
                        {candidate.matchScore}%
                      </div>
                      <div className="w-16 bg-slate-800 rounded-full h-2 overflow-hidden hidden sm:block">
                        <div
                          className={`h-full rounded-full ${
                            candidate.matchScore >= 75
                              ? 'bg-emerald-500'
                              : candidate.matchScore >= 50
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${candidate.matchScore}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Skills Coverage */}
                  <td className="py-4 px-4">
                    <div className="flex flex-wrap gap-1 max-w-[220px]">
                      {candidate.matchingRequiredSkills.slice(0, 3).map((s, i) => (
                        <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                          {s}
                        </span>
                      ))}
                      {candidate.matchingRequiredSkills.length > 3 && (
                        <span className="text-[10px] text-slate-500 self-center">
                          +{candidate.matchingRequiredSkills.length - 3} more
                        </span>
                      )}
                      {candidate.missingRequiredSkills.length > 0 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-medium">
                          -{candidate.missingRequiredSkills.length} missing
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Experience */}
                  <td className="py-4 px-4">
                    <span className="text-xs font-semibold text-slate-200">
                      {candidate.experienceYears} Years
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      {candidate.education[0]?.degree?.split(' ')[0] || 'Graduated'}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1.5">
                      {getStatusBadge(candidate.status)}
                    </div>
                  </td>

                  {/* Action */}
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewCandidate(candidate);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 hover:border-transparent text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {candidates.length === 0 ? (
          <div className="py-16 text-center space-y-3 px-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
              <UploadCloud className="w-7 h-7" />
            </div>
            <h3 className={`text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>No resumes uploaded yet</h3>
            <p className={`text-xs max-w-md mx-auto leading-relaxed ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              You haven't uploaded any resumes for this company yet. Go to <strong className={isLight ? 'text-slate-800' : 'text-slate-200'}>Upload Resumes</strong> to upload candidate documents (PDF, DOCX, TXT, or ZIP) or test with 1-click benchmark profiles.
            </p>
          </div>
        ) : filteredCandidates.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <AlertTriangle className="w-8 h-8 text-slate-400 mx-auto" />
            <p className={`text-sm font-medium ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>No candidates match your current filter criteria.</p>
            <button
              onClick={() => { setSearchTerm(''); setStatusFilter('all'); setJobFilter('all'); }}
              className="text-xs text-indigo-500 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : null}
      </div>

    </div>
  );
};
