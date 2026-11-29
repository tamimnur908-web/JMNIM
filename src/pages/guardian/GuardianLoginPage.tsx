import React, { useState } from 'react';
import { 
  ArrowLeft, 
  UserCheck, 
  Phone, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useAuth, normalizePhoneNumber } from '../../context/AuthContext';

interface GuardianLoginPageProps {
  onBackToWebsite: () => void;
  onGoToRegister: () => void;
  onGoToErpLogin: () => void;
}

export const GuardianLoginPage: React.FC<GuardianLoginPageProps> = ({
  onBackToWebsite,
  onGoToRegister,
  onGoToErpLogin,
}) => {
  const { settings } = useSettings();
  const { loginWithPhone, loginWithEmail } = useAuth();

  const [loginMethod, setLoginMethod] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    setLoading(true);
    try {
      if (loginMethod === 'phone') {
        const normPhone = normalizePhoneNumber(phone);
        await loginWithPhone(normPhone, password);
      } else {
        await loginWithEmail(email.trim().toLowerCase(), password);
      }
      // On success, Auth state listener in App will handle redirect to GuardianPortal
    } catch (err: any) {
      console.error("Guardian login error:", err);
      const code = err?.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        setErrorMsg('মোবাইল নম্বর/ইমেইল অথবা পাসওয়ার্ড সঠিক নয়। দয়া করে পুনরায় যাচাই করুন।');
      } else if (code === 'auth/user-not-found') {
        setErrorMsg('এই তথ্য দিয়ে কোনো অ্যাকাউন্ট পাওয়া যায়নি। প্রথমে রেজিস্ট্রেশন করুন।');
      } else if (code === 'auth/too-many-requests') {
        setErrorMsg('অতিরিক্ত ভুল চেষ্টার কারণে অ্যাকাউন্ট সাময়িক ব্লক করা হয়েছে। কয়েক মিনিট পর চেষ্টা করুন।');
      } else {
        setErrorMsg(err?.message || 'লগইন করতে সমস্যা হয়েছে। দয়া করে আবার চেষ্টা করুন।');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 font-bengali flex flex-col justify-center">
      <div className="max-w-md w-full mx-auto space-y-6">
        {/* Navigation Back */}
        <div className="flex items-center justify-between">
          <button
            onClick={onBackToWebsite}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950 bg-white border border-emerald-200 px-3 py-1.5 rounded-xl shadow-xs transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>হোমপেজে ফিরুন</span>
          </button>
          <button
            onClick={onGoToErpLogin}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>শিক্ষক/কর্মকর্তা লগইন</span>
          </button>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          {/* Card Header */}
          <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 p-6 text-white text-center">
            <div className="w-14 h-14 rounded-2xl bg-white p-1 mx-auto mb-3 shadow-md">
              <img 
                src={settings?.logoUrl || '/logo.png'} 
                alt="Logo" 
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
            <span className="text-[10px] font-bold text-amber-300 uppercase tracking-widest bg-emerald-950/60 px-2 py-0.5 rounded">
              অভিভাবক পোর্টাল
            </span>
            <h1 className="text-xl font-bold text-white mt-1">অভিভাবক লগইন</h1>
            <p className="text-xs text-emerald-100/90 mt-1">
              সন্তানের হাজিরা, ফি ও ফলাফল দেখতে লগইন করুন
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="p-6 space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Method Toggle Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setLoginMethod('phone')}
                className={`flex-1 py-1.5 rounded-lg transition ${
                  loginMethod === 'phone' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-500'
                }`}
              >
                মোবাইল নম্বর দিয়ে
              </button>
              <button
                type="button"
                onClick={() => setLoginMethod('email')}
                className={`flex-1 py-1.5 rounded-lg transition ${
                  loginMethod === 'email' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-500'
                }`}
              >
                ইমেইল দিয়ে
              </button>
            </div>

            {/* Identifier input */}
            {loginMethod === 'phone' ? (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  মোবাইল নম্বর <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-sans font-medium"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ইমেইল ঠিকানা <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-sans font-medium"
                  />
                </div>
              </div>
            )}

            {/* Password input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                পাসওয়ার্ড <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-9 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-700 to-teal-800 hover:from-emerald-800 hover:to-teal-900 text-white font-bold py-3 rounded-xl shadow-md transition flex items-center justify-center gap-2 text-xs sm:text-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>যাচাই হচ্ছে...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>লগইন করুন</span>
                </>
              )}
            </button>
          </form>

          {/* Registration link */}
          <div className="p-4 bg-slate-50 border-t border-slate-100 text-center text-xs text-slate-600 space-y-2">
            <p>আপনার কি এখনো কোনো অভিভাবক অ্যাকাউন্ট নেই?</p>
            <button
              onClick={onGoToRegister}
              className="inline-flex items-center gap-1 text-emerald-800 hover:text-emerald-950 font-bold underline underline-offset-2"
            >
              <span>নতুন অভিভাবক রেজিস্ট্রেশন করুন</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
