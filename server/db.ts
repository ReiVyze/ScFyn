import { INITIAL_COMPANIES, INITIAL_JOBS, INITIAL_CANDIDATES } from './initialData.ts';
import type { Company, JobProfile, Candidate, CandidateStatus, RecruiterStats } from '../src/types/index.ts';

class Database {
  private companies: Map<string, Company> = new Map();
  private jobs: Map<string, JobProfile> = new Map();
  private candidates: Map<string, Candidate> = new Map();

  constructor() {
    this.seed();
  }

  private seed() {
    INITIAL_COMPANIES.forEach(c => this.companies.set(c.id, { ...c }));
    INITIAL_JOBS.forEach(j => this.jobs.set(j.id, { ...j }));
    INITIAL_CANDIDATES.forEach(c => this.candidates.set(c.id, { ...c }));
  }

  // --- COMPANIES ---
  getCompanies(): Company[] {
    return Array.from(this.companies.values());
  }

  getCompany(id: string): Company | undefined {
    return this.companies.get(id);
  }

  createCompany(company: Omit<Company, 'id'> & { id?: string }): Company {
    const baseId = (company.id || company.name.toLowerCase().replace(/[^a-z0-9]/g, '')) || `comp-${Date.now().toString(36)}`;
    let id = baseId;
    let counter = 1;
    while (this.companies.has(id)) {
      id = `${baseId}-${counter++}`;
    }
    const newCompany: Company = {
      ...company,
      id,
      color: company.color || '#4f46e5',
      logo: company.logo || company.name.trim().slice(0, 3).toUpperCase() || 'CO'
    };
    this.companies.set(id, newCompany);
    return newCompany;
  }

  updateCompany(id: string, updates: Partial<Company>): Company | undefined {
    const existing = this.companies.get(id);
    if (!existing) return undefined;
    const updated: Company = { ...existing, ...updates, id };
    this.companies.set(id, updated);
    return updated;
  }

  deleteCompany(id: string): boolean {
    if (!this.companies.has(id)) return false;
    // Cascade delete jobs and candidates belonging to this company
    for (const [jobId, job] of this.jobs.entries()) {
      if (job.companyId === id) this.jobs.delete(jobId);
    }
    for (const [candId, cand] of this.candidates.entries()) {
      if (cand.companyId === id) this.candidates.delete(candId);
    }
    return this.companies.delete(id);
  }

  // --- JOBS / DEPARTMENTS ---
  getJobs(companyId?: string): JobProfile[] {
    const all = Array.from(this.jobs.values());
    const filtered = companyId ? all.filter(j => j.companyId === companyId) : all;

    return filtered.map(job => {
      const jobCandidates = Array.from(this.candidates.values()).filter(c => c.jobId === job.id);
      return {
        ...job,
        applicantCount: jobCandidates.length,
        shortlistedCount: jobCandidates.filter(c => c.status === 'Shortlisted').length
      };
    });
  }

  getJob(id: string): JobProfile | undefined {
    const job = this.jobs.get(id);
    if (!job) return undefined;
    const jobCandidates = Array.from(this.candidates.values()).filter(c => c.jobId === job.id);
    return {
      ...job,
      applicantCount: jobCandidates.length,
      shortlistedCount: jobCandidates.filter(c => c.status === 'Shortlisted').length
    };
  }

  createJob(jobData: Omit<JobProfile, 'id' | 'createdAt'> & { id?: string }): JobProfile {
    const id = jobData.id || `job-${jobData.companyId.slice(0, 3)}-${Date.now().toString(36)}`;
    const newJob: JobProfile = {
      ...jobData,
      id,
      createdAt: new Date().toISOString(),
      active: true,
      applicantCount: 0,
      shortlistedCount: 0
    };
    this.jobs.set(id, newJob);
    return newJob;
  }

