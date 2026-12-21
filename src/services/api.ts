import type { Candidate, CandidateStatus, Company, JobProfile, RecruiterStats } from '../types/index.ts';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(endpoint, {
    ...options,
    headers
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(errorData.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Companies
  async getCompanies(): Promise<Company[]> {
    return request<Company[]>('/api/companies');
  },

  async getCompany(id: string): Promise<Company> {
    return request<Company>(`/api/companies/${id}`);
  },

  async createCompany(payload: Partial<Company>): Promise<Company> {
    return request<Company>('/api/companies', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async updateCompany(id: string, payload: Partial<Company>): Promise<Company> {
    return request<Company>(`/api/companies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },

  async deleteCompany(id: string): Promise<{ success: boolean }> {
    return request<{ success: boolean }>(`/api/companies/${id}`, {
      method: 'DELETE'
    });
  },

  // Jobs & Departments
  async getJobs(companyId?: string): Promise<JobProfile[]> {
    const query = companyId ? `?companyId=${encodeURIComponent(companyId)}` : '';
    return request<JobProfile[]>(`/api/jobs${query}`);
  },

  async getJob(id: string): Promise<JobProfile> {
    return request<JobProfile>(`/api/jobs/${id}`);
  },

  async createJob(payload: Partial<JobProfile>): Promise<JobProfile> {
    return request<JobProfile>('/api/jobs', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async updateJob(id: string, payload: Partial<JobProfile>): Promise<JobProfile> {
    return request<JobProfile>(`/api/jobs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },

  async deleteJob(id: string): Promise<{ success: boolean }> {
    return request<{ success: boolean }>(`/api/jobs/${id}`, {
      method: 'DELETE'
    });
  },

  // Resumes / Candidates
  async getCandidates(params?: {
    companyId?: string;
    search?: string;
    status?: string;
    jobId?: string;
    department?: string;
    sortBy?: string;
  }): Promise<Candidate[]> {
    const searchParams = new URLSearchParams();
    if (params?.companyId) searchParams.set('companyId', params.companyId);
    if (params?.search) searchParams.set('search', params.search);
    if (params?.status) searchParams.set('status', params.status);
    if (params?.jobId) searchParams.set('jobId', params.jobId);
    if (params?.department) searchParams.set('department', params.department);
    if (params?.sortBy) searchParams.set('sortBy', params.sortBy);

    const qs = searchParams.toString();
    return request<Candidate[]>(`/api/candidates${qs ? `?${qs}` : ''}`);
  },

  async getCandidate(id: string): Promise<Candidate> {
    return request<Candidate>(`/api/candidates/${id}`);
  },

  async uploadResumes(formData: FormData): Promise<{ success: boolean; count: number; candidates: Candidate[] }> {
    return request<{ success: boolean; count: number; candidates: Candidate[] }>('/api/candidates/upload', {
      method: 'POST',
      body: formData
    });
  },

  async updateCandidateStatus(id: string, status: CandidateStatus, recruiterNotes?: string): Promise<Candidate> {
    return request<Candidate>(`/api/candidates/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, recruiterNotes })
    });
  },

  async deleteCandidate(id: string): Promise<{ success: boolean }> {
    return request<{ success: boolean }>(`/api/candidates/${id}`, {
      method: 'DELETE'
    });
  },

  // Stats
  async getStats(companyId?: string): Promise<RecruiterStats> {
    const query = companyId ? `?companyId=${encodeURIComponent(companyId)}` : '';
    return request<RecruiterStats>(`/api/stats${query}`);
  },

  // Reset workspace
  async resetData(): Promise<{ success: boolean; message: string }> {
    return request<{ success: boolean; message: string }>('/api/reset-data', {
      method: 'POST'
    });
  }
};
