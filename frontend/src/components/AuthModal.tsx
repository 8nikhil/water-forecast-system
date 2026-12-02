import React, { useState, useEffect } from 'react';
import { X, LogIn, UserPlus, Shield, User, AlertCircle, Sparkles, Eye, EyeOff } from 'lucide-react';
import { api } from '../services/api';
import { User as UserType } from '../types';

interface Props {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  initialRole?: 'resident' | 'utility_admin';
  onClose: () => void;
  onAuthSuccess: (user: UserType) => void;
}

export const AuthModal: React.FC<Props> = ({
  isOpen,
  initialMode = 'login',
  initialRole = 'resident',
  onClose,
  onAuthSuccess,
}) => {
  const [isRegister, setIsRegister] = useState<boolean>(initialMode === 'register');
  const [portalRole, setPortalRole] = useState<'resident' | 'utility_admin'>(initialRole);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [unitCode, setUnitCode] = useState<string>('A-101');
  const [occupants, setOccupants] = useState<number>(4);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsRegister(initialMode === 'register');
      setPortalRole(initialRole);
      setError(null);
    }
  }, [isOpen, initialMode, initialRole]);

  if (!isOpen) return null;

  const isAdminPortal = portalRole === 'utility_admin';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isRegister) {
        const res = await api.register({
          email,
          password,
          full_name: fullName,
          role: portalRole,
          occupants: isAdminPortal ? 1 : occupants,
          address: isAdminPortal
            ? 'Migsun Vilaasa Utility Control'
            : `Tower ${unitCode.replace('-', ' ')}, Migsun Vilaasa`,
          district: 'Sector ETA-2, Greater Noida',
        });
        onAuthSuccess(res.user);
        onClose();
      } else {
        const res = await api.login(email, password);
        onAuthSuccess(res.user);
        onClose();
      }
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: 'resident' | 'utility_admin') => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.demoLogin(role);
      onAuthSuccess(res.user);
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className={`p-2.5 rounded-xl border ${
            isAdminPortal
              ? 'bg-purple-500/10 border-purple-500/25 text-purple-400'
              : 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400'
          }`}>
            {isRegister ? <UserPlus className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              {isRegister
                ? isAdminPortal ? 'Create Admin Account' : 'Create Resident Account'
                : isAdminPortal ? 'Utility Admin Sign In' : 'Resident Portal Sign In'}
            </h3>
            <p className="text-xs text-slate-400">Migsun Vilaasa Water Forecasting &amp; Monitoring</p>
          </div>
        </div>

        {/* Portal Section Switcher: Resident vs Admin */}
        <div className="grid grid-cols-2 gap-2 p-1 mb-4 bg-slate-950 border border-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => { setPortalRole('resident'); setError(null); }}
            className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              !isAdminPortal
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Residential</span>
          </button>
          <button
            type="button"
            onClick={() => { setPortalRole('utility_admin'); setError(null); }}
            className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              isAdminPortal
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Admin Section</span>
          </button>
        </div>

        {/* Sign In / Sign Up Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 mb-4 bg-slate-950 border border-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => { setIsRegister(false); setError(null); }}
            className={`py-1.5 text-xs font-semibold rounded-lg transition ${
              !isRegister ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => { setIsRegister(true); setError(null); }}
            className={`py-1.5 text-xs font-semibold rounded-lg transition ${
              isRegister ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Instant Sectional Demo Access */}
        <div className="mb-4 p-3 bg-slate-950 border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-400 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Instant Sectional Access</span>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin('resident')}
              className="px-3 py-1.5 text-xs font-semibold bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-lg transition flex items-center justify-center gap-1.5"
            >
              <User className="w-3.5 h-3.5 text-cyan-400" />
              <span>Resident Login</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin('utility_admin')}
              className="px-3 py-1.5 text-xs font-semibold bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-lg transition flex items-center justify-center gap-1.5"
            >
              <Shield className="w-3.5 h-3.5 text-purple-400" />
              <span>Admin Login</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {isRegister && (
            <>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isAdminPortal ? 'e.g. Estate Utility Manager' : 'e.g. Tower A 101 Resident'}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>

              {!isAdminPortal && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Tower &amp; Unit
                    </label>
                    <input
                      type="text"
                      value={unitCode}
                      onChange={(e) => setUnitCode(e.target.value)}
                      placeholder="A-101"
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Occupants
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={occupants}
                      onChange={(e) => setOccupants(parseInt(e.target.value) || 4)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isAdminPortal ? 'admin@aquapulse.io' : 'resident@aquapulse.io'}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2 pr-10 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200 transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full mt-2 py-2.5 text-sm font-semibold text-white rounded-xl shadow-lg transition disabled:opacity-50 ${
              isAdminPortal
                ? 'bg-purple-600 hover:bg-purple-500 shadow-purple-600/25'
                : 'bg-cyan-600 hover:bg-cyan-500 shadow-cyan-600/25'
            }`}
          >
            {loading
              ? 'Processing...'
              : isRegister
                ? isAdminPortal ? 'Sign Up as Admin' : 'Sign Up as Resident'
                : isAdminPortal ? 'Log In to Admin Section' : 'Log In to Residential'}
          </button>
        </form>
      </div>
    </div>
  );
};

