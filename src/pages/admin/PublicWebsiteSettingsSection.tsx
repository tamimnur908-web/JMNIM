import React, { useState } from 'react';
import { 
  Globe, 
  Palette, 
  Sparkles, 
  BookOpen, 
  Building2, 
  GraduationCap, 
  Phone, 
  Heart, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  RotateCcw, 
  ExternalLink,
  Image,
  Type,
  Layout,
  FileText,
  Clock,
  Award
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { PublicWebsiteSettings } from '../../types';

const COLOR_PRESETS = [
  { name: 'ইসলামিক এমারেল্ড গ্রিন (Emerald)', primary: '#065f46', accent: '#d97706' },
  { name: 'রয়্যাল টিল ব্লু (Royal Teal)', primary: '#0f766e', accent: '#f59e0b' },
  { name: 'ক্ল্যাসিক নেভি ব্লু (Navy Blue)', primary: '#1e3a8a', accent: '#0284c7' },
  { name: 'অলিভ গ্রিন (Olive Islamic)', primary: '#365314', accent: '#eab308' },
  { name: 'রয়্যাল ডার্ক মেরুন (Deep Maroon)', primary: '#701a75', accent: '#f59e0b' },
];

export const PublicWebsiteSettingsSection: React.FC = () => {
  const { settings, updateSettings } = useSettings();

  const currentWebSettings = settings.websiteSettings || {};

  const [form, setForm] = useState<PublicWebsiteSettings>({
    primaryColor: currentWebSettings.primaryColor || '#065f46',
    accentColor: currentWebSettings.accentColor || '#d97706',
    logoUrl: currentWebSettings.logoUrl || settings.logoUrl || '/logo.png',
    bannerUrl: currentWebSettings.bannerUrl || '',
    heroBadgeText: currentWebSettings.heroBadgeText || 'দ্বীনি ও যুগোপযোগী শিক্ষার সমন্বয়',
    heroTitle: currentWebSettings.heroTitle || settings.institutionName || 'জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা',
    heroSubtitle: currentWebSettings.heroSubtitle || settings.institutionNameEn || 'Jamia Madinatun Nur Islamia Madrasha',
    heroDescription: currentWebSettings.heroDescription || 'কুরআন-সুন্নাহর আলোয় চরিত্র গঠন, হিফজুল কুরআন এবং কিতাব বিভাগের মাধ্যমে সুযোগ্য আলেম ও হাফেজ গড়ে তোলাই আমাদের মূল লক্ষ্য। আদর্শ ও আধুনিক সুযোগ-সুবিধা সম্বলিত এক শান্তিময় পরিবেশ।',
    heroStat1Value: currentWebSettings.heroStat1Value || settings.establishedYear || '২০১৬ইং',
    heroStat1Label: currentWebSettings.heroStat1Label || 'প্রতিষ্ঠা সাল',
    heroStat2Value: currentWebSettings.heroStat2Value || '১০০%',
    heroStat2Label: currentWebSettings.heroStat2Label || 'হিফজ ও কিতাব',
    heroStat3Value: currentWebSettings.heroStat3Value || 'আবাসিক',
    heroStat3Label: currentWebSettings.heroStat3Label || 'ও অনাবাসিক সুবিধা',
    heroStat4Value: currentWebSettings.heroStat4Value || 'ডিজিটাল',
    heroStat4Label: currentWebSettings.heroStat4Label || 'ক্লাউড ERP পোর্টাল',
    aboutHeading: currentWebSettings.aboutHeading || 'জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসার পরিচিতি ও লক্ষ্য',
    aboutText1: currentWebSettings.aboutText1 || 'জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা দ্বীনি শিক্ষার এক নির্ভরযোগ্য শিক্ষাপ্রতিষ্ঠান। এটি সুন্নাতে নববীর আদর্শ ও কুরআনুল কারীমের শিক্ষাকে সমাজের সর্বস্তরে পৌঁছে দেওয়ার মহান ব্রত নিয়ে প্রতিষ্ঠিত হয়।',
    aboutText2: currentWebSettings.aboutText2 || 'এখানে প্রতিটি শিক্ষার্থীকে একজন আদর্শ ও নিষ্ঠাবান মুসলিম এবং দেশের সুনাগরিক হিসেবে গড়ে তুলতে আন্তরিক ও অভিজ্ঞ উস্তাদগণের মাধ্যমে যত্ন নেওয়া হয়। বিশুদ্ধ কুরআন তিলাওয়াত, মশ্ক, তাজবীদ, আরবি ভাষা ও ইসলামী ফিকাহর পাশাপাশি বাংলা, ইংরেজি ও গণিত শিক্ষা প্রদান করা হয়।',
    missionText: currentWebSettings.missionText || 'কুরআন ও হাদিসের বিশুদ্ধ জ্ঞানে সমৃদ্ধ, চরিত্রবান ও আমলদার আলেম ও হাফেজ সমাজ উপহার দেওয়া।',
    visionText: currentWebSettings.visionText || 'আধুনিক শিক্ষাব্যবস্থা ও ক্লাউড প্রযুক্তির সমন্বয়ে স্বচ্ছ, মানসম্মত ও অগ্রগামী ইসলামী শিক্ষাকেন্দ্র গড়ে তোলা।',
    muhtamimMessage: currentWebSettings.muhtamimMessage || `মুহতামিম / প্রধান: ${settings.authorizedSignatoryName || 'মাওলানা তামিম নূর'}`,
    nuraniDesc: currentWebSettings.nuraniDesc || 'সহজ পদ্ধতিতে বিশুদ্ধ উচ্চারণ, মাখরাজ ও তাজবীদের সাথে পবিত্র কুরআনুল কারীম নাজেরা তিলাওয়াত শিক্ষা। সাথে প্রাথমিক মাসায়েল ও দোয়া।',
    hifzDesc: currentWebSettings.hifzDesc || '৩০ পারা পূর্ণ হিফজ, নিয়মিত ছবক, আমপারা, সাতছবক ও শোনার সুশৃঙ্খল পাঠদান পদ্ধতি। আন্তর্জাতিক কেরাত ও হুসনুত তিলাওয়াত অনুশীলন।',
    kitabDesc: currentWebSettings.kitabDesc || 'ইবতেদায়ী থেকে শুরু করে আরবি ব্যাকরণ (নাহু, সরফ), আদব, ফিকাহ, তাফসীর ও হাদীসের পাঠদান। যুগোপযোগী বাংলা ও গণিত সিলেবাস।',
    dayCareDesc: currentWebSettings.dayCareDesc || 'কর্মজীবী অভিভাবকদের সন্তানদের জন্য বিশেষ যত্ন, নাস্তা, দুপুর ও সন্ধ্যার সার্বক্ষণিক তদারকিসহ ইসলামিক শিক্ষার বিশেষ ব্যবস্থাপনা।',
    facility1Title: currentWebSettings.facility1Title || 'স্বাস্থ্যসম্মত আবাসিক পরিবেশ',
    facility1Desc: currentWebSettings.facility1Desc || 'পর্যাপ্ত আলো-বাতাস সম্বলিত পরিচ্ছন্ন ক্লাসরুম ও ছাত্রাবাস। পুষ্টিকর ও হালাল খাবার ব্যবস্থা।',
    facility2Title: currentWebSettings.facility2Title || 'সিসিটিভি ও নিরাপত্তা',
    facility2Desc: currentWebSettings.facility2Desc || 'মাদরাসা ক্যাম্পাস সার্বক্ষণিক সিসিটিভি ক্যামেরা ও নিরাপত্তা কর্মীদের দ্বারা নিয়ন্ত্রিত।',
    facility3Title: currentWebSettings.facility3Title || 'সমৃদ্ধ কিতাবখানা ও লাইব্রেরি',
    facility3Desc: currentWebSettings.facility3Desc || 'কুরআন তাফসীর, সিরাত, ফিকাহ ও আরবি সাহিত্যের সমৃদ্ধ কিতাবখানা পাঠের অবারিত সুযোগ।',
    admissionProcedure: currentWebSettings.admissionProcedure || 'নূরানী ও কিতাব বিভাগে সরাসরি অফিস কাউন্টার থেকে ভর্তি ফরম সংগ্রহ করে ভর্তি সম্পন্ন করতে হয়। হিফজ বিভাগে মৌখিক তিলাওয়াত পরীক্ষা সাপেক্ষে ভর্তি নেওয়া হয়।',
    requiredDocuments: currentWebSettings.requiredDocuments || 'শিক্ষার্থীর অনলাইন জন্মনিবন্ধন সনদ, ২ কপি রঙিন ছবি ও পিতা-মাতার জাতীয় পরিচয়পত্রের ফটোকপি।',
    feeNoticeText: currentWebSettings.feeNoticeText || 'দরিদ্র ও এতিম শিক্ষার্থীদের জন্য মাদরাসা তহবিলের পক্ষ থেকে বিশেষ ছাড়ের ব্যবস্থা রয়েছে।',
    admissionCampaign: {
      enabled: currentWebSettings.admissionCampaign?.enabled ?? true,
      showAnnouncementBar: currentWebSettings.admissionCampaign?.showAnnouncementBar ?? true,
      showHomepageBanner: currentWebSettings.admissionCampaign?.showHomepageBanner ?? true,
      showMobileStickyButton: currentWebSettings.admissionCampaign?.showMobileStickyButton ?? true,
      announcementBarText: currentWebSettings.admissionCampaign?.announcementBarText || '📢 ভর্তি বিজ্ঞপ্তি: সকল বিভাগে সীমিত আসনে ভর্তি চলছে।',
      bannerMainHeading: currentWebSettings.admissionCampaign?.bannerMainHeading || 'ভর্তি চলছে!',
      bannerHighlightedHeading: currentWebSettings.admissionCampaign?.bannerHighlightedHeading || 'সকল বিভাগে সীমিত আসনে ভর্তি',
      bannerSupportingText: currentWebSettings.admissionCampaign?.bannerSupportingText || 'ইসলামী আদর্শ, নৈতিক শিক্ষা ও মানসম্মত পাঠদানের সমন্বয়ে আপনার সন্তানের সুন্দর ভবিষ্যৎ গড়তে আমাদের সঙ্গে যুক্ত হোন। আপনার সন্তানকে ইসলামী ও নৈতিক শিক্ষায় শিক্ষিত করতে আজই আমাদের মাদরাসায় ভর্তি কার্যক্রম সম্পন্ন করুন।',
      academicSession: currentWebSettings.admissionCampaign?.academicSession || '',
      startDate: currentWebSettings.admissionCampaign?.startDate || '',
      endDate: currentWebSettings.admissionCampaign?.endDate || '',
      eligibilityInfo: currentWebSettings.admissionCampaign?.eligibilityInfo || '',
      departmentAdmissionInfo: currentWebSettings.admissionCampaign?.departmentAdmissionInfo || '',
      residentialInfo: currentWebSettings.admissionCampaign?.residentialInfo || '',
      feeStructureInfo: currentWebSettings.admissionCampaign?.feeStructureInfo || '',
      pdfNoticeTitle: currentWebSettings.admissionCampaign?.pdfNoticeTitle || '',
      pdfNoticeUrl: currentWebSettings.admissionCampaign?.pdfNoticeUrl || '',
      applicationUrl: currentWebSettings.admissionCampaign?.applicationUrl || '',
    },
    contactPhone: currentWebSettings.contactPhone || settings.phone || '০১৬৭০৫২৯৩৩৩',
    contactEmail: currentWebSettings.contactEmail || settings.email || 'tamimnur908@gmail.com',
    contactAddress: currentWebSettings.contactAddress || settings.address || 'জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা, বাংলাদেশ',
    officeHours: currentWebSettings.officeHours || 'শনিবার - বৃহস্পতিবার: সকাল ৮:০০ - বিকাল ৫:০০',
    weeklyHoliday: currentWebSettings.weeklyHoliday || 'শুক্রবার: সাপ্তাহিক বন্ধ',
    verseArabic: currentWebSettings.verseArabic || 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    verseBengali: currentWebSettings.verseBengali || 'তোমাদের মধ্যে সর্বোত্তম ব্যক্তি সেই, যে নিজে কুরআন শিখে এবং অপরকে তা শিক্ষা দেয়।',
    verseReference: currentWebSettings.verseReference || 'সহীহ বুখারী: ৫০২৭',
    footerCopyright: currentWebSettings.footerCopyright || `${settings.institutionName || 'জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা'}। সর্বস্বত্ব সংরক্ষিত।`,
  });

  const [activeSubTab, setActiveSubTab] = useState<'brand' | 'hero' | 'about' | 'academics' | 'facilities' | 'admission' | 'contact' | 'footer'>('brand');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    setErrorMsg(null);

    try {
      await updateSettings({
        websiteSettings: form,
        // Also sync shared primary institution info if changed
        institutionName: form.heroTitle || settings.institutionName,
        institutionNameEn: form.heroSubtitle || settings.institutionNameEn,
        phone: form.contactPhone || settings.phone,
        email: form.contactEmail || settings.email,
        address: form.contactAddress || settings.address,
        logoUrl: form.logoUrl || settings.logoUrl,
      });

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err: any) {
      console.error("Error saving website settings:", err);
      setErrorMsg(err?.message || 'সেটিংস সংরক্ষণ করতে সমস্যা হয়েছে।');
    } finally {
      setSaving(false);
    }
  };

  const applyPreset = (preset: typeof COLOR_PRESETS[0]) => {
    setForm((prev) => ({
      ...prev,
      primaryColor: preset.primary,
      accentColor: preset.accent,
    }));
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 space-y-6 font-bengali">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-emerald-700" />
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              পাবলিক ওয়েবসাইট সেটিংস ও ব্রান্ডিং কন্ট্রোল (Public Website Settings)
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            মাদরাসার পাবলিক হোমপেজের ব্রান্ড কালার, টেক্সট, লোগো, ব্যানার, নোটিশ ও সেকশনগুলোর কনটেন্ট এখান থেকে পরিচালনা করুন
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5"
          >
            <span>লাইভ সাইট দেখুন</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={() => handleSave()}
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition shadow-md flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>সংরক্ষণ হচ্ছে...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>সেভ করুন</span>
              </>
            )}
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>পাবলিক ওয়েবসাইটের সকল সেটিংস ও পরিবর্তন সফলভাবে ক্লাউডে সংরক্ষিত হয়েছে! লাইভ সাইটে রিলোড দিয়ে পরিবর্তন দেখতে পারেন।</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Sub Navigation Tabs */}
      <div className="flex flex-wrap bg-slate-100 p-1.5 rounded-2xl text-xs font-bold gap-1">
        {[
          { id: 'brand', label: 'ব্র্যান্ড ও কালার', icon: Palette },
          { id: 'hero', label: 'হিরো ব্যানার ও স্লোগান', icon: Sparkles },
          { id: 'about', label: 'পরিচিতি ও লক্ষ্য', icon: BookOpen },
          { id: 'academics', label: 'একাডেমিক বিভাগ', icon: GraduationCap },
          { id: 'facilities', label: 'সুযোগ-সুবিধা', icon: Building2 },
          { id: 'admission', label: 'ভর্তি তথ্য ও ফি', icon: FileText },
          { id: 'contact', label: 'যোগাযোগ ও সময়সূচী', icon: Phone },
          { id: 'footer', label: 'ফুটার ও কুরআনের বাণী', icon: Heart },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition ${
                isActive
                  ? 'bg-white text-emerald-800 shadow-xs font-black'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: BRAND & COLORS */}
      {activeSubTab === 'brand' && (
        <div className="space-y-6 pt-2">
          {/* Preset Buttons */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
            <h3 className="font-bold text-xs text-slate-800 flex items-center gap-2">
              <Palette className="w-4 h-4 text-emerald-700" />
              <span>থিম কালার প্রিসেট (এক ক্লিকে কালার স্কিম নির্বাচন করুন)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {COLOR_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white hover:border-emerald-600 hover:shadow-xs transition text-left text-xs"
                >
                  <span className="font-bold text-slate-800">{preset.name}</span>
                  <div className="flex gap-1.5 items-center">
                    <span className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: preset.primary }} />
                    <span className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: preset.accent }} />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Color & Logo Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
            <div className="p-4 rounded-2xl border border-slate-200 space-y-3">
              <label className="block font-bold text-slate-800">প্রাথমিক ব্র্যান্ড কালার (Primary Brand Color)</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.primaryColor || '#065f46'}
                  onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                  className="w-10 h-10 rounded-xl cursor-pointer border border-slate-300 p-0.5"
                />
                <input
                  type="text"
                  value={form.primaryColor || ''}
                  onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                  placeholder="#065f46"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-sans font-bold"
                />
              </div>
              <p className="text-[11px] text-slate-500">হোমপেজের হেডার, বাটন এবং মূল টাইটেলের প্রধান রঙ।</p>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 space-y-3">
              <label className="block font-bold text-slate-800">অ্যাকসেন্ট / হাইলাইট কালার (Accent Gold Color)</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.accentColor || '#d97706'}
                  onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                  className="w-10 h-10 rounded-xl cursor-pointer border border-slate-300 p-0.5"
                />
                <input
                  type="text"
                  value={form.accentColor || ''}
                  onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                  placeholder="#d97706"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-sans font-bold"
                />
              </div>
              <p className="text-[11px] text-slate-500">বিশেষ পরিসংখ্যান, হাইলাইট ব্যাজ ও আইকনের গোল্ডেন রঙ।</p>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 space-y-3 sm:col-span-2">
              <label className="block font-bold text-slate-800">মাদরাসা লোগো URL (Logo Image URL)</label>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-50 p-1 border border-slate-200 shrink-0 flex items-center justify-center">
                  <img src={form.logoUrl || '/logo.png'} alt="Preview" className="w-full h-full object-contain" />
                </div>
                <input
                  type="text"
                  value={form.logoUrl || ''}
                  onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                  placeholder="/logo.png বা অনলাইন ইমেজ লিংক"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-sans text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: HERO BANNER & HEADLINES */}
      {activeSubTab === 'hero' && (
        <div className="space-y-4 text-xs pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">হিরো টপ ব্যাজ টেক্সট (Top Badge Tagline)</label>
              <input
                type="text"
                value={form.heroBadgeText || ''}
                onChange={(e) => setForm({ ...form, heroBadgeText: e.target.value })}
                placeholder="দ্বীনি ও যুগোপযোগী শিক্ষার সমন্বয়"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">মাদরাসার মূল নাম / বড় শিরোনাম (Main Headline)</label>
              <input
                type="text"
                value={form.heroTitle || ''}
                onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
                placeholder="জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা"
                className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">ইংরেজি সাবটাইটেল (Subtitle / English Name)</label>
              <input
                type="text"
                value={form.heroSubtitle || ''}
                onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
                placeholder="Jamia Madinatun Nur Islamia Madrasha"
                className="w-full p-2.5 rounded-xl border border-slate-300 font-sans"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">হিরো সংক্ষিপ্ত বর্ণনা (Hero Description)</label>
              <textarea
                rows={3}
                value={form.heroDescription || ''}
                onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
                placeholder="কুরআন-সুন্নাহর আলোয় চরিত্র গঠন..."
                className="w-full p-2.5 rounded-xl border border-slate-300 leading-relaxed"
              />
            </div>
          </div>

          {/* 4 Stat Badges */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-bold text-xs text-slate-800">হিরো সেকশনের ৪টি পরিসংখ্যান ব্যাজ (4 Highlight Stats)</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-2.5 bg-white rounded-xl border border-slate-200 space-y-1.5">
                <label className="text-[10px] text-slate-400 font-bold uppercase">স্ট্যাট ১</label>
                <input
                  type="text"
                  value={form.heroStat1Value || ''}
                  onChange={(e) => setForm({ ...form, heroStat1Value: e.target.value })}
                  placeholder="২০১৬ইং"
                  className="w-full p-1.5 rounded-lg border border-slate-300 font-bold text-xs"
                />
                <input
                  type="text"
                  value={form.heroStat1Label || ''}
                  onChange={(e) => setForm({ ...form, heroStat1Label: e.target.value })}
                  placeholder="প্রতিষ্ঠা সাল"
                  className="w-full p-1.5 rounded-lg border border-slate-300 text-[11px]"
                />
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-slate-200 space-y-1.5">
                <label className="text-[10px] text-slate-400 font-bold uppercase">স্ট্যাট ২</label>
                <input
                  type="text"
                  value={form.heroStat2Value || ''}
                  onChange={(e) => setForm({ ...form, heroStat2Value: e.target.value })}
                  placeholder="১০০%"
                  className="w-full p-1.5 rounded-lg border border-slate-300 font-bold text-xs"
                />
                <input
                  type="text"
                  value={form.heroStat2Label || ''}
                  onChange={(e) => setForm({ ...form, heroStat2Label: e.target.value })}
                  placeholder="হিফজ ও কিতাব"
                  className="w-full p-1.5 rounded-lg border border-slate-300 text-[11px]"
                />
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-slate-200 space-y-1.5">
                <label className="text-[10px] text-slate-400 font-bold uppercase">স্ট্যাট ৩</label>
                <input
                  type="text"
                  value={form.heroStat3Value || ''}
                  onChange={(e) => setForm({ ...form, heroStat3Value: e.target.value })}
                  placeholder="আবাসিক"
                  className="w-full p-1.5 rounded-lg border border-slate-300 font-bold text-xs"
                />
                <input
                  type="text"
                  value={form.heroStat3Label || ''}
                  onChange={(e) => setForm({ ...form, heroStat3Label: e.target.value })}
                  placeholder="ও অনাবাসিক সুবিধা"
                  className="w-full p-1.5 rounded-lg border border-slate-300 text-[11px]"
                />
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-slate-200 space-y-1.5">
                <label className="text-[10px] text-slate-400 font-bold uppercase">স্ট্যাট ৪</label>
                <input
                  type="text"
                  value={form.heroStat4Value || ''}
                  onChange={(e) => setForm({ ...form, heroStat4Value: e.target.value })}
                  placeholder="ডিজিটাল"
                  className="w-full p-1.5 rounded-lg border border-slate-300 font-bold text-xs"
                />
                <input
                  type="text"
                  value={form.heroStat4Label || ''}
                  onChange={(e) => setForm({ ...form, heroStat4Label: e.target.value })}
                  placeholder="ক্লাউড ERP পোর্টাল"
                  className="w-full p-1.5 rounded-lg border border-slate-300 text-[11px]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: ABOUT, MISSION & VISION */}
      {activeSubTab === 'about' && (
        <div className="space-y-4 text-xs pt-2">
          <div>
            <label className="block font-bold text-slate-700 mb-1">পরিচিতি সেকশন শিরোনাম (About Heading)</label>
            <input
              type="text"
              value={form.aboutHeading || ''}
              onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
              placeholder="জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসার পরিচিতি ও লক্ষ্য"
              className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">পরিচিতি বিস্তারিত অনুচ্ছেদ ১ (Paragraph 1)</label>
            <textarea
              rows={3}
              value={form.aboutText1 || ''}
              onChange={(e) => setForm({ ...form, aboutText1: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 leading-relaxed"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">পরিচিতি বিস্তারিত অনুচ্ছেদ ২ (Paragraph 2)</label>
            <textarea
              rows={3}
              value={form.aboutText2 || ''}
              onChange={(e) => setForm({ ...form, aboutText2: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block font-bold text-slate-700 mb-1">মিশন বিবরণী (Mission Statement)</label>
              <textarea
                rows={3}
                value={form.missionText || ''}
                onChange={(e) => setForm({ ...form, missionText: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">ভিশন বিবরণী (Vision Statement)</label>
              <textarea
                rows={3}
                value={form.visionText || ''}
                onChange={(e) => setForm({ ...form, visionText: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: ACADEMIC PROGRAMS */}
      {activeSubTab === 'academics' && (
        <div className="space-y-4 text-xs pt-2">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="font-bold text-slate-800">১. নূরানী ও নাজেরা বিভাগ</h4>
            <textarea
              rows={2}
              value={form.nuraniDesc || ''}
              onChange={(e) => setForm({ ...form, nuraniDesc: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
            />
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="font-bold text-slate-800">২. হিফজুল কুরআন বিভাগ</h4>
            <textarea
              rows={2}
              value={form.hifzDesc || ''}
              onChange={(e) => setForm({ ...form, hifzDesc: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
            />
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="font-bold text-slate-800">৩. কিতাব বিভাগ (দরসে নেজামী)</h4>
            <textarea
              rows={2}
              value={form.kitabDesc || ''}
              onChange={(e) => setForm({ ...form, kitabDesc: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
            />
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="font-bold text-slate-800">৪. ডে-কেয়ার ও স্পেশাল শিফট</h4>
            <textarea
              rows={2}
              value={form.dayCareDesc || ''}
              onChange={(e) => setForm({ ...form, dayCareDesc: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
            />
          </div>
        </div>
      )}

      {/* SUB-TAB 5: FACILITIES */}
      {activeSubTab === 'facilities' && (
        <div className="space-y-4 text-xs pt-2">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <label className="block font-bold text-slate-700">সুবিধা ১ শিরোনাম ও বিবরণ</label>
            <input
              type="text"
              value={form.facility1Title || ''}
              onChange={(e) => setForm({ ...form, facility1Title: e.target.value })}
              className="w-full p-2 rounded-xl border border-slate-300 font-bold bg-white mb-1.5"
            />
            <textarea
              rows={2}
              value={form.facility1Desc || ''}
              onChange={(e) => setForm({ ...form, facility1Desc: e.target.value })}
              className="w-full p-2 rounded-xl border border-slate-300 bg-white"
            />
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <label className="block font-bold text-slate-700">সুবিধা ২ শিরোনাম ও বিবরণ</label>
            <input
              type="text"
              value={form.facility2Title || ''}
              onChange={(e) => setForm({ ...form, facility2Title: e.target.value })}
              className="w-full p-2 rounded-xl border border-slate-300 font-bold bg-white mb-1.5"
            />
            <textarea
              rows={2}
              value={form.facility2Desc || ''}
              onChange={(e) => setForm({ ...form, facility2Desc: e.target.value })}
              className="w-full p-2 rounded-xl border border-slate-300 bg-white"
            />
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <label className="block font-bold text-slate-700">সুবিধা ৩ শিরোনাম ও বিবরণ</label>
            <input
              type="text"
              value={form.facility3Title || ''}
              onChange={(e) => setForm({ ...form, facility3Title: e.target.value })}
              className="w-full p-2 rounded-xl border border-slate-300 font-bold bg-white mb-1.5"
            />
            <textarea
              rows={2}
              value={form.facility3Desc || ''}
              onChange={(e) => setForm({ ...form, facility3Desc: e.target.value })}
              className="w-full p-2 rounded-xl border border-slate-300 bg-white"
            />
          </div>
        </div>
      )}

      {/* SUB-TAB 6: ADMISSION & FEES + CAMPAIGN CONTROLS */}
      {activeSubTab === 'admission' && (
        <div className="space-y-5 text-xs pt-2">
          {/* Campaign Visibility Toggles */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
            <h4 className="font-extrabold text-emerald-950 text-sm">ভর্তি ক্যাম্পেইন নিয়ন্ত্রণ (Admission Campaign Controls)</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { key: 'enabled', label: 'ভর্তি ক্যাম্পেইন চালু রাখুন' },
                { key: 'showAnnouncementBar', label: 'টপ নোটিস বার দেখান' },
                { key: 'showHomepageBanner', label: 'হোমপেজ ভর্তি ব্যানার দেখান' },
                { key: 'showMobileStickyButton', label: 'মোবাইল স্টিকি বাটন দেখান' },
              ].map((toggle) => {
                const camp = form.admissionCampaign || {};
                const checked = (camp as Record<string, any>)[toggle.key] !== false;
                return (
                  <label key={toggle.key} className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-emerald-200/80 cursor-pointer font-bold text-slate-800">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          admissionCampaign: {
                            ...camp,
                            [toggle.key]: e.target.checked,
                          },
                        })
                      }
                      className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                    />
                    <span>{toggle.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Headings & Announcement Text */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">টপ অ্যানাউন্সমেন্ট বার লেখা (Global Announcement Bar)</label>
              <input
                type="text"
                value={form.admissionCampaign?.announcementBarText || ''}
                onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), announcementBarText: e.target.value } })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">মূল শিরোনাম (Main Heading)</label>
              <input
                type="text"
                value={form.admissionCampaign?.bannerMainHeading || ''}
                onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), bannerMainHeading: e.target.value } })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">হাইলাইটেড শিরোনাম (Highlighted Heading)</label>
              <input
                type="text"
                value={form.admissionCampaign?.bannerHighlightedHeading || ''}
                onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), bannerHighlightedHeading: e.target.value } })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">সহায়ক বিবরণ (Supporting Text)</label>
              <textarea
                rows={2}
                value={form.admissionCampaign?.bannerSupportingText || ''}
                onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), bannerSupportingText: e.target.value } })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">শিক্ষাবর্ষ (Academic Session — ঐচ্ছিক)</label>
              <input
                type="text"
                value={form.admissionCampaign?.academicSession || ''}
                onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), academicSession: e.target.value } })}
                placeholder="যেমন: ২০২৬-২০২৭"
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 mb-1">শুরুর তারিখ (Start Date)</label>
                <input
                  type="date"
                  value={form.admissionCampaign?.startDate || ''}
                  onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), startDate: e.target.value } })}
                  className="w-full p-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">শেষ তারিখ (End Date)</label>
                <input
                  type="date"
                  value={form.admissionCampaign?.endDate || ''}
                  onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), endDate: e.target.value } })}
                  className="w-full p-2 rounded-xl border border-slate-300"
                />
              </div>
            </div>
          </div>

          {/* Verified Admission Page Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">ভর্তি যোগ্যতা (Eligibility Info)</label>
              <textarea
                rows={2}
                value={form.admissionCampaign?.eligibilityInfo || ''}
                onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), eligibilityInfo: e.target.value } })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">বিভাগভিত্তিক ভর্তি তথ্য (Department Info)</label>
              <textarea
                rows={2}
                value={form.admissionCampaign?.departmentAdmissionInfo || ''}
                onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), departmentAdmissionInfo: e.target.value } })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">আবাসিক / অনাবাসিক / ডে-কেয়ার তথ্য</label>
              <textarea
                rows={2}
                value={form.admissionCampaign?.residentialInfo || ''}
                onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), residentialInfo: e.target.value } })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">ভর্তি ফি ও অন্যান্য খরচ (Fee Structure)</label>
              <textarea
                rows={2}
                value={form.admissionCampaign?.feeStructureInfo || ''}
                onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), feeStructureInfo: e.target.value } })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">PDF বিজ্ঞপ্তির শিরোনাম (PDF Title)</label>
              <input
                type="text"
                value={form.admissionCampaign?.pdfNoticeTitle || ''}
                onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), pdfNoticeTitle: e.target.value } })}
                placeholder="যেমন: ভর্তি বিজ্ঞপ্তি PDF"
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">PDF বিজ্ঞপ্তি লিংক (PDF URL)</label>
              <input
                type="url"
                value={form.admissionCampaign?.pdfNoticeUrl || ''}
                onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), pdfNoticeUrl: e.target.value } })}
                placeholder="https://..."
                className="w-full p-2.5 rounded-xl border border-slate-300 font-sans"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">কাস্টম আবেদন লিংক (ঐচ্ছিক — খালি রাখলে বিল্ট-ইন ফরম খুলবে)</label>
              <input
                type="url"
                value={form.admissionCampaign?.applicationUrl || ''}
                onChange={(e) => setForm({ ...form, admissionCampaign: { ...(form.admissionCampaign || {}), applicationUrl: e.target.value } })}
                placeholder="https://..."
                className="w-full p-2.5 rounded-xl border border-slate-300 font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">ভর্তি নিয়মাবলী ও প্রক্রিয়া (Admission Guidelines)</label>
            <textarea
              rows={3}
              value={form.admissionProcedure || ''}
              onChange={(e) => setForm({ ...form, admissionProcedure: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">প্রয়োজনীয় কাগজপত্র (Required Documents)</label>
            <textarea
              rows={3}
              value={form.requiredDocuments || ''}
              onChange={(e) => setForm({ ...form, requiredDocuments: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">ফি সংক্রান্ত বিশেষ ছাড় / নোটিশ (Fee Discount Note)</label>
            <textarea
              rows={2}
              value={form.feeNoticeText || ''}
              onChange={(e) => setForm({ ...form, feeNoticeText: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>
        </div>
      )}

      {/* SUB-TAB 7: CONTACT & OFFICE HOURS */}
      {activeSubTab === 'contact' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
          <div>
            <label className="block font-bold text-slate-700 mb-1">যোগাযোগ মোবাইল নম্বর</label>
            <input
              type="text"
              value={form.contactPhone || ''}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              placeholder="০১৬৭০৫২৯৩৩৩"
              className="w-full p-2.5 rounded-xl border border-slate-300 font-sans"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">অফিসিয়াল ইমেইল</label>
            <input
              type="email"
              value={form.contactEmail || ''}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              placeholder="tamimnur908@gmail.com"
              className="w-full p-2.5 rounded-xl border border-slate-300 font-sans"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-bold text-slate-700 mb-1">মাদরাসার সম্পূর্ণ ঠিকানা</label>
            <input
              type="text"
              value={form.contactAddress || ''}
              onChange={(e) => setForm({ ...form, contactAddress: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">অফিস সময়সূচী</label>
            <input
              type="text"
              value={form.officeHours || ''}
              onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
              placeholder="শনিবার - বৃহস্পতিবার: সকাল ৮:০০ - বিকাল ৫:০০"
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">সাপ্তাহিক ছুটির দিন</label>
            <input
              type="text"
              value={form.weeklyHoliday || ''}
              onChange={(e) => setForm({ ...form, weeklyHoliday: e.target.value })}
              placeholder="শুক্রবার: সাপ্তাহিক বন্ধ"
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>
        </div>
      )}

      {/* SUB-TAB 8: FOOTER & QURANIC VERSE */}
      {activeSubTab === 'footer' && (
        <div className="space-y-4 text-xs pt-2">
          <div>
            <label className="block font-bold text-slate-700 mb-1">কুরআনের আয়াত বা হাদিস (আরবি)</label>
            <input
              type="text"
              value={form.verseArabic || ''}
              onChange={(e) => setForm({ ...form, verseArabic: e.target.value })}
              placeholder="بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
              className="w-full p-2.5 rounded-xl border border-slate-300 font-serif text-sm"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">বাংলা অর্থ ও তাৎপর্য</label>
            <textarea
              rows={2}
              value={form.verseBengali || ''}
              onChange={(e) => setForm({ ...form, verseBengali: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">সূত্র / রেফারেন্স</label>
              <input
                type="text"
                value={form.verseReference || ''}
                onChange={(e) => setForm({ ...form, verseReference: e.target.value })}
                placeholder="সহীহ বুখারী: ৫০২৭"
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">ফুটার কপিরাইট টেক্সট</label>
              <input
                type="text"
                value={form.footerCopyright || ''}
                onChange={(e) => setForm({ ...form, footerCopyright: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>
        </div>
      )}

      {/* Bottom Save Bar */}
      <div className="pt-4 border-t border-slate-200 flex justify-end">
        <button
          onClick={() => handleSave()}
          disabled={saving}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-800 hover:from-emerald-800 hover:to-teal-900 text-white font-bold text-xs sm:text-sm transition shadow-md flex items-center gap-2 disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>সংরক্ষণ হচ্ছে...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>পাবলিক ওয়েবসাইটের সকল সেটিংস সংরক্ষণ করুন</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
