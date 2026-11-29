import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Briefcase, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  GraduationCap, 
  Send,
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  Globe
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { submitTeacherApplication } from '../../services/teacherApplicationService';
import { usePublicTranslation } from '../../utils/publicTranslations';

interface TeacherApplicationPageProps {
  onBack: () => void;
}

export const TeacherApplicationPage: React.FC<TeacherApplicationPageProps> = ({ onBack }) => {
  const { settings } = useSettings();
  const { t, isBn, setLang } = usePublicTranslation();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [presentAddress, setPresentAddress] = useState('');
  const [qualification, setQualification] = useState('');
  const [department, setDepartment] = useState('হিফজুল কুরআন');
  const [experienceYears, setExperienceYears] = useState('');
  const [previousInstitution, setPreviousInstitution] = useState('');
  const [introduction, setIntroduction] = useState('');
  const [cvUrl, setCvUrl] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim() || !phone.trim() || !qualification.trim() || !presentAddress.trim()) {
      setErrorMsg(t.careerValidationError);
      return;
    }

    setLoading(true);
    try {
      await submitTeacherApplication({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        presentAddress: presentAddress.trim(),
        qualification: qualification.trim(),
        department: department.trim(),
        experienceYears: experienceYears.trim() || (isBn ? '০ বছর' : '0 Years'),
        previousInstitution: previousInstitution.trim() || undefined,
        introduction: introduction.trim() || undefined,
        cvUrl: cvUrl.trim() || undefined,
      });

      setSuccess(true);
    } catch (err: any) {
      console.error("Error submitting teacher application:", err);
      setErrorMsg(err?.message || (isBn ? 'আবেদন জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।' : 'Failed to submit application. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 transition-colors ${isBn ? 'font-bengali' : 'font-english'}`}>
      <div className="max-w-3xl mx-auto">
        {/* Top bar with Navigation Back and Language Toggle */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-bold text-emerald-900 hover:text-emerald-950 bg-white border border-emerald-200 px-4 py-2.5 rounded-xl shadow-xs transition"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-700" />
            <span>{t.careerBackLink}</span>
          </button>

          {/* Language Toggle */}
          <div className="flex items-center bg-white border border-emerald-200 rounded-xl p-1 shadow-xs">
            <span className="px-2 text-emerald-700">
              <Globe className="w-3.5 h-3.5" />
            </span>
            <button
              type="button"
              onClick={() => setLang('bn')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                isBn ? 'bg-emerald-800 text-white' : 'text-slate-600 hover:text-emerald-800'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                !isBn ? 'bg-emerald-800 text-white' : 'text-slate-600 hover:text-emerald-800'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {success ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-emerald-200 shadow-xl text-center space-y-5 animate-in fade-in duration-300">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              {t.careerSuccessTitle}
            </h2>
            <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl text-xs text-emerald-950 leading-relaxed max-w-xl mx-auto text-left space-y-2">
              <p className="font-bold text-emerald-900">
                {isBn ? 'আবেদন প্রক্রিয়ার পরবর্তী ধাপসমূহ:' : 'Next Steps in Application Review:'}
              </p>
              <ul className="list-disc list-inside space-y-1.5 text-emerald-800">
                <li>{t.careerSuccessDesc1}</li>
                <li>{t.careerSuccessDesc2}</li>
                <li>{t.careerSuccessDesc3}</li>
              </ul>
            </div>
            <div className="pt-4">
              <button
                onClick={onBack}
                className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-7 py-3 rounded-xl text-sm transition shadow-md active:scale-95"
              >
                {t.careerBackLink}
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 p-6 sm:p-8 text-white">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-white p-1 flex items-center justify-center shadow-md shrink-0">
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
                  <span className="text-[11px] font-bold text-amber-300 uppercase tracking-widest bg-emerald-950/70 px-2 py-0.5 rounded-full border border-amber-400/30">
                    {t.teacherCareer}
                  </span>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                    {t.careerTitle}
                  </h1>
                </div>
              </div>
              <p className="text-xs text-emerald-100/90 mt-3 leading-relaxed">
                {t.careerSubtitle}
              </p>
            </div>

            {/* Application Form */}
            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Personal Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.careerFullNameLabel}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.careerFullNamePlaceholder}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.careerPhoneLabel}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.careerPhonePlaceholder}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.careerEmailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.careerEmailPlaceholder}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.careerAddressLabel}
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={presentAddress}
                      onChange={(e) => setPresentAddress(e.target.value)}
                      placeholder={t.careerAddressPlaceholder}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Qualifications */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.careerQualificationLabel}
                  </label>
                  <div className="relative">
                    <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={qualification}
                      onChange={(e) => setQualification(e.target.value)}
                      placeholder={t.careerQualificationPlaceholder}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.careerDeptLabel}
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs bg-white font-medium"
                  >
                    <option value="হিফজুল কুরআন">{isBn ? 'হিফজুল কুরআন বিভাগ' : 'Tahfizul Quran Division'}</option>
                    <option value="নূরানী ও নাজেরা">{isBn ? 'নূরানী ও নাজেরা বিভাগ' : 'Noorani & Nazera Division'}</option>
                    <option value="কিতাব বিভাগ">{isBn ? 'কিতাব বিভাগ (দরসে নেজামী)' : 'Kitab Division (Dars-e-Nizami)'}</option>
                    <option value="আরবি ও তাজবীদ">{isBn ? 'আরবি ভাষা ও তাজবীদ' : 'Arabic Language & Tajweed'}</option>
                    <option value="বাংলা ও সাধারণ শিক্ষা">{isBn ? 'বাংলা ও সাধারণ বিষয়' : 'Bengali & General Studies'}</option>
                    <option value="প্রশাসনিক / অন্যান্য">{isBn ? 'প্রশাসনিক / সহকারী অন্যান্য' : 'Administrative / Support'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.careerExpLabel}
                  </label>
                  <input
                    type="text"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    placeholder={t.careerExpPlaceholder}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.careerPrevInstLabel}
                  </label>
                  <input
                    type="text"
                    value={previousInstitution}
                    onChange={(e) => setPreviousInstitution(e.target.value)}
                    placeholder={t.careerPrevInstPlaceholder}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                  />
                </div>
              </div>

              {/* CV URL & Introduction */}
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.careerCvLabel}
                  </label>
                  <div className="relative">
                    <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="url"
                      value={cvUrl}
                      onChange={(e) => setCvUrl(e.target.value)}
                      placeholder={t.careerCvPlaceholder}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-sans"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.careerIntroLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={introduction}
                    onChange={(e) => setIntroduction(e.target.value)}
                    placeholder={t.careerIntroPlaceholder}
                    className="w-full p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                  />
                </div>
              </div>

              {/* Notice Reminder */}
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-relaxed">
                <strong>{isBn ? 'গুরুত্বপূর্ণ তথ্য:' : 'Important Note:'}</strong>{' '}
                {isBn 
                  ? 'আবেদন জমা দেওয়ার সাথে সাথে স্বয়ংক্রিয়ভাবে শিক্ষক অ্যাকাউন্ট সক্রিয় হবে না। আবেদনের সত্যতা যাচাই ও ইন্টারভিউ শেষে মাদরাসা অ্যাডমিন কর্তৃক অ্যাকাউন্ট সক্রিয় করা হবে।'
                  : 'Submitting this form does not immediately activate a faculty account. Following application verification and an oral interview, the Madrasah administration will activate approved accounts.'}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-900 hover:to-teal-900 text-white font-bold py-3.5 rounded-xl shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2 text-sm disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>{t.careerSubmittingBtn}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    <span>{t.careerSubmitBtn}</span>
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
