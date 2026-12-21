import React, { createContext, useContext, useState, useEffect } from 'react';
import { Company, User } from '../types/index.ts';
import { api, getStoredToken } from '../services/api.ts';

interface AuthContextType {
  user: User | null;
  company: Company | null;
  companies: Company[];
  activeCompanyId: string;
  isAdmin: boolean;
  loading: boolean;
  login: (credentials: { email?: string; username?: string; password?: string; companyId?: string }) => Promise<void>;
  logout: () => Promise<void>;
  switchCompany: (companyId: string) => Promise<void>;
  refreshCompanies: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [activeCompanyId, setActiveCompanyId] = useState<string>('deloitte');
  const [loading, setLoading] = useState<boolean>(true);

  const refreshCompanies = async () => {
    try {
      const list = await api.getCompanies();
      setCompanies(list);
    } catch (err) {
      console.error('Failed to load companies:', err);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        await refreshCompanies();
        const token = getStoredToken();
        if (token) {
          try {
            const me = await api.getMe();
            setUser(me.user);
            if (me.company) {
              setCompany(me.company);
              setActiveCompanyId(me.company.id);
            }
          } catch {
            // Token expired or invalid
          }
        }
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const login = async (credentials: { email?: string; username?: string; password?: string; companyId?: string }) => {
    setLoading(true);
    try {
      const res = await api.login(credentials);
      setUser(res.user);
      if (res.company) {
        setCompany(res.company);
        setActiveCompanyId(res.company.id);
      } else if (res.user.role === 'admin') {
        setCompany(null);
      }
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await api.logout();
      setUser(null);
      setCompany(null);
      setActiveCompanyId('deloitte');
    } finally {
      setLoading(false);
    }
  };

  const switchCompany = async (companyId: string) => {
    if (user?.role === 'admin' || !user) {
      setActiveCompanyId(companyId);
      const found = companies.find(c => c.id === companyId);
      if (found) setCompany(found);
    } else {
      // Re-login as that company's recruiter for seamless demoing
      await login({ companyId, password: `${companyId}123` });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        company,
        companies,
        activeCompanyId,
        isAdmin: user?.role === 'admin',
        loading,
        login,
        logout,
        switchCompany,
        refreshCompanies
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
