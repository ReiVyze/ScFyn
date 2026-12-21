import React, { useState, useEffect } from 'react';
import { Candidate, CandidateStatus } from '../types/index.ts';
import { 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  Award, 
  FolderGit2, 
  FileText,
  Star,
  Check,
  ChevronRight,
  Sparkles,
  Trash2,
  Bot,
  ScanText,
  ShieldCheck,
  Gauge
} from 'lucide-react';
import { api } from '../services/api.ts';

interface CandidateDetailModalProps {
  candidate: Candidate | null;
  onClose: () => void;
  onUpdateCandidate: (updated: Candidate) => void;
  onDeleteCandidate?: (id: string) => void;
  onToast?: (message: string, type?: 'success' | 'error' | 'warning') => void;
}

export const CandidateDetailModal: React.FC<CandidateDetailModalProps> = ({
  candidate,
  onClose,
  onUpdateCandidate,
  onDeleteCandidate,
  onToast
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'agents' | 'experience' | 'projects' | 'education' | 'raw'>('overview');
  const [recruiterNotes, setRecruiterNotes] = useState(candidate?.recruiterNotes || '');
  const [savingStatus, setSavingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setRecruiterNotes(candidate?.recruiterNotes || '');
  }, [candidate]);

  if (!candidate) return null;

  const getStatusBadge = (status: CandidateStatus) => {
    switch (status) {
      case 'Shortlisted':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" /> Shortlisted
          </span>
        );
      case 'Under Review':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <AlertTriangle className="w-3.5 h-3.5" /> Under Review
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-emerald-400 border-emerald-500 bg-emerald-950/20';
    if (score >= 50) return 'text-amber-400 border-amber-500 bg-amber-950/20';
    return 'text-rose-400 border-rose-500 bg-rose-950/20';
  };

  const handleStatusChange = async (newStatus: CandidateStatus) => {
    setSavingStatus(true);
    try {
      const updated = await api.updateCandidateStatus(candidate.id, newStatus, recruiterNotes);
      onUpdateCandidate(updated);
      onToast?.('Status updated to ' + newStatus, 'success');
    } catch (err: any) {
      console.error('Failed to update status:', err);
      onToast?.('Failed to update: ' + (err.message || 'Unknown error'), 'error');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleSaveNotes = async () => {
    setSavingStatus(true);
    try {
      const updated = await api.updateCandidateStatus(candidate.id, candidate.status, recruiterNotes);
      onUpdateCandidate(updated);
      onToast?.('Recruiter notes saved', 'success');
    } catch (err: any) {
      console.error('Failed to save notes:', err);
      onToast?.('Failed to update: ' + (err.message || 'Unknown error'), 'error');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Remove this candidate from the system? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.deleteCandidate(candidate.id);
      onToast?.('Candidate removed', 'success');
      onDeleteCandidate?.(candidate.id);
      onClose();
    } catch (err: any) {
      onToast?.('Failed to delete: ' + err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header Bar */}
        <div className="p-6 bg-slate-950 border-b border-slate-800 flex items-start justify-between">
          <div className="flex items-start gap-4">
            {/* Match Score Circular Gauge */}
            <div className={`w-20 h-20 rounded-2xl border-2 flex flex-col items-center justify-center p-2 shrink-0 ${getScoreColor(candidate.matchScore)}`}>
              <span className="text-2xl font-black tracking-tight">{candidate.matchScore}%</span>
              <span className="text-[10px] uppercase font-semibold text-slate-400">Match</span>
            </div>

            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold text-white tracking-tight">{candidate.name}</h2>
                {getStatusBadge(candidate.status)}
              </div>
              <div className="text-sm font-medium text-indigo-400 mt-0.5">
                Applied for: <span className="text-slate-200 font-semibold">{candidate.jobTitle}</span>
              </div>
              
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-500" /> {candidate.email}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-500" /> {candidate.phone}
                </span>
                {candidate.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" /> {candidate.location}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-slate-500" /> {candidate.experienceYears} Years Exp
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 bg-slate-900 border-b border-slate-800 flex space-x-6 overflow-x-auto text-sm">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 font-medium border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'overview'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Explainable AI Evaluation
          </button>
          <button
            onClick={() => setActiveTab('experience')}
            className={`py-3 font-medium border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'experience'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Experience & Work History ({candidate.workHistory.length})
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`py-3 font-medium border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'projects'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Projects & Internships
          </button>
          <button
            onClick={() => setActiveTab('education')}
            className={`py-3 font-medium border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'education'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Education & Certifications
          </button>
          <button
            onClick={() => setActiveTab('agents')}
            className={`py-3 font-medium border-b-2 transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'agents'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Agent Pipeline ({candidate.agentPipeline?.length || 3})</span>
          </button>
          <button
            onClick={() => setActiveTab('raw')}
            className={`py-3 font-medium border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'raw'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Resume Text
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* TAB: MULTI-AGENT PIPELINE TRACE */}
          {activeTab === 'agents' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-800/50 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Bot className="w-4 h-4 text-indigo-400" />
                    3-Agent Resume Shortlisting Pipeline
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Each specialized agent handled a distinct stage: word-by-word scanning, skill/domain verification, and final scoring.
                  </p>
                </div>
                {typeof candidate.wordCount === 'number' && (
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-indigo-300">
                    {candidate.wordCount} words scanned
                  </span>
                )}
              </div>

              {candidate.agentPipeline && candidate.agentPipeline.length > 0 ? (
                <div className="space-y-3">
                  {candidate.agentPipeline.map((step, idx) => (
                    <div
                      key={step.agentId}
                      className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                            {step.agentId === 'scanner' && <ScanText className="w-4 h-4" />}
                            {step.agentId === 'verifier' && <ShieldCheck className="w-4 h-4 text-emerald-400" />}
                            {step.agentId === 'assessor' && <Gauge className="w-4 h-4 text-amber-400" />}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white">
                              Agent {idx + 1}: {step.agentName}
                            </div>
                            <div className="text-[11px] text-slate-400">{step.role}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold uppercase">
                            {step.status}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500">{step.durationMs}ms</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">{step.summary}</p>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {Object.entries(step.metrics).map(([k, v]) => (
                          <span
                            key={k}
                            className="px-2 py-1 rounded-md bg-slate-900 border border-slate-800 text-[11px] text-slate-300"
                          >
                            <span className="text-slate-500">{k}:</span>{' '}
                            <strong className="text-indigo-300">{String(v)}</strong>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-950/60 rounded-xl border border-slate-800">
                  Agent execution trace not available for this record.
                </div>
              )}
            </div>
          )}

          {/* TAB 1: OVERVIEW & EXPLAINABLE EVALUATION */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Executive Summary */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-2">
                  <Sparkles className="w-4 h-4" /> AI Recruiter Summary
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {candidate.executiveSummary}
                </p>
              </div>

              {/* Explainable Decision Box */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Positive selection reasons */}
                <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/40">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3">
                    <CheckCircle2 className="w-4 h-4" /> Why Shortlisted / Strengths Found
                  </div>
                  {candidate.reasons.length > 0 ? (
                    <ul className="space-y-2">
                      {candidate.reasons.map((r, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-xs text-slate-400 italic">No significant matching criteria identified.</div>
                  )}
                </div>

                {/* Missing skills / Rejection reasons */}
                <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-800/40">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-400 mb-3">
                    <AlertTriangle className="w-4 h-4" /> Gaps & Reasons for Rejection / Review
                  </div>
                  {candidate.rejectionOrReviewReasons.length > 0 ? (
                    <ul className="space-y-2">
                      {candidate.rejectionOrReviewReasons.map((r, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                          <X className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-xs text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Zero critical deficiencies detected. Meets all required benchmarks.
                    </div>
                  )}
                </div>

              </div>

              {/* Skill Comparison Badges */}
              <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Detailed Skill Requirements Analysis
                </div>

                {/* Matching Required Skills */}
                <div>
                  <div className="text-xs font-semibold text-emerald-400 mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Matching Required Skills ({candidate.matchingRequiredSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.matchingRequiredSkills.map((s, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                        <Check className="w-3 h-3" /> {s}
                      </span>
                    ))}
                    {candidate.matchingRequiredSkills.length === 0 && (
                      <span className="text-xs text-slate-500">None matched</span>
                    )}
                  </div>
                </div>

                {/* Missing Required Skills */}
                <div>
                  <div className="text-xs font-semibold text-rose-400 mb-2 flex items-center gap-1.5">
                    <XCircle className="w-3.5 h-3.5" /> Missing Required Skills ({candidate.missingRequiredSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.missingRequiredSkills.map((s, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-md text-xs font-medium bg-rose-500/10 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                        <X className="w-3 h-3" /> {s}
                      </span>
                    ))}
                    {candidate.missingRequiredSkills.length === 0 && (
                      <span className="text-xs text-emerald-400">No missing required skills! Complete coverage.</span>
                    )}
                  </div>
                </div>

                {/* Preferred Skills */}
                <div>
                  <div className="text-xs font-semibold text-indigo-400 mb-2 flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5" /> Matching Preferred Bonus Skills ({candidate.matchingPreferredSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.matchingPreferredSkills.map((s, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-indigo-400/40" /> {s}
                      </span>
                    ))}
                    {candidate.matchingPreferredSkills.length === 0 && (
                      <span className="text-xs text-slate-500">No bonus preferred skills found</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Score Breakdown Progress Bars */}
              <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Factor Score Breakdown (Weighted 0–100%)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: 'Required Skills Match (40% wt)', val: candidate.scoreBreakdown.requiredSkillsScore },
                    { label: 'Preferred Skills Match (15% wt)', val: candidate.scoreBreakdown.preferredSkillsScore },
                    { label: 'Experience Depth (15% wt)', val: candidate.scoreBreakdown.experienceScore },
                    { label: 'Education Benchmark (15% wt)', val: candidate.scoreBreakdown.educationScore },
                    { label: 'Projects & Practical Scope (15% wt)', val: candidate.scoreBreakdown.projectQualityScore },
                    { label: 'Semantic Description Similarity', val: candidate.scoreBreakdown.semanticRelevanceScore },
                  ].map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">{item.label}</span>
                        <span className="text-white font-semibold">{item.val}%</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            item.val >= 75 ? 'bg-emerald-500' : item.val >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(5, item.val))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: WORK EXPERIENCE */}
          {activeTab === 'experience' && (
            <div className="space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Work Experience History ({candidate.experienceYears} Years Total)
              </div>
              {candidate.workHistory.map((w, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">{w.role}</h4>
                      <p className="text-xs text-indigo-400 font-medium">{w.company}</p>
                    </div>
                    <span className="text-xs text-slate-400 bg-slate-800 px-2.5 py-1 rounded-md">
                      {w.duration}
                    </span>
                  </div>
                  {w.highlights && w.highlights.length > 0 && (
                    <ul className="list-disc list-inside space-y-1 text-xs text-slate-300 pt-1">
                      {w.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
              {candidate.workHistory.length === 0 && (
                <div className="p-6 text-center text-slate-500 text-sm">
                  No explicit full-time work experience extracted from this resume.
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PROJECTS & INTERNSHIPS */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              {/* Projects */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <FolderGit2 className="w-4 h-4 text-indigo-400" /> Technical Projects ({candidate.projects.length})
                </div>
                {candidate.projects.map((p, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                    <h4 className="text-sm font-bold text-white">{p.title}</h4>
                    <p className="text-xs text-slate-300">{p.description}</p>
                    {p.techStack && p.techStack.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {p.techStack.map((t, i) => (
                          <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {candidate.projects.length === 0 && (
                  <div className="p-4 text-center text-slate-500 text-xs">No technical projects detected.</div>
                )}
              </div>

              {/* Internships */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-emerald-400" /> Internships ({candidate.internships.length})
                </div>
                {candidate.internships.map((intern, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-white">{intern.role} – {intern.company}</span>
                      <span className="text-slate-400">{intern.duration}</span>
                    </div>
                    <p className="text-xs text-slate-300">{intern.description}</p>
                  </div>
                ))}
                {candidate.internships.length === 0 && (
                  <div className="p-4 text-center text-slate-500 text-xs">No internship records extracted.</div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: EDUCATION & CERTIFICATIONS */}
          {activeTab === 'education' && (
            <div className="space-y-6">
              {/* Education */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-indigo-400" /> Academic Qualifications
                </div>
                {candidate.education.map((edu, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">{edu.degree}</h4>
                      <p className="text-xs text-indigo-400 font-medium">{edu.institution}</p>
                      {edu.grade && <p className="text-xs text-slate-400 mt-1">Score / GPA: {edu.grade}</p>}
                    </div>
                    <div>
                      {edu.meetsRequirement ? (
                        <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Meets Requirement
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                          <X className="w-3 h-3" /> Benchmark Mismatch
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Certifications */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-400" /> Industry Certifications ({candidate.certifications.length})
                </div>
                {candidate.certifications.map((c, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-xs text-slate-200 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>{c}</span>
                  </div>
                ))}
                {candidate.certifications.length === 0 && (
                  <div className="p-4 text-center text-slate-500 text-xs">No certifications recorded.</div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: RAW RESUME */}
          {activeTab === 'raw' && (
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-slate-400" /> Raw Extracted Text ({candidate.fileName})
              </div>
              <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 font-mono whitespace-pre-wrap max-h-96 overflow-y-auto leading-relaxed">
                {candidate.rawText || 'No raw text available.'}
              </pre>
            </div>
          )}

          {/* Recruiter Notes & Manual Override */}
          <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Recruiter Decision & Internal Notes
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Override Status:</span>
                <button
                  onClick={() => handleStatusChange('Shortlisted')}
                  disabled={savingStatus}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    candidate.status === 'Shortlisted'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-emerald-950/60 hover:text-emerald-400'
                  }`}
                >
                  Shortlist
                </button>
                <button
                  onClick={() => handleStatusChange('Under Review')}
                  disabled={savingStatus}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    candidate.status === 'Under Review'
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-amber-950/60 hover:text-amber-400'
                  }`}
                >
                  Review
                </button>
                <button
                  onClick={() => handleStatusChange('Rejected')}
                  disabled={savingStatus}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    candidate.status === 'Rejected'
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-rose-950/60 hover:text-rose-400'
                  }`}
                >
                  Reject
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={recruiterNotes}
                onChange={e => setRecruiterNotes(e.target.value)}
                placeholder="Add private recruiter notes (e.g. Scheduled technical round, follow up on AWS)..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
              />
              <button
                onClick={handleSaveNotes}
                disabled={savingStatus}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-xs text-slate-500">
              ID: <span className="font-mono text-slate-400">{candidate.id.slice(0, 12)}...</span> | {new Date(candidate.uploadedAt).toLocaleDateString()}
            </div>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="px-3 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 text-rose-400 hover:text-rose-300 border border-rose-800/40 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {deleting ? 'Removing...' : 'Remove Candidate'}
            </button>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
          >
            Close Details
          </button>
        </div>

      </div>
    </div>
  );
};
