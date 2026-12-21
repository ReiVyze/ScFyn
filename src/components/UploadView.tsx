import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import type { JobProfile, Candidate } from '../types/index.ts';
import { api } from '../services/api.ts';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  FolderArchive,
  RefreshCw,
  Eye,
  Check,
  ShieldCheck,
  Building2
} from 'lucide-react';

interface UploadViewProps {
  jobs: JobProfile[];
  onUploadComplete: () => void;
  onViewCandidate: (candidate: Candidate) => void;
  initialJobId?: string | null;
  onToast?: (message: string, type?: 'success' | 'error' | 'warning') => void;
}

export const UploadView: React.FC<UploadViewProps> = ({
  jobs,
  onUploadComplete,
  onViewCandidate,
  initialJobId,
  onToast
}) => {
  const { company, companies, activeCompanyId, switchCompany } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [selectedJobId, setSelectedJobId] = useState<string>(initialJobId || jobs[0]?.id || '');
  const activeJob = jobs.find(j => j.id === selectedJobId) || jobs[0];

  useEffect(() => {
    if (initialJobId && jobs.some(j => j.id === initialJobId)) {
      setSelectedJobId(initialJobId);
    } else if (jobs.length > 0 && !jobs.some(j => j.id === selectedJobId)) {
      setSelectedJobId(jobs[0].id);
    }
  }, [initialJobId, jobs, selectedJobId]);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState<string>('');
  const [recentBatch, setRecentBatch] = useState<Candidate[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const filterValidResumes = (fileList: FileList) => {
    return Array.from(fileList).filter(f => {
      const ext = f.name.split('.').pop()?.toLowerCase();
      return ['pdf', 'docx', 'txt', 'zip'].includes(ext || '');
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newFiles = filterValidResumes(e.dataTransfer.files);
      if (newFiles.length === 0) {
        onToast?.('Only PDF, DOCX, TXT, or ZIP resume files are accepted.', 'warning');
        return;
      }
      setSelectedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = filterValidResumes(e.target.files);
      if (newFiles.length === 0) {
        onToast?.('Only PDF, DOCX, TXT, or ZIP resume files are accepted.', 'warning');
        return;
      }
      setSelectedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUploadSubmit = async () => {
    if (selectedFiles.length === 0 || !activeJob) return;

    setUploading(true);
    setErrorMsg(null);
    setUploadStage('Extracting text from uploaded resumes...');

    try {
      const formData = new FormData();
      formData.append('jobId', activeJob.id);

      selectedFiles.forEach(file => {
        formData.append('resumes', file);
      });

      setUploadStage(`Evaluating domain fit & skills for ${activeJob.department} — ${activeJob.title}...`);
      const res = await api.uploadResumes(formData);

      setUploadStage('Finalizing explainable shortlisting rankings...');
      setRecentBatch(res.candidates);
      setSelectedFiles([]);
      onUploadComplete();
      onToast?.(`${res.candidates.length} resume(s) evaluated successfully`, 'success');
    } catch (err: any) {
      console.error('Upload error:', err);
      const uploadErr = err.message || 'Failed to upload and analyze resumes.';
      setErrorMsg(uploadErr);
      onToast?.(uploadErr, 'error');
    } finally {
      setUploading(false);
      setUploadStage('');
    }
  };

  return (
    <div className="space-y-6">

      {/* Top Header */}
      <div>
        <h1 className={`text-2xl font-bold tracking-tight flex items-center gap-2.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
          <UploadCloud className="w-7 h-7 text-indigo-400" />
          Resume Ingestion & AI Shortlisting
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Upload candidate resumes (PDF, DOCX, TXT, or ZIP). The AI evaluates each resume strictly against the selected company, department, and role skills.
        </p>
      </div>

      {/* Company & Department Job Selector */}
      <div className={`p-5 rounded-2xl border space-y-4 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              1. Target Company
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <select
                value={activeCompanyId}
                onChange={e => switchCompany(e.target.value)}
                className={`w-full border rounded-xl pl-10 pr-4 py-2.5 text-sm font-semibold focus:outline-hidden focus:border-indigo-500 ${
                  isLight ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-slate-800 border-slate-700 text-white'
                }`}
              >
                {companies.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.industry})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              2. Department & Job Role
            </label>
            <select
              value={activeJob?.id || ''}
              onChange={e => setSelectedJobId(e.target.value)}
              disabled={jobs.length === 0}
              className={`w-full border rounded-xl px-4 py-2.5 text-sm font-semibold focus:outline-hidden focus:border-indigo-500 ${
                isLight ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-slate-800 border-slate-700 text-white'
              }`}
            >
              {jobs.length === 0 ? (
                <option value="">No department jobs configured for {company?.name}</option>
              ) : (
                jobs.map(j => (
                  <option key={j.id} value={j.id}>
                    [{j.department}] {j.title}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {/* Selected Job Requirement Preview Banner */}
        {activeJob && (
          <div className={`p-4 rounded-xl border space-y-3 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800/80'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 font-semibold">
                  {activeJob.department}
                </span>
                <span className={`font-bold text-sm ${isLight ? 'text-slate-900' : 'text-white'}`}>{activeJob.title}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-slate-400">
                <span>Experience: <strong className={isLight ? 'text-slate-800' : 'text-slate-200'}>{activeJob.requiredExperience}</strong></span>
                <span>•</span>
                <span>Education: <strong className={isLight ? 'text-slate-800' : 'text-slate-200'}>{activeJob.education}</strong></span>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs pt-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-slate-400 font-medium">Required Skills:</span>
                {activeJob.requiredSkills.map((s, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-medium">
                    {s}
                  </span>
                ))}
              </div>

              {activeJob.preferredSkills.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-slate-400 font-medium">Preferred Skills:</span>
                  {activeJob.preferredSkills.map((s, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Main Upload Area & Scoring Rubric */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Drag & Drop Box (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition flex flex-col items-center justify-center min-h-[260px] ${
              isDragging
                ? 'border-indigo-500 bg-indigo-500/10'
                : isLight
                ? 'border-slate-300 bg-white hover:border-indigo-400'
                : 'border-slate-700 bg-slate-900/50 hover:bg-slate-900 hover:border-slate-600'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.docx,.txt,.zip,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,application/zip"
              className="hidden"
              onChange={handleFileChange}
            />

            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 shadow-lg shadow-indigo-500/10">
              <UploadCloud className="w-8 h-8" />
            </div>

            <h3 className={`text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Drop Resumes here, or <span className="text-indigo-500 underline">browse files</span>
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mt-1">
              Accepts resumes only: <strong className={isLight ? 'text-slate-700' : 'text-slate-200'}>PDF, DOCX, TXT, and ZIP</strong> batches (up to 20 files).
            </p>

            <div className="flex items-center gap-2 mt-4 text-[11px] text-slate-500">
              <span className={`px-2 py-0.5 rounded ${isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-800 text-slate-300'}`}>PDF</span>
              <span className={`px-2 py-0.5 rounded ${isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-800 text-slate-300'}`}>DOCX</span>
              <span className={`px-2 py-0.5 rounded ${isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-800 text-slate-300'}`}>TXT</span>
              <span className={`px-2 py-0.5 rounded ${isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-800 text-slate-300'}`}>ZIP Batch</span>
            </div>
          </div>

          {/* Selected Files Queue */}
          {selectedFiles.length > 0 && (
            <div className={`p-4 rounded-xl border space-y-3 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Selected Resumes ({selectedFiles.length})</span>
                <button
                  onClick={() => setSelectedFiles([])}
                  className="text-rose-400 hover:text-rose-300 normal-case font-normal text-xs cursor-pointer"
                >
                  Clear all
                </button>
              </div>

              <div className="max-h-48 overflow-y-auto space-y-2">
                {selectedFiles.map((file, idx) => (
                  <div key={idx} className={`flex items-center justify-between p-2 rounded-lg border text-xs ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                    <div className={`flex items-center gap-2 truncate max-w-md ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                      {file.name.endsWith('.zip') ? (
                        <FolderArchive className="w-4 h-4 text-amber-400 shrink-0" />
                      ) : (
                        <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                      )}
                      <span className="truncate">{file.name}</span>
                      <span className="text-[10px] text-slate-500">({(file.size / 1024).toFixed(1)} KB)</span>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                      className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={handleUploadSubmit}
                disabled={uploading || !activeJob}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900/50 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {uploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Analyzing Resumes...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Shortlist & Rank {selectedFiles.length} Resume{selectedFiles.length > 1 ? 's' : ''}</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Progress / Status banner */}
          {uploading && (
            <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-800/60 animate-pulse flex items-center gap-3">
              <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin shrink-0" />
              <div>
                <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  AI Shortlisting Engine Running
                </div>
                <div className="text-xs text-slate-300 mt-0.5">{uploadStage}</div>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-xs text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Department-Aware AI Rubric Card (1 col) */}
        <div className={`p-6 rounded-2xl border flex flex-col justify-between space-y-4 ${
          isLight
            ? 'bg-gradient-to-br from-white to-indigo-50/50 border-slate-200'
            : 'bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border-slate-800'
        }`}>
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
              <ShieldCheck className="w-3.5 h-3.5" /> Department-Aware AI
            </div>

            <h3 className={`text-lg font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              How Shortlisting Works
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every resume is checked for <strong className={isLight ? 'text-slate-800' : 'text-slate-200'}>department alignment</strong> first—an HR resume will be flagged and rejected if evaluated for a Software Developer role, and vice versa.
            </p>

            <div className="space-y-2 pt-2 text-xs">
              <div className={`p-2.5 rounded-lg border flex items-center justify-between ${isLight ? 'bg-white border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
                <span className={isLight ? 'text-slate-700 font-medium' : 'text-slate-300 font-medium'}>Required Core Skills</span>
                <span className="font-bold text-indigo-400">45%</span>
              </div>
              <div className={`p-2.5 rounded-lg border flex items-center justify-between ${isLight ? 'bg-white border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
                <span className={isLight ? 'text-slate-700 font-medium' : 'text-slate-300 font-medium'}>Preferred Bonus Skills</span>
                <span className="font-bold text-indigo-400">15%</span>
              </div>
              <div className={`p-2.5 rounded-lg border flex items-center justify-between ${isLight ? 'bg-white border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
                <span className={isLight ? 'text-slate-700 font-medium' : 'text-slate-300 font-medium'}>Relevant Experience</span>
                <span className="font-bold text-indigo-400">15%</span>
              </div>
              <div className={`p-2.5 rounded-lg border flex items-center justify-between ${isLight ? 'bg-white border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
                <span className={isLight ? 'text-slate-700 font-medium' : 'text-slate-300 font-medium'}>Education & Credentials</span>
                <span className="font-bold text-indigo-400">15%</span>
              </div>
              <div className={`p-2.5 rounded-lg border flex items-center justify-between ${isLight ? 'bg-white border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
                <span className={isLight ? 'text-slate-700 font-medium' : 'text-slate-300 font-medium'}>Projects & Deliverables</span>
                <span className="font-bold text-indigo-400">10%</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/40 text-[11px] text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span className="text-emerald-400 font-semibold">Shortlisted</span>
              <span>≥ 75% & Domain Match</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-400 font-semibold">Under Review</span>
              <span>50% – 74%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-rose-400 font-semibold">Rejected</span>
              <span>&lt; 50% or Domain Mismatch</span>
            </div>
          </div>
        </div>

      </div>

      {/* Immediate Evaluation Results Feed */}
      {recentBatch.length > 0 && (
        <div className={`p-6 rounded-2xl border space-y-4 animate-in fade-in duration-200 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className={`text-lg font-bold flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                Evaluation Complete: {recentBatch.length} Resume{recentBatch.length > 1 ? 's' : ''} Ranked
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Every candidate has been ranked with explainable match scores, detected domain, and skill gaps.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {recentBatch.map(candidate => (
              <div
                key={candidate.id}
                className={`p-4 rounded-xl border transition flex flex-col justify-between space-y-3 ${
                  isLight ? 'bg-slate-50 border-slate-200 hover:border-slate-300' : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className={`font-bold text-base ${isLight ? 'text-slate-900' : 'text-white'}`}>{candidate.name}</h4>
                      <p className="text-xs text-slate-400">{candidate.email}</p>
                      {candidate.detectedDomain && (
                        <p className="text-[11px] text-indigo-400 mt-0.5">Detected: {candidate.detectedDomain}</p>
                      )}
                    </div>

                    <div className={`px-2.5 py-1 rounded-lg font-black text-sm border ${
                      candidate.matchScore >= 75
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : candidate.matchScore >= 50
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    }`}>
                      {candidate.matchScore}%
                    </div>
                  </div>

                  <div className="mt-2">
                    <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      candidate.status === 'Shortlisted'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : candidate.status === 'Under Review'
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {candidate.status === 'Shortlisted' && <CheckCircle2 className="w-3 h-3" />}
                      {candidate.status === 'Under Review' && <AlertTriangle className="w-3 h-3" />}
                      {candidate.status === 'Rejected' && <XCircle className="w-3 h-3" />}
                      {candidate.status}
                    </span>
                  </div>

                  <div className="mt-3 text-xs space-y-1">
                    {candidate.reasons.slice(0, 2).map((r, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-emerald-400 text-[11px]">
                        <Check className="w-3 h-3 shrink-0 mt-0.5" />
                        <span className="truncate">{r}</span>
                      </div>
                    ))}
                    {candidate.rejectionOrReviewReasons.slice(0, 1).map((r, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-rose-400 text-[11px]">
                        <XCircle className="w-3 h-3 shrink-0 mt-0.5" />
                        <span className="truncate">{r}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => onViewCandidate(candidate)}
                  className={`w-full py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    isLight ? 'bg-slate-200 hover:bg-slate-300 text-slate-800' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Detailed Evaluation</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
