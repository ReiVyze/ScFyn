import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { JobProfile, Candidate } from '../types/index.ts';
import { api } from '../services/api.ts';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Sparkles, 
  Briefcase, 
  FileCheck, 
  ArrowRight, 
  Layers, 
  FolderArchive,
  RefreshCw,
  Eye,
  Check
} from 'lucide-react';

interface UploadViewProps {
  jobs: JobProfile[];
  onUploadComplete: () => void;
  onViewCandidate: (candidate: Candidate) => void;
  initialJobId?: string | null;
  onToast?: (message: string, type?: 'success' | 'error' | 'warning') => void;
}

export const UploadView: React.FC<UploadViewProps> = ({ jobs, onUploadComplete, onViewCandidate, initialJobId, onToast }) => {
  const { user, company, companies, activeCompanyId, switchCompany } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  
  // Selected Job - use initialJobId if provided, otherwise default to first job
  const [selectedJobId, setSelectedJobId] = useState<string>(initialJobId || jobs[0]?.id || '');
  const activeJob = jobs.find(j => j.id === selectedJobId) || jobs[0];

  useEffect(() => {
    if (initialJobId) {
      setSelectedJobId(initialJobId);
    }
  }, [initialJobId]);

  // Files
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Status & Progress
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

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newFiles = Array.from(e.dataTransfer.files).filter(f => {
        const ext = f.name.split('.').pop()?.toLowerCase();
        return ['pdf', 'docx', 'txt', 'zip'].includes(ext || '');
      });
      setSelectedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).filter(f => {
        const ext = f.name.split('.').pop()?.toLowerCase();
        return ['pdf', 'docx', 'txt', 'zip'].includes(ext || '');
      });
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
    setUploadStage('Reading resumes & extracting document text...');

    try {
      const formData = new FormData();
      formData.append('jobId', activeJob.id);
      formData.append('companyId', activeJob.companyId);

      selectedFiles.forEach(file => {
        formData.append('resumes', file);
      });

      setUploadStage('Performing AI / NLP semantic match against job requirements...');
      const res = await api.uploadResumes(formData);

      setUploadStage('Finalizing explainable candidate rankings...');
      setRecentBatch(res.candidates);
      setSelectedFiles([]);
      onUploadComplete();
      onToast?.(`${res.candidates.length} resumes analyzed successfully`, 'success');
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

  const handleLoadSampleBatch = async () => {
    if (!activeJob) return;

    setUploading(true);
    setErrorMsg(null);
    setUploadStage('Loading 6 benchmark applicant profiles (Senior, mid-level, junior, and mismatched candidate profiles)...');

    try {
      const res = await api.loadSampleResumes(activeJob.id);
      setRecentBatch(res.candidates);
      onUploadComplete();
      onToast?.(`${res.candidates.length} sample profiles evaluated`, 'success');
    } catch (err: any) {
      console.error('Sample loading error:', err);
      setErrorMsg(err.message || 'Failed to analyze sample resumes.');
      onToast?.(err.message || 'Failed to analyze sample resumes.', 'error');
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
          Resume Upload & Automated Shortlisting
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Upload individual or batch candidate resumes (PDF, DOCX, TXT, or ZIP). The system automatically evaluates candidates against your company's job requirements.
        </p>
      </div>

      {/* Target Job Configuration Selection */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Select Company & Target Job Role
            </label>
            <p className="text-xs text-slate-500">
              Evaluations strictly compare candidate profiles to this specific job configuration.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedJobId}
              onChange={e => setSelectedJobId(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-sm font-semibold text-white focus:outline-hidden focus:border-indigo-500"
            >
              {jobs.map(j => (
                <option key={j.id} value={j.id}>
                  {j.title} ({j.department})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected Job Requirement Preview Banner */}
        {activeJob && (
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-white text-sm">{activeJob.title}</span>
              <div className="flex items-center gap-3 text-slate-400">
                <span>Experience: <strong className="text-slate-200">{activeJob.requiredExperience}</strong></span>
                <span>•</span>
                <span>Education: <strong className="text-slate-200">{activeJob.education}</strong></span>
                <span>•</span>
                <span>Location: <strong className="text-slate-200">{activeJob.location}</strong></span>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs pt-1">
              {/* Required Skills */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-slate-400 font-medium">Required Core Skills:</span>
                {activeJob.requiredSkills.map((s, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                    {s}
                  </span>
                ))}
              </div>

              {/* Preferred Skills */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-slate-400 font-medium">Preferred Skills:</span>
                {activeJob.preferredSkills.map((s, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Upload Area & 1-Click Sample Testing */}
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

            <h3 className="text-base font-bold text-white">
              Drag & Drop Resumes here, or <span className="text-indigo-400 underline">browse files</span>
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mt-1">
              Supports <strong className="text-slate-200">PDF, DOCX, TXT, and ZIP</strong> archives containing multiple resumes.
            </p>

            <div className="flex items-center gap-2 mt-4 text-[11px] text-slate-500">
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">PDF</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">DOCX</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">TXT</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">ZIP (Batch Archive)</span>
            </div>
          </div>

          {/* Selected Files Queue */}
          {selectedFiles.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Selected Files Queue ({selectedFiles.length})</span>
                <button
                  onClick={() => setSelectedFiles([])}
                  className="text-rose-400 hover:text-rose-300 normal-case font-normal text-xs cursor-pointer"
                >
                  Clear all
                </button>
              </div>

              <div className="max-h-48 overflow-y-auto space-y-2">
                {selectedFiles.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                    <div className="flex items-center gap-2 text-slate-200 truncate max-w-md">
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
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={handleUploadSubmit}
                disabled={uploading}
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
                    <span>Analyze & Rank {selectedFiles.length} Resumes</span>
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
                  AI Evaluation Engine in Progress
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

        {/* 1-Click Instant Evaluation Showcase (1 col) */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 flex flex-col justify-between space-y-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Instant Demonstration
            </div>
            
            <h3 className="text-lg font-bold text-white">
              Test with 6 Benchmark Profiles
            </h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Don't have resumes on hand? Click below to immediately load and evaluate 6 benchmark candidate profiles against <strong className="text-slate-200">{activeJob?.title}</strong>:
            </p>

            <div className="mt-4 space-y-2 text-xs">
              <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <span className="font-semibold text-slate-200">Applicant Profile #101</span>
                <span className="text-[11px] text-emerald-400 font-semibold">Shortlist (88%)</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <span className="font-semibold text-slate-200">Applicant Profile #102</span>
                <span className="text-[11px] text-emerald-400 font-semibold">Top Shortlist (95%)</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <span className="font-semibold text-slate-200">Applicant Profile #103</span>
                <span className="text-[11px] text-amber-400 font-semibold">Review (64%)</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <span className="font-semibold text-slate-200">Applicant Profile #105</span>
                <span className="text-[11px] text-emerald-400 font-semibold">Shortlist (84%)</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <span className="font-semibold text-slate-200">Applicant Profiles #104 & #106</span>
                <span className="text-[11px] text-rose-400 font-semibold">Rejected (Gaps)</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLoadSampleBatch}
            disabled={uploading}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-950 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-600/20 transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Load & Evaluate Sample Resumes</span>
          </button>
        </div>

      </div>

      {/* Immediate Evaluation Results Feed */}
      {recentBatch.length > 0 && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                Evaluation Complete: {recentBatch.length} Candidates Analyzed
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Every candidate has been ranked with explainable match scores and verified skill gaps.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {recentBatch.map(candidate => (
              <div
                key={candidate.id}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-white text-base">{candidate.name}</h4>
                      <p className="text-xs text-slate-400">{candidate.email}</p>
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

                  {/* Status Badge */}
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

                  {/* Explainable highlight reason */}
                  <div className="mt-3 text-xs text-slate-300 space-y-1">
                    {candidate.reasons.slice(0, 2).map((r, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-emerald-300/90 text-[11px]">
                        <Check className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="truncate">{r}</span>
                      </div>
                    ))}
                    {candidate.missingRequiredSkills.length > 0 && (
                      <div className="flex items-start gap-1.5 text-rose-300/90 text-[11px]">
                        <XCircle className="w-3 h-3 text-rose-400 shrink-0 mt-0.5" />
                        <span className="truncate">Missing: {candidate.missingRequiredSkills.slice(0, 3).join(', ')}</span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => onViewCandidate(candidate)}
                  className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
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
