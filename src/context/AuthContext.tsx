import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Company } from '../types/index.ts';
import { api } from '../services/api.ts';

interface WorkspaceContextType {
  company: Company | null;
  companies: Company[];
  activeCompanyId: string;
  loading: boolean;
  switchCompany: (companyId: string) => void;
  refreshCompanies: (preferredId?: string) => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [activeCompanyId, setActiveCompanyId] = useState<string>('deloitte');
  const [loading, setLoading] = useState<boolean>(true);

  const refreshCompanies = async (preferredId?: string) => {
    try {
      const list = await api.getCompanies();
      setCompanies(list);
      if (preferredId && list.some(c => c.id === preferredId)) {
        setActiveCompanyId(preferredId);
      } else if (list.length > 0 && !list.some(c => c.id === activeCompanyId)) {
        setActiveCompanyId(list[0].id);
      }
    } catch (err) {
      console.error('Failed to load companies:', err);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        await refreshCompanies();
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const switchCompany = (companyId: string) => {
    setActiveCompanyId(companyId);
  };

  const company = companies.find(c => c.id === activeCompanyId) || companies[0] || null;

  return (
    <WorkspaceContext.Provider
      value={{
        company,
        companies,
        activeCompanyId: company?.id || activeCompanyId,
        loading,
        switchCompany,
        refreshCompanies
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
