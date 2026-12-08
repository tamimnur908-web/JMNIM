import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { InstitutionSettings } from '../types';

export const DEFAULT_SETTINGS: InstitutionSettings = {
  institutionName: "জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা",
  institutionNameEn: "Jamia Madinatun Nur Islamia Madrasah",
  establishedYear: "২০১৬ইং",
  logoUrl: "/logo.png",
  address: "JMNIN",
  phone: "01670529333",
  email: "tamimnur908@gmail.com",
  gpsLat: 23.8103, // Editable from Admin Settings
  gpsLng: 90.4125, // Editable from Admin Settings
  allowedRadiusMeters: 100, // Editable from Admin Settings
  dailyCheckInTime: "08:30",
  dailyCheckOutTime: "11:30",
  lateGraceMinutes: 15, // Editable from Admin Settings
  weeklyHolidays: ["Friday"],
  currentSessionId: "2024-2025",
  currencySymbol: "৳",
  feePricingMethod: 'general',
  generalFees: {
    residential: 3500,
    non_residential: 1500,
    day_care: 2200,
  },
  autoCheckOutEnabled: true,
  autoCheckOutWaitingMinutes: 30,
  autoCheckOutNotifyAdmin: true,
  autoCheckOutNotifyTeacher: true,
  missedCheckOutNotifyAdmin: true,
  missedCheckOutNotifyTeacher: true,
  authorizedSignatoryName: "মাওলানা তামিম নূর",
  authorizedSignatoryTitle: "মুহতামিম / প্রধান হিসাবরক্ষক",
  authorizedSignatoryType: "text",
  authorizedSignatorySignatureUrl: "",
  authorizedSignatorySealUrl: "",
  websiteSettings: {
    primaryColor: '#065f46',
    accentColor: '#d97706',
    logoUrl: '/logo.png',
    bannerUrl: '',
    heroBadgeText: 'দ্বীনি ও যুগোপযোগী শিক্ষার সমন্বয়',
    heroTitle: 'জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা',
    heroSubtitle: 'Jamia Madinatun Nur Islamia Madrasah',
    heroDescription: 'পবিত্র কুরআন ও সুন্নাহর আলোকে ইলম অর্জন, নৈতিক চরিত্র গঠন এবং আদর্শ মানুষ হিসেবে গড়ে ওঠার প্রত্যয়ে আমাদের শিক্ষাকার্যক্রম পরিচালিত হয়।',
    heroStat1Value: '২০১৬ইং',
    heroStat1Label: 'প্রতিষ্ঠা সাল',
    heroStat2Value: '১০০%',
    heroStat2Label: 'হিফজ ও কিতাব মান',
    heroStat3Value: 'আবাসিক',
    heroStat3Label: 'ও অনাবাসিক ব্যবস্থা',
    heroStat4Value: 'ডিজিটাল',
    heroStat4Label: 'ক্লাউড ERP পোর্টাল',
    aboutHeading: 'জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসার পরিচিতি ও লক্ষ্য',
    aboutText1: 'জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা দ্বীনি শিক্ষার এক নির্ভরযোগ্য শিক্ষাপ্রতিষ্ঠান। এটি সুন্নাতে নববীর আদর্শ ও কুরআনুল কারীমের শিক্ষাকে সমাজের সর্বস্তরে পৌঁছে দেওয়ার মহান ব্রত নিয়ে প্রতিষ্ঠিত হয়।',
    aboutText2: 'এখানে প্রতিটি শিক্ষার্থীকে একজন আদর্শ ও নিষ্ঠাবান মুসলিম এবং দেশের সুনাগরিক হিসেবে গড়ে তুলতে আন্তরিক ও অভিজ্ঞ উস্তাদগণের মাধ্যমে যত্ন নেওয়া হয়। বিশুদ্ধ কুরআন তিলাওয়াত, মশ্ক, তাজবীদ, আরবি ভাষা ও ইসলামী ফিকাহর পাশাপাশি বাংলা, ইংরেজি ও গণিত শিক্ষা প্রদান করা হয়।',
    missionText: 'কুরআন ও হাদিসের বিশুদ্ধ জ্ঞানে সমৃদ্ধ, চরিত্রবান ও আমলদার আলেম ও হাফেজ সমাজ উপহার দেওয়া।',
    visionText: 'আধুনিক শিক্ষাব্যবস্থা ও ক্লাউড প্রযুক্তির সমন্বয়ে স্বচ্ছ, মানসম্মত ও অগ্রগামী ইসলামী শিক্ষাকেন্দ্র গড়ে তোলা।',
    muhtamimMessage: 'মুহতামিম / প্রধান: মাওলানা তামিম নূর',
    nuraniDesc: 'সহজ পদ্ধতিতে বিশুদ্ধ উচ্চারণ, মাখরাজ ও তাজবীদের সাথে পবিত্র কুরআনুল কারীম নাজেরা তিলাওয়াত শিক্ষা। সাথে প্রাথমিক মাসায়েল ও দোয়া।',
    hifzDesc: '৩০ পারা পূর্ণ হিফজ, নিয়মিত ছবক, আমপারা, সাতছবক ও শোনার সুশৃঙ্খল পাঠদান পদ্ধতি। আন্তর্জাতিক কেরাত ও হুসনুত তিলাওয়াত অনুশীলন।',
    kitabDesc: 'ইবতেদায়ী থেকে শুরু করে আরবি ব্যাকরণ (নাহু, সরফ), আদব, ফিকাহ, তাফসীর ও হাদীসের পাঠদান। যুগোপযোগী বাংলা ও গণিত সিলেবাস।',
    dayCareDesc: 'কর্মজীবী অভিভাবকদের সন্তানদের জন্য বিশেষ যত্ন, নাস্তা, দুপুর ও সন্ধ্যার সার্বক্ষণিক তদারকিসহ ইসলামিক শিক্ষার বিশেষ ব্যবস্থাপনা।',
    facility1Title: 'স্বাস্থ্যসম্মত আবাসিক পরিবেশ',
    facility1Desc: 'পর্যাপ্ত আলো-বাতাস সম্বলিত পরিচ্ছন্ন ক্লাসরুম ও ছাত্রাবাস। পুষ্টিকর ও হালাল খাবার ব্যবস্থা।',
    facility2Title: 'সিসিটিভি ও নিরাপত্তা',
    facility2Desc: 'মাদরাসা ক্যাম্পাস সার্বক্ষণিক সিসিটিভি ক্যামেরা ও নিরাপত্তা কর্মীদের দ্বারা নিয়ন্ত্রিত।',
    facility3Title: 'সমৃদ্ধ কিতাবখানা ও লাইব্রেরি',
    facility3Desc: 'কুরআন তাফসীর, সিরাত, ফিকাহ ও আরবি সাহিত্যের সমৃদ্ধ কিতাবখানা পাঠের অবারিত সুযোগ।',
    admissionProcedure: 'নূরানী ও কিতাব বিভাগে সরাসরি অফিস কাউন্টার থেকে ভর্তি ফরম সংগ্রহ করে ভর্তি সম্পন্ন করতে হয়। হিফজ বিভাগে মৌখিক তিলাওয়াত পরীক্ষা সাপেক্ষে ভর্তি নেওয়া হয়।',
    requiredDocuments: 'শিক্ষার্থীর অনলাইন জন্মনিবন্ধন সনদ, ২ কপি রঙিন ছবি ও পিতা-মাতার জাতীয় পরিচয়পত্রের ফটোকপি।',
    feeNoticeText: 'দরিদ্র ও এতিম শিক্ষার্থীদের জন্য মাদরাসা তহবিলের পক্ষ থেকে বিশেষ ছাড়ের ব্যবস্থা রয়েছে।',
    admissionCampaign: {
      enabled: true,
      showAnnouncementBar: true,
      showHomepageBanner: true,
      showMobileStickyButton: true,
      announcementBarText: '📢 ভর্তি বিজ্ঞপ্তি: সকল বিভাগে সীমিত আসনে ভর্তি চলছে।',
      bannerMainHeading: 'ভর্তি চলছে!',
      bannerHighlightedHeading: 'সকল বিভাগে সীমিত আসনে ভর্তি',
      bannerSupportingText: 'ইসলামী আদর্শ, নৈতিক শিক্ষা ও মানসম্মত পাঠদানের সমন্বয়ে আপনার সন্তানের সুন্দর ভবিষ্যৎ গড়তে আমাদের সঙ্গে যুক্ত হোন। আপনার সন্তানকে ইসলামী ও নৈতিক শিক্ষায় শিক্ষিত করতে আজই আমাদের মাদরাসায় ভর্তি কার্যক্রম সম্পন্ন করুন।',
      academicSession: '',
      startDate: '',
      endDate: '',
      eligibilityInfo: '',
      departmentAdmissionInfo: '',
      residentialInfo: '',
      feeStructureInfo: '',
      pdfNoticeTitle: '',
      pdfNoticeUrl: '',
      applicationUrl: '',
    },
    contactPhone: '০১৬৭০৫২৯৩৩৩',
    contactEmail: 'tamimnur908@gmail.com',
    contactAddress: 'জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা, বাংলাদেশ',
    officeHours: 'শনিবার - বৃহস্পতিবার: সকাল ৮:০০ - বিকাল ৫:০০',
    weeklyHoliday: 'শুক্রবার: সাপ্তাহিক বন্ধ',
    verseArabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    verseBengali: 'তোমাদের মধ্যে সর্বোত্তম ব্যক্তি সেই, যে নিজে কুরআন শিখে এবং অপরকে তা শিক্ষা দেয়।',
    verseReference: 'সহীহ বুখারী: ৫০২৭',
    footerCopyright: 'জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা। সর্বস্বত্ব সংরক্ষিত।',
  },
};

interface SettingsContextType {
  settings: InstitutionSettings;
  loading: boolean;
  updateSettings: (newSettings: Partial<InstitutionSettings>) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<InstitutionSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const docRef = doc(db, 'institution_settings', 'default');
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setSettings({ ...DEFAULT_SETTINGS, ...docSnap.data() });
      } else {
        // Document doesn't exist yet, seed with defaults
        setDoc(docRef, DEFAULT_SETTINGS).catch(console.error);
        setSettings(DEFAULT_SETTINGS);
      }
      setLoading(false);
    }, (error) => {
      console.warn("Could not load remote settings; using defaults:", error);
      setSettings(DEFAULT_SETTINGS);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateSettings = async (newSettings: Partial<InstitutionSettings>) => {
    const updated = { ...settings, ...newSettings, updatedAt: new Date().toISOString() };
    const docRef = doc(db, 'institution_settings', 'default');
    await setDoc(docRef, updated, { merge: true });
    setSettings(updated);
  };

  return (
    <SettingsContext.Provider value={{ settings, loading, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within a SettingsProvider');
  return ctx;
};
