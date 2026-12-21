import { feFlood } from 'motion/react-m';
import { Candidate, CandidateStatus, Company, JobProfile, RecruiterStats, User } from '../types/index.ts';

const TOKEN_KEY = 'resume_sys_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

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
  // Auth
  async login(payload: { email?: string; username?: string; password?: string; companyId?: string }): Promise<{ token: string; user: User; company?: Company }> {
    const data = await request<{ token: string; user: User; company?: Company }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    setStoredToken(data.token);
    return data;
  },

  async getMe(): Promise<{ user: User; company?: Company }> {
    return request<{ user: User; company?: Company }>('/api/auth/me');
  },

  async logout(): Promise<void> {
    try {
      await request('/api/auth/logout', { method: 'POST' });
    } finally {
      clearStoredToken();
    }
  },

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

  // Jobs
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

  // Candidates
  async getCandidates(params?: {
    companyId?: string;
    search?: string;
    status?: string;
    jobId?: string;
    sortBy?: string;
  }): Promise<Candidate[]> {
    const searchParams = new URLSearchParams();
    if (params?.companyId) searchParams.set('companyId', params.companyId);
    if (params?.search) searchParams.set('search', params.search);
    if (params?.status) searchParams.set('status', params.status);
    if (params?.jobId) searchParams.set('jobId', params.jobId);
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

  async loadSampleResumes(jobId: string, sampleId?: string): Promise<{ success: boolean; count: number; candidates: Candidate[] }> {
    return request<{ success: boolean; count: number; candidates: Candidate[] }>('/api/candidates/sample-upload', {
      method: 'POST',
      body: JSON.stringify({ jobId, sampleId })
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

  // Reset demo data
  async resetData(): Promise<{ success: boolean; message: string }> {
    return request<{ success: boolean; message: string }>('/api/reset-data', {
      method: 'POST'
    });
  }
};
