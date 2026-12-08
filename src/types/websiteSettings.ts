export interface PublicWebsiteSettings {
  // Brand & Colors
  primaryColor?: string; // e.g. '#065f46'
  accentColor?: string; // e.g. '#d97706'
  logoUrl?: string;
  bannerUrl?: string;

  // Hero Section
  heroBadgeText?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroDescription?: string;
  heroStat1Value?: string;
  heroStat1Label?: string;
  heroStat2Value?: string;
  heroStat2Label?: string;
  heroStat3Value?: string;
  heroStat3Label?: string;
  heroStat4Value?: string;
  heroStat4Label?: string;

  // About Section
  aboutHeading?: string;
  aboutText1?: string;
  aboutText2?: string;
  missionText?: string;
  visionText?: string;
  muhtamimMessage?: string;

  // Academic Programs
  nuraniDesc?: string;
  hifzDesc?: string;
  kitabDesc?: string;
  dayCareDesc?: string;

  // Facilities
  facility1Title?: string;
  facility1Desc?: string;
  facility2Title?: string;
  facility2Desc?: string;
  facility3Title?: string;
  facility3Desc?: string;

  // Admission & Fees Guidelines
  admissionProcedure?: string;
  requiredDocuments?: string;
  feeNoticeText?: string;

  // Admission Campaign Controls (Admin-managed)
  admissionCampaign?: {
    enabled?: boolean;
    showAnnouncementBar?: boolean;
    showHomepageBanner?: boolean;
    showMobileStickyButton?: boolean;
    announcementBarText?: string;
    bannerMainHeading?: string;
    bannerHighlightedHeading?: string;
    bannerSupportingText?: string;
    academicSession?: string;
    startDate?: string;
    endDate?: string;
    eligibilityInfo?: string;
    departmentAdmissionInfo?: string;
    residentialInfo?: string;
    feeStructureInfo?: string;
    pdfNoticeTitle?: string;
    pdfNoticeUrl?: string;
    applicationUrl?: string;
  };

  // Contact & Office Schedule
  contactPhone?: string;
  contactEmail?: string;
  contactAddress?: string;
  officeHours?: string;
  weeklyHoliday?: string;

  // Footer Quranic Verse / Banner
  verseArabic?: string;
  verseBengali?: string;
  verseReference?: string;
  footerCopyright?: string;
}
