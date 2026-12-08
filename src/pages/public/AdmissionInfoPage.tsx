import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  BookOpen,
  FileCheck,
  Building2,
  Wallet,
  Search,
  Phone,
  Mail,
  MapPin,
  Clock,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileText,
  ExternalLink,
  Calendar,
  ShieldCheck
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { usePublicTranslation } from '../../utils/publicTranslations';
import { resolveAdmissionCampaign } from '../../utils/admissionCampaignHelper';
import { getAdmissionApplicationByTracking } from '../../services/admissionApplicationService';
import { PublicAdmissionApplication } from '../../types/admissionApplication';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';
import { LoginSelectionModal } from '../../components/public/LoginSelectionModal';
import { AdmissionApplicationModal } from '../../components/public/AdmissionApplicationModal';
import { MobileStickyAdmissionButton } from '../../components/public/MobileStickyAdmissionButton';

interface AdmissionInfoPageProps {
  onBackToWebsite: () => void;
  onNavigateToPage: (page: string) => void;
}

export const AdmissionInfoPage: React.FC<AdmissionInfoPageProps> = ({
  onBackToWebsite,
  onNavigateToPage,
}) => {
  const { settings } = useSettings();
  const web = settings.websiteSettings || {};
  const { t, isBn } = usePublicTranslation();
  const campaign = resolveAdmissionCampaign(settings);

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [admissionModalOpen, setAdmissionModalOpen] = useState(false);

  // Admission Tracking state
  const [trackingInput, setTrackingInput] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingResult, setTrackingResult] = useState<PublicAdmissionApplication | null>(null);
  const [trackingNotFound, setTrackingNotFound] = useState(false);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = isBn
      ? `ভর্তি তথ্য ও বিজ্ঞপ্তি — ${settings.institutionName || 'জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা'}`
      : `Admission Information — ${settings.institutionNameEn || 'Jamia Madinatun Nur Islamia Madrasah'}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      document.title = prevTitle;
    };
  }, [isBn, settings.institutionName, settings.institutionNameEn]);

  const handleApplyAction = () => {
    if (campaign.applicationUrl) {
      window.open(campaign.applicationUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    setAdmissionModalOpen(true);
  };

  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingInput.trim()) return;
    setTrackingLoading(true);
    setTrackingResult(null);
    setTrackingNotFound(false);
    try {
      const result = await getAdmissionApplicationByTracking(trackingInput);
      if (!result) {
        setTrackingNotFound(true);
      } else {
        setTrackingResult(result);
      }
    } catch {
      setTrackingNotFound(true);
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleSectionRedirect = (sectionId: string) => {
    if (sectionId === 'admission-notice') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    onBackToWebsite();
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  const departments = [
    { title: t.dept1Title, duration: t.dept1Duration, feature: t.dept1Feature, desc: web.nuraniDesc || t.dept1Desc },
    { title: t.dept2Title, duration: t.dept2Duration, feature: t.dept2Feature, desc: web.hifzDesc || t.dept2Desc },
    { title: t.dept3Title, duration: t.dept3Duration, feature: t.dept3Feature, desc: web.kitabDesc || t.dept3Desc },
    { title: t.dept4Title, duration: t.dept4Duration, feature: t.dept4Feature, desc: t.dept4Desc },
    { title: t.dept5Title, duration: t.dept5Duration, feature: t.dept5Feature, desc: t.dept5Desc },
    { title: t.dept6Title, duration: t.dept6Duration, feature: t.dept6Feature, desc: web.dayCareDesc || t.dept6Desc },
  ];

  return (
    <div className={`min-h-screen bg-[#FAF8F5] flex flex-col text-[#222823] ${isBn ? 'font-bengali' : 'font-english'}`}>
      <PublicHeader
        currentSection="admission-notice"
        onNavigateSection={handleSectionRedirect}
        onOpenLoginModal={() => setLoginModalOpen(true)}
        onOpenAdmissionModal={handleApplyAction}
        onNavigateToPage={onNavigateToPage}
      />

      <main className="flex-1 pb-20 md:pb-12">
        {/* 1. ভর্তি বিজ্ঞপ্তি (Header Banner) */}
        <section className="relative bg-gradient-to-br from-[#07261C] via-[#0B382A] to-[#134E3A] text-white py-12 sm:py-16 border-b-4 border-[#C6A04A] overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#C6A04A_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
            <button
              onClick={onBackToWebsite}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200 hover:text-white bg-white/10 hover:bg-white/15 px-3.5 py-1.5 rounded-xl border border-white/15 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isBn ? 'মূল ওয়েবসাইটে ফিরে যান' : 'Back to Homepage'}</span>
            </button>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400 text-[#07261C] text-xs font-extrabold">
                  <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
                  <span>{campaign.bannerHighlightedHeading}</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
                  {isBn ? 'ভর্তি তথ্য ও বিজ্ঞপ্তি' : 'Admission Information & Circular'}
                </h1>
                <p className="text-sm sm:text-base text-emerald-100 leading-relaxed">
                  {campaign.bannerSupportingText}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                <button
                  onClick={handleApplyAction}
                  className="bg-gradient-to-r from-amber-400 to-[#E5B95C] hover:from-amber-300 hover:to-amber-400 text-[#07261C] font-extrabold px-6 py-3.5 rounded-xl shadow-lg transition active:scale-95 text-sm inline-flex items-center justify-center gap-2"
                >
                  <GraduationCap className="w-5 h-5" />
                  <span>{isBn ? 'অনলাইনে আবেদন করুন' : 'Apply Online'}</span>
                </button>
                {campaign.pdfNoticeUrl && (
                  <a
                    href={campaign.pdfNoticeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold px-5 py-2.5 rounded-xl text-xs inline-flex items-center justify-center gap-2 transition"
                  >
                    <FileText className="w-4 h-4 text-amber-300" />
                    <span>{campaign.pdfNoticeTitle || (isBn ? 'ভর্তি বিজ্ঞপ্তি PDF ডাউনলোড' : 'Download Admission PDF')}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
          {/* 2. ভর্তি কার্যক্রম ও শিক্ষাবর্ষ */}
          <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-extrabold text-[#0B382A] flex items-center gap-2.5">
              <Calendar className="w-5 h-5 text-[#C6A04A]" />
              <span>{isBn ? '২. ভর্তি কার্যক্রম ও শিক্ষাবর্ষ' : '2. Admission Process & Academic Session'}</span>
            </h2>
            {(campaign.academicSession || campaign.startDate || campaign.endDate) && (
              <div className="flex flex-wrap gap-3">
                {campaign.academicSession && (
                  <span className="px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#0B382A]">
                    {isBn ? `শিক্ষাবর্ষ: ${campaign.academicSession}` : `Session: ${campaign.academicSession}`}
                  </span>
                )}
                {(campaign.startDate || campaign.endDate) && (
                  <span className="px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
                    {isBn ? 'আবেদনের সময়সীমা:' : 'Campaign Period:'} {campaign.startDate || '—'} {isBn ? 'থেকে' : 'to'} {campaign.endDate || '—'}
                  </span>
                )}
              </div>
            )}
            <p className="text-sm text-slate-700 leading-relaxed">
              {web.admissionProcedure || (isBn ? 'নূরানী ও কিতাব বিভাগে সরাসরি অফিস কাউন্টার থেকে অথবা অনলাইনের মাধ্যমে ভর্তি ফরম পূরণ করে ভর্তি সম্পন্ন করতে হয়। হিফজ বিভাগে মৌখিক তিলাওয়াত পরীক্ষা সাপেক্ষে ভর্তি নেওয়া হয়।' : 'Apply online or at the madrasa office.')}
            </p>
          </section>

          {/* 3. বিভাগভিত্তিক ভর্তি তথ্য */}
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#0B382A] flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-[#C6A04A]" />
              <span>{isBn ? '৩. বিভাগভিত্তিক ভর্তি তথ্য' : '3. Department-wise Admission Information'}</span>
            </h2>
            {campaign.departmentAdmissionInfo && (
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 text-sm text-emerald-950 font-medium leading-relaxed">
                {campaign.departmentAdmissionInfo}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {departments.map((dept, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-extrabold text-[#0B382A] text-base">{dept.title}</h3>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                      {dept.feature}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{dept.desc}</p>
                  <p className="text-[11px] font-semibold text-emerald-800 pt-1">{dept.duration}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. ভর্তি যোগ্যতা & 5. প্রয়োজনীয় কাগজপত্র */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-3">
              <h2 className="text-lg font-extrabold text-[#0B382A] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#C6A04A]" />
                <span>{isBn ? '৪. ভর্তি যোগ্যতা' : '4. Admission Eligibility'}</span>
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {campaign.eligibilityInfo || (isBn ? 'প্রত্যেক বিভাগের জন্য নির্ধারিত বয়স ও প্রাথমিক মূল্যায়ন (তিলাওয়াত/মৌখিক সাক্ষাৎকার) অনুযায়ী ভর্তি প্রদান করা হয়। বিস্তারিত তথ্যের জন্য ভর্তি অফিসে যোগাযোগ করুন।' : 'Admissions are granted based on department assessment and age criteria verified by the Madrasah office.')}
              </p>
            </section>

            <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-3">
              <h2 className="text-lg font-extrabold text-[#0B382A] flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#C6A04A]" />
                <span>{isBn ? '৫. প্রয়োজনীয় কাগজপত্র' : '5. Required Documents'}</span>
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {web.requiredDocuments || (isBn ? 'শিক্ষার্থীর অনলাইন জন্মনিবন্ধন সনদ, ২ কপি পাসপোর্ট সাইজ রঙিন ছবি ও পিতা-মাতার জাতীয় পরিচয়পত্রের (NID) ফটোকপি।' : 'Birth registration certificate, 2 passport-size photos, and Guardian NID photocopy.')}
              </p>
            </section>
          </div>

          {/* 6. আবাসিক/অনাবাসিক/ডে-কেয়ার & 7. ভর্তি ফি ও অন্যান্য খরচ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-3">
              <h2 className="text-lg font-extrabold text-[#0B382A] flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#C6A04A]" />
                <span>{isBn ? '৬. আবাসিক / অনাবাসিক / ডে-কেয়ার তথ্য' : '6. Residential / Non-Residential / Daycare'}</span>
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {campaign.residentialInfo || web.dayCareDesc || (isBn ? 'ছাত্র-ছাত্রীদের জন্য পৃথক ও নিরাপদ আবাসিক, অনাবাসিক এবং কর্মজীবী অভিভাবকদের সন্তানদের জন্য ডে-কেয়ার ব্যবস্থা রয়েছে।' : 'Separate residential, non-residential, and supervised daycare arrangements are available.')}
              </p>
            </section>

            <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-3">
              <h2 className="text-lg font-extrabold text-[#0B382A] flex items-center gap-2">
                <Wallet className="w-5 h-5 text-[#C6A04A]" />
                <span>{isBn ? '৭. ভর্তি ফি ও অন্যান্য খরচ' : '7. Admission Fees & Charges'}</span>
              </h2>
              {campaign.feeStructureInfo && (
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line font-medium">
                  {campaign.feeStructureInfo}
                </p>
              )}
              <p className="text-xs sm:text-sm text-emerald-950 bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 font-semibold leading-relaxed">
                {web.feeNoticeText || (isBn ? 'দরিদ্র ও এতিম শিক্ষার্থীদের জন্য মাদরাসা তহবিলের পক্ষ থেকে বিশেষ ছাড়ের ব্যবস্থা রয়েছে। নির্ধারিত ফি সংক্রান্ত তথ্যের জন্য সরাসরি অফিসে যোগাযোগ করুন।' : 'Special waivers are available for orphans and underprivileged students.')}
              </p>
            </section>
          </div>

          {/* 8. অনলাইন ভর্তি আবেদন & 9. আবেদন যাচাই / Admission Tracking */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-gradient-to-br from-[#0B382A] to-[#134E3A] text-white rounded-3xl p-6 sm:p-8 shadow-lg space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                  {isBn ? '৮. অনলাইন আবেদন' : '8. Online Application'}
                </span>
                <h2 className="text-2xl font-black">
                  {isBn ? 'ঘরে বসেই অনলাইনে ভর্তি আবেদন করুন' : 'Submit Online Admission Application'}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                  {isBn
                    ? 'আবেদন জমা দেওয়ার পর আপনি একটি ট্র্যাকিং নম্বর পাবেন, যা দিয়ে যেকোনো সময় আপনার আবেদনের অবস্থা যাচাই করতে পারবেন।'
                    : 'After submitting your application, you will receive a tracking number to check your status anytime.'}
                </p>
              </div>
              <button
                onClick={handleApplyAction}
                className="w-full sm:w-fit bg-gradient-to-r from-amber-400 to-[#E5B95C] hover:from-amber-300 hover:to-amber-400 text-[#07261C] font-extrabold px-6 py-3.5 rounded-xl shadow-md transition active:scale-95 text-sm inline-flex items-center justify-center gap-2"
              >
                <GraduationCap className="w-5 h-5" />
                <span>{isBn ? 'ভর্তি ফরম পূরণ করুন' : 'Open Admission Form'}</span>
              </button>
            </section>

            <section id="tracking" className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B382A]">
                  {isBn ? '৯. আবেদন যাচাই / ট্র্যাকিং' : '9. Admission Tracking'}
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                  {isBn ? 'ভর্তি আবেদনের অবস্থান যাচাই করুন' : 'Track Your Admission Application'}
                </h2>
              </div>

              <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                  placeholder={isBn ? 'ট্র্যাকিং নম্বর লিখুন (যেমন: JMNIM-ADM-1234)' : 'Enter Tracking ID (e.g. JMNIM-ADM-1234)'}
                  className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0B382A]"
                />
                <button
                  type="submit"
                  disabled={trackingLoading}
                  className="px-5 py-2.5 rounded-xl bg-[#0B382A] hover:bg-[#145A43] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition shrink-0"
                >
                  {trackingLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4 text-[#C6A04A]" />}
                  <span>{isBn ? 'যাচাই করুন' : 'Check Status'}</span>
                </button>
              </form>

              {trackingNotFound && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2 font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{isBn ? 'এই ট্র্যাকিং নম্বরে কোনো আবেদন পাওয়া যায়নি। নম্বরটি যাচাই করে আবার চেষ্টা করুন।' : 'No application found with this tracking number.'}</span>
                </div>
              )}

              {trackingResult && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-[#0B382A] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>{trackingResult.studentName}</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-emerald-300 font-bold text-[#0B382A]">
                      {trackingResult.status === 'approved'
                        ? isBn ? 'অনুমোদিত' : 'Approved'
                        : trackingResult.status === 'rejected'
                          ? isBn ? 'বাতিল' : 'Rejected'
                          : isBn ? 'পর্যালোচনাধীন' : 'Pending Review'}
                    </span>
                  </div>
                  <p className="text-slate-700"><span className="font-bold">{isBn ? 'বিভাগ:' : 'Department:'}</span> {trackingResult.desiredDepartment}</p>
                  <p className="text-slate-600"><span className="font-bold">{isBn ? 'ট্র্যাকিং নম্বর:' : 'Tracking:'}</span> {trackingResult.trackingNumber}</p>
                </div>
              )}
            </section>
          </div>

          {/* 10. মাদরাসার যোগাযোগের তথ্য */}
          <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-extrabold text-[#0B382A]">
              {isBn ? '১০. মাদরাসার যোগাযোগের তথ্য' : '10. Madrasah Contact Information'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <p className="font-bold text-[#0B382A] flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-[#C6A04A]" /> {isBn ? 'ফোন' : 'Phone'}</p>
                <p className="text-slate-700 font-semibold">{web.contactPhone || settings.phone}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <p className="font-bold text-[#0B382A] flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-[#C6A04A]" /> {isBn ? 'ইমেইল' : 'Email'}</p>
                <p className="text-slate-700 font-semibold break-all">{web.contactEmail || settings.email}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <p className="font-bold text-[#0B382A] flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#C6A04A]" /> {isBn ? 'ঠিকানা' : 'Address'}</p>
                <p className="text-slate-700 font-semibold">{web.contactAddress || settings.address}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <p className="font-bold text-[#0B382A] flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-[#C6A04A]" /> {isBn ? 'অফিস সময়' : 'Office Hours'}</p>
                <p className="text-slate-700 font-semibold">{web.officeHours || (isBn ? 'শনি - বৃহস্পতি: সকাল ৮টা - বিকাল ৫টা' : 'Sat - Thu: 8 AM - 5 PM')}</p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <PublicFooter
        onNavigateSection={handleSectionRedirect}
        onOpenAdmissionModal={handleApplyAction}
        onNavigateToPage={onNavigateToPage}
      />

      <MobileStickyAdmissionButton onApplyClick={handleApplyAction} />

      <LoginSelectionModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onSelectOption={(opt) => {
          if (opt === 'guardian') {
            onNavigateToPage('guardian-login');
          } else if (opt === 'erp') {
            onNavigateToPage('erp-login');
          } else if (opt === 'teacher_application') {
            onNavigateToPage('teacher-application');
          }
        }}
      />

      <AdmissionApplicationModal
        isOpen={admissionModalOpen}
        onClose={() => setAdmissionModalOpen(false)}
      />
    </div>
  );
};
