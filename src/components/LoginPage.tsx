import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { 
  Building2, 
  Lock, 
  User, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  Eye, 
  EyeOff,
  Sun,
  Moon,
  CheckCircle,
  KeyRound
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg('Please enter your username and password.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await login({ username: username.trim(), password: password.trim() });
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid credentials. Please verify your company username and password.');
    } finally {
      setSubmitting(false);
    }
  };

  const isLight = theme === 'light';

  return (
    <div className={`min-h-screen flex flex-col justify-between p-4 sm:p-6 lg:p-8 font-sans transition-colors duration-200 relative overflow-hidden ${
      isLight ? 'bg-slate-50 text-slate-900' : 'bg-slate-950 text-slate-100'
    }`}>
      
      {/* Background Decorative Ambient Gradients */}
      <div className={`absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none ${
        isLight ? 'bg-indigo-200/40' : 'bg-indigo-600/10'
      }`} />
      <div className={`absolute bottom-0 right-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none ${
        isLight ? 'bg-emerald-200/40' : 'bg-emerald-600/10'
      }`} />

      {/* Top Header */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between z-10 py-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-600/20 text-sm tracking-wider shrink-0">
            ARS
          </div>
          <div>
            <div className={`font-bold text-base tracking-tight ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
              Automated Resume Shortlisting
            </div>
            <div className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Enterprise Recruitment & Match Platform
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-xl border transition cursor-pointer flex items-center gap-1.5 text-xs font-medium ${
              isLight 
                ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700 shadow-xs' 
                : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
            }`}
            title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {isLight ? (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span className="hidden sm:inline">Dark</span>
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Light</span>
              </>
            )}
          </button>

          <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-medium ${
            isLight 
              ? 'bg-white border-slate-200 text-slate-600 shadow-xs' 
              : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Isolated Tenants</span>
          </div>
        </div>
      </header>

      {/* Main Login Card */}
      <main className="max-w-md w-full mx-auto my-auto z-10 py-8">
        <div className={`rounded-3xl p-6 sm:p-9 shadow-2xl transition-colors duration-200 border backdrop-blur-md space-y-6 ${
          isLight 
            ? 'bg-white border-slate-200 shadow-slate-200/50' 
            : 'bg-slate-900/90 border-slate-800 shadow-black/60'
        }`}>
          
          <div className="text-center space-y-1.5">
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border mb-2 ${
              isLight
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
            }`}>
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Enterprise Workspace Login
            </div>
            <h2 className={`text-2xl font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Sign In to Your Workspace
            </h2>
            <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Enter your assigned company username or credentials to access your recruitment portal.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-500 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-1">
            <div>
              <label className={`block text-xs font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Company Username or Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  autoFocus
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="e.g. deloitte, jpmorgan, google..."
                  className={`w-full border rounded-xl pl-10 pr-3.5 py-2.5 text-xs focus:outline-hidden transition ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/10'
                      : 'bg-slate-950 border-slate-700/80 text-white placeholder-slate-500 focus:border-indigo-500'
                  }`}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className={`block text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your security password"
                  className={`w-full border rounded-xl pl-10 pr-10 py-2.5 text-xs focus:outline-hidden transition ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/10'
                      : 'bg-slate-950 border-slate-700/80 text-white placeholder-slate-500 focus:border-indigo-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition cursor-pointer active:scale-[0.99]"
            >
              {submitting ? (
                <span>Verifying Credentials...</span>
              ) : (
                <>
                  <span>Sign In to Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Demo Credentials Quick Picker */}
            <div className={`pt-3 border-t text-center space-y-2 ${isLight ? 'border-slate-100' : 'border-slate-800/60'}`}>
              <p className={`text-[10px] font-semibold uppercase tracking-wider ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
                Quick Demo Accounts (Click to Fill)
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => { setUsername('deloitte'); setPassword('deloitte123'); setErrorMsg(null); }}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="font-semibold text-xs text-indigo-400">Deloitte Recruiter</div>
                  <div className={`text-[10px] font-mono mt-0.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>deloitte / deloitte123</div>
                </button>
                <button
                  type="button"
                  onClick={() => { setUsername('admin'); setPassword('admin123'); setErrorMsg(null); }}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="font-semibold text-xs text-emerald-400">System Admin</div>
                  <div className={`text-[10px] font-mono mt-0.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>admin / admin123</div>
                </button>
              </div>
            </div>
          </form>

          {/* Trust Footnote */}
          <div className={`pt-4 border-t text-center ${isLight ? 'border-slate-100' : 'border-slate-800'}`}>
            <div className={`text-[11px] flex items-center justify-center gap-1.5 ${
              isLight ? 'text-slate-500' : 'text-slate-400'
            }`}>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Multi-tenant security active. Strict isolated database per company.</span>
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className={`text-center text-xs z-10 py-2 ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
        Automated Resume Shortlisting System &copy; 2026. Enterprise Talent Analytics.
      </footer>

    </div>
  );
};
