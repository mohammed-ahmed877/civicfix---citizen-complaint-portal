import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Mail, Lock, Loader2, ArrowRight, CheckCircle2, ShieldCheck, User as UserIcon } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle standard form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setLoading(true);
    setError('');

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      // Redirect based on role
      if (res.role === 'officer') {
        navigate('/officer/dashboard');
      } else {
        const destination = (location.state as any)?.from?.pathname || '/dashboard';
        navigate(destination);
      }
    } else {
      setError(res.message || 'Invalid email or password.');
    }
  };

  // 1-Click Quick Fill & Login for demo accounts
  const handleQuickLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setLoading(true);
    setError('');

    const res = await login(demoEmail, demoPass);
    setLoading(false);

    if (res.success) {
      if (res.role === 'officer') {
        navigate('/officer/dashboard');
      } else {
        navigate('/dashboard');
      }
    } else {
      setError(res.message || 'Quick login failed.');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        <div className="text-center">
          <div className="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center text-white mx-auto shadow-sm mb-3">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Sign In to CivicFix
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Access your citizen reports or municipal duty dashboard
          </p>
        </div>

        {/* Quick Demo Login Cards for Hackathon Reviewers */}
        <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 text-center">
            Demo 1-Click Sign In
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('officer@civicfix.com', 'Officer123')}
              disabled={loading}
              className="p-2.5 bg-white border border-purple-200 rounded-lg text-left hover:border-purple-400 hover:bg-purple-50/50 transition text-xs group cursor-pointer shadow-xs"
            >
              <div className="flex items-center gap-1.5 font-black text-purple-900 text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                <span>Duty Officer</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 font-mono truncate">officer@civicfix.com</p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('citizen@civicfix.com', 'Citizen123')}
              disabled={loading}
              className="p-2.5 bg-white border border-blue-200 rounded-lg text-left hover:border-blue-400 hover:bg-blue-50/50 transition text-xs group cursor-pointer shadow-xs"
            >
              <div className="flex items-center gap-1.5 font-black text-blue-900 text-[11px]">
                <UserIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Citizen User</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 font-mono truncate">citizen@civicfix.com</p>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-[11px] font-black text-slate-700 uppercase tracking-widest mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden transition text-slate-900 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-black text-slate-700 uppercase tracking-widest mb-1.5">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden transition text-slate-900 bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 disabled:opacity-50 transition shadow-sm flex items-center justify-center gap-2 uppercase tracking-wider"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-3 border-t border-slate-100">
          <p className="text-xs text-slate-600">
            Don't have an account yet?{' '}
            <Link to="/signup" className="font-bold text-blue-600 hover:text-blue-700">
              Create citizen account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