  updateJob(id: string, updates: Partial<JobProfile>): JobProfile | undefined {
    const existing = this.jobs.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates, id };
    this.jobs.set(id, updated);
    return updated;
  }

  deleteJob(id: string): boolean {
    return this.jobs.delete(id);
  }

  // --- CANDIDATES (RESUMES) ---
  getCandidates(
    companyId?: string,
    filters?: {
      search?: string;
      status?: string;
      jobId?: string;
      department?: string;
      sortBy?: 'score-desc' | 'score-asc' | 'date-desc' | 'exp-desc';
    }
  ): Candidate[] {
    let list = Array.from(this.candidates.values());

    if (companyId) {
      list = list.filter(c => c.companyId === companyId);
    }

    if (filters?.jobId && filters.jobId !== 'all') {
      list = list.filter(c => c.jobId === filters.jobId);
    }

    if (filters?.department && filters.department !== 'all') {
      list = list.filter(c => (c.department || '').toLowerCase() === filters.department?.toLowerCase());
    }

    if (filters?.status && filters.status !== 'all') {
      list = list.filter(c => c.status.toLowerCase() === filters.status?.toLowerCase());
    }

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.skills.some(s => s.toLowerCase().includes(q)) ||
        c.jobTitle.toLowerCase().includes(q) ||
        (c.department || '').toLowerCase().includes(q)
      );
    }

    const sort = filters?.sortBy || 'score-desc';
    if (sort === 'score-desc') {
      list.sort((a, b) => b.matchScore - a.matchScore);
    } else if (sort === 'score-asc') {
      list.sort((a, b) => a.matchScore - b.matchScore);
    } else if (sort === 'exp-desc') {
      list.sort((a, b) => b.experienceYears - a.experienceYears);
    } else if (sort === 'date-desc') {
      list.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
    }

    return list;
  }

  getCandidate(id: string): Candidate | undefined {
    return this.candidates.get(id);
  }

  addCandidate(candidateData: Omit<Candidate, 'id' | 'uploadedAt'> & { id?: string }): Candidate {
    const id = candidateData.id || `cand-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const candidate: Candidate = {
      ...candidateData,
      id,
      uploadedAt: new Date().toISOString()
    };
    this.candidates.set(id, candidate);
    return candidate;
  }

  updateCandidateStatus(id: string, status: CandidateStatus, recruiterNotes?: string): Candidate | undefined {
    const cand = this.candidates.get(id);
    if (!cand) return undefined;
    cand.status = status;
    if (recruiterNotes !== undefined) {
      cand.recruiterNotes = recruiterNotes;
    }
    this.candidates.set(id, cand);
    return cand;
  }

  deleteCandidate(id: string): boolean {
    return this.candidates.delete(id);
  }

  // --- STATS & ANALYTICS ---
  getStats(companyId?: string): RecruiterStats {
    let list = Array.from(this.candidates.values());
    if (companyId) {
      list = list.filter(c => c.companyId === companyId);
    }

    const totalResumes = list.length;
    const shortlisted = list.filter(c => c.status === 'Shortlisted').length;
    const underReview = list.filter(c => c.status === 'Under Review').length;
    const rejected = list.filter(c => c.status === 'Rejected').length;

    const avg = totalResumes > 0
      ? Math.round(list.reduce((acc, c) => acc + c.matchScore, 0) / totalResumes)
      : 0;

    const ranges = [
      { range: '91 - 100%', min: 91, max: 100 },
      { range: '76 - 90%', min: 76, max: 90 },
      { range: '61 - 75%', min: 61, max: 75 },
      { range: '41 - 60%', min: 41, max: 60 },
      { range: '0 - 40%', min: 0, max: 40 }
    ];

    const scoreDistribution = ranges.map(r => {
      const count = list.filter(c => c.matchScore >= r.min && c.matchScore <= r.max).length;
      const percentage = totalResumes > 0 ? Math.round((count / totalResumes) * 100) : 0;
      return { range: r.range, count, percentage };
    });

    const skillCounts: Record<string, number> = {};
    list.forEach(c => {
      c.skills.forEach(s => {
        skillCounts[s] = (skillCounts[s] || 0) + 1;
      });
    });

    const topSkillsPresent = Object.entries(skillCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([skill, count]) => ({ skill, count }));

    const missingCounts: Record<string, number> = {};
    list.forEach(c => {
      c.missingRequiredSkills.forEach(s => {
        missingCounts[s] = (missingCounts[s] || 0) + 1;
      });
    });

    const topSkillsMissing = Object.entries(missingCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([skill, count]) => ({ skill, count }));

    return {
      totalResumes,
      shortlisted,
      underReview,
      rejected,
      averageScore: avg,
      scoreDistribution,
      topSkillsPresent,
      topSkillsMissing
    };
  }

  reset() {
    this.companies.clear();
    this.jobs.clear();
    this.candidates.clear();
    this.seed();
  }
}

export const db = new Database();
