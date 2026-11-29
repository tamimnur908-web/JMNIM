import React, { useState } from 'react';
import { 
  ArrowLeft, 
  UserCheck, 
  User, 
  Phone, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  GraduationCap, 
  Heart, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Users
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { registerGuardian } from '../../services/guardianService';
import { GuardianRelationship } from '../../types';

interface GuardianRegisterPageProps {
  onBackToWebsite: () => void;
  onGoToLogin: () => void;
}

export const GuardianRegisterPage: React.FC<GuardianRegisterPageProps> = ({
  onBackToWebsite,
  onGoToLogin,
}) => {
  const { settings } = useSettings();

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Initial Student Link Fields
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [relationship, setRelationship] = useState<GuardianRelationship>('father');

  // Status
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validations
    if (!fullName.trim()) {
      setErrorMsg('অনুগ্রহ করে অভিভাবকের পুরো নাম লিখুন।');
      return;
    }

    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (cleanPhone.length < 11) {
      setErrorMsg('অনুগ্রহ করে একটি সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন (যেমন: 01712345678)।');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মেলেনি। দয়া করে পুনরায় চেক করুন।');
      return;
    }

    if (!studentName.trim() || !studentId.trim()) {
      setErrorMsg('অনুগ্রহ করে শিক্ষার্থীর নাম এবং স্টুডেন্ট আইডি প্রদান করুন।');
      return;
    }

    setLoading(true);
    try {
      await registerGuardian({
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        email: email.trim() || undefined,
        password: password,
        studentName: studentName.trim(),
        studentId: studentId.trim(),
        relationship: relationship,
      });

      setSuccess(true);
    } catch (err: any) {
      console.error("Guardian registration error:", err);
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') {
        setErrorMsg('এই মোবাইল নম্বর বা ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট রয়েছে। সরাসরি লগইন করুন।');
      } else if (code === 'auth/weak-password') {
        setErrorMsg('পাসওয়ার্ড খুব দুর্বল। আরও শক্তিশালী পাসওয়ার্ড দিন।');
      } else {
        setErrorMsg(err?.message || 'রেজিস্ট্রেশনে ত্রুটি ঘটেছে। দয়া করে পুনরায় চেষ্টা করুন।');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 font-bengali">
      <div className="max-w-2xl mx-auto">
        {/* Navigation Back */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBackToWebsite}
            className="inline-flex items-center gap-2 text-xs font-bold text-emerald-800 hover:text-emerald-950 bg-white border border-emerald-200 px-3.5 py-2 rounded-xl shadow-xs transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ওয়েবসাইটে ফিরে যান</span>
          </button>
          <button
            onClick={onGoToLogin}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 underline underline-offset-2"
          >
            ইতিমধ্যে অ্যাকাউন্ট আছে? লগইন করুন
          </button>
        </div>

        {success ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-emerald-200 shadow-xl text-center space-y-5 animate-in fade-in duration-300">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              অভিভাবক রেজিস্ট্রেশন আবেদন সফলভাবে গৃহীত হয়েছে!
            </h2>
            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-xs text-emerald-900 leading-relaxed max-w-lg mx-auto text-left space-y-2">
              <p className="font-bold text-emerald-950">আপনার আবেদনের বর্তমান স্ট্যাটাস: পেন্ডিং (Pending Approval)</p>
              <p>
                শিক্ষার্থীর ব্যক্তিগত ও আর্থিক তথ্যের নিরাপত্তা বজায় রাখার স্বার্থে অভিভাবক আবেদনটি মাদরাসার অ্যাডমিন কর্তৃক যাচাই-বাছাই করা হচ্ছে।
              </p>
              <ul className="list-disc list-inside space-y-1 text-emerald-800 pt-1">
                <li>অ্যাডমিন আপনার স্টুডেন্ট আইডি ({studentId}) ও সম্পর্ক যাচাই করবেন।</li>
                <li>অনুমোদন সম্পন্ন হলে আপনি এই অ্যাকাউন্টে লগইন করে সকল তথ্য দেখতে পাবেন।</li>
                <li>একই অ্যাকাউন্টে আপনি পরবর্তীতে আপনার অন্যান্য সন্তানদেরও লিঙ্ক করার আবেদন করতে পারবেন।</li>
              </ul>
            </div>
            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <button
                onClick={onGoToLogin}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs sm:text-sm transition shadow-md"
              >
                অভিভাবক লগইন পেজে যান
              </button>
              <button
                onClick={onBackToWebsite}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition"
              >
                হোমপেজে ফিরুন
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 p-6 sm:p-8 text-white">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white p-1 flex items-center justify-center shadow-md">
                  <img 
                    src={settings?.logoUrl || '/logo.png'} 
                    alt="Logo" 
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-amber-300 uppercase tracking-widest">
                    অভিভাবক সেলফ-রেজিস্ট্রেশন
                  </span>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                    অভিভাবক অ্যাকাউন্ট তৈরি করুন
                  </h1>
                </div>
              </div>
              <p className="text-xs text-emerald-100/90 mt-2.5 leading-relaxed">
                আপনার সন্তানের অ্যাকাডেমিক অগ্রগতি, উপস্থিতি, মাসিক ফি ও পরীক্ষার রেজাল্ট ঘরে বসেই দেখতে অ্যাকাউন্ট খুলুন।
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* SECTION A: GUARDIAN PERSONAL INFO */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 border-b border-slate-200 pb-2 mb-3">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  <span>১. অভিভাবকের ব্যক্তিগত তথ্য</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      অভিভাবকের পুরো নাম <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="আপনার পুরো নাম লিখুন"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      মোবাইল নম্বর (লগইন আইডি হিসেবে ব্যবহৃত হবে) <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="tel"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-sans"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      ইমেইল ঠিকানা (ঐচ্ছিক)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="আপনার সক্রিয় ইমেইল (যদি থাকে)"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-sans"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION B: PASSWORD */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 border-b border-slate-200 pb-2 mb-3">
                  <Lock className="w-4 h-4 text-emerald-600" />
                  <span>২. পাসওয়ার্ড নির্ধারণ</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) <span className="text-rose-600">*</span>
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

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      পাসওয়ার্ড নিশ্চিত করুন <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION C: STUDENT LINKING (FIRST CHILD) */}
              <div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-emerald-600" />
                    <span>৩. প্রথম শিক্ষার্থীর তথ্য (লিঙ্ক আবেদন)</span>
                  </h3>
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded border border-emerald-200">
                    একাধিক সন্তান সমর্থনযোগ্য
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      শিক্ষার্থীর পুরো নাম <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="যেমন: মুহাম্মদ আহমেদ"
                      className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      স্টুডেন্ট আইডি / ভর্তি আইডি <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="যেমন: S-2024-001"
                      className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-sans font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      শিক্ষার্থীর সাথে সম্পর্ক <span className="text-rose-600">*</span>
                    </label>
                    <select
                      value={relationship}
                      onChange={(e) => setRelationship(e.target.value as GuardianRelationship)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs bg-white font-medium"
                    >
                      <option value="father">পিতা (Father)</option>
                      <option value="mother">মাতা (Mother)</option>
                      <option value="guardian">বৈধ অভিভাবক (Guardian)</option>
                      <option value="other">অন্যান্য (Other)</option>
                    </select>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 mt-2">
                  * রেজিস্ট্রেশনের পর ড্যাশবোর্ড থেকে আপনি আপনার ২য় বা ৩য় সন্তানের জন্যও লিঙ্ক আবেদন পাঠাতে পারবেন।
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-emerald-700 to-teal-800 hover:from-emerald-800 hover:to-teal-900 text-white font-bold py-3.5 rounded-xl shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2 text-sm disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>রেজিস্ট্রেশন প্রক্রিয়াকরণ হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>রেজিস্ট্রেশন সম্পন্ন করুন</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
