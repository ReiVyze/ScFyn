export type CandidateStatus = 'Shortlisted' | 'Under Review' | 'Rejected';

export interface ScoreBreakdown {
  requiredSkillsScore: number;
  preferredSkillsScore: number;
  experienceScore: number;
  educationScore: number;
  projectQualityScore: number;
  semanticRelevanceScore: number;
}

export interface CandidateEducation {
  degree: string;
  institution: string;
  year?: string;
  grade?: string;
  field?: string;
  meetsRequirement?: boolean;
}

export interface CandidateWorkExperience {
  role: string;
  company: string;
  duration: string;
  years?: number;
  highlights: string[];
}

export interface CandidateInternship {
  role: string;
  company: string;
  duration: string;
  description: string;
}

export interface CandidateProject {
  title: string;
  techStack: string[];
  description: string;
  impact?: string;
}

export interface Candidate {
  id: string;
  companyId: string;
  jobId: string;
  jobTitle: string;
  fileName: string;
  fileType: string;
  uploadedAt: string;
  
  // Extracted candidate profile
  name: string;
  email: string;
  phone: string;
  location?: string;
  education: CandidateEducation[];
  skills: string[];
  experienceYears: number;
  workHistory: CandidateWorkExperience[];
  internships: CandidateInternship[];
  projects: CandidateProject[];
  certifications: string[];
  rawText?: string;

  // AI & NLP evaluation
  matchScore: number; // 0 - 100
  status: CandidateStatus;
  scoreBreakdown: ScoreBreakdown;
  matchingRequiredSkills: string[];
  missingRequiredSkills: string[];
  matchingPreferredSkills: string[];
  missingPreferredSkills: string[];
  reasons: string[];
  rejectionOrReviewReasons: string[];
  executiveSummary: string;
  recruiterNotes?: string;
}

export interface JobProfile {
  id: string;
  companyId: string;
  title: string;
  department: string;
  location: string;
  type: string; // 'Full-Time' | 'Internship' | 'Contract'
  requiredExperience: string; // e.g. "2+ years"
  minExperienceYears: number;
  education: string; // e.g. "B.Tech/B.E in CS/IT or equivalent"
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  createdAt: string;
  active: boolean;
  applicantCount?: number;
  shortlistedCount?: number;
}

export interface Company {
  id: string;
  name: string;
  logo: string;
  color: string;
  industry: string;
  location: string;
  website: string;
  recruiterEmail: string;
  recruiterName: string;
  password?: string;
  description: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'recruiter';
  companyId?: string;
  companyName?: string;
}

export interface RecruiterStats {
  totalResumes: number;
  shortlisted: number;
  underReview: number;
  rejected: number;
  averageScore: number;
  scoreDistribution: {
    range: string;
    count: number;
    percentage: number;
  }[];
  topSkillsPresent: { skill: string; count: number }[];
  topSkillsMissing: { skill: string; count: number }[];
}
