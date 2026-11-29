import { useLanguage } from '../context/LanguageContext';

export interface PublicTranslations {
  // Common & Top Bar
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  established: string;
  teacherCareer: string;
  langSwitchBn: string;
  langSwitchEn: string;
  brandName: string;
  brandSubtitle: string;
  officialTagline: string;
  officialPhilosophy: string;
  officialMessage: string;
  officialPledge: string;
  currency: string;

  // Nav Links
  navHome: string;
  navAbout: string;
  navAcademics: string;
  navTeachers: string;
  navAdmission: string;
  navNotices: string;
  navResults: string;
  navGallery: string;
  navNews: string;
  navContact: string;
  navLogin: string;

  // Hero Section
  heroBadge: string;
  heroHeading: string;
  heroSubtitle: string;
  heroTagline: string;
  heroIntroduction: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroPillar1: string;
  heroPillar2: string;
  heroPillar3: string;
  heroPillar4: string;

  // About Section
  aboutTag: string;
  aboutHeading: string;
  aboutP1: string;
  aboutP2: string;
  aboutMissionTitle: string;
  aboutMissionDesc: string;
  aboutVisionTitle: string;
  aboutVisionDesc: string;
  aboutPhilosophyTitle: string;
  aboutPhilosophyDesc: string;
  aboutPrincipalTitle: string;
  aboutPrincipalName: string;
  aboutPrincipalDesignation: string;
  aboutPrincipalMessage: string;

  // 6 Academic Departments
  academicsTag: string;
  academicsHeading: string;
  academicsSubtitle: string;
  dept1Title: string;
  dept1Desc: string;
  dept1Duration: string;
  dept1Feature: string;
  dept2Title: string;
  dept2Desc: string;
  dept2Duration: string;
  dept2Feature: string;
  dept3Title: string;
  dept3Desc: string;
  dept3Duration: string;
  dept3Feature: string;
  dept4Title: string;
  dept4Desc: string;
  dept4Duration: string;
  dept4Feature: string;
  dept5Title: string;
  dept5Desc: string;
  dept5Duration: string;
  dept5Feature: string;
  dept6Title: string;
  dept6Desc: string;
  dept6Duration: string;
  dept6Feature: string;

  // Why Choose Us / Institutional Strengths
  strengthsTag: string;
  strengthsHeading: string;
  strengthsSubtitle: string;
  strength1: string;
  strength2: string;
  strength3: string;
  strength4: string;
  strength5: string;
  strength6: string;
  strength7: string;
  strength8: string;
  strength9: string;
  strength10: string;
  strength11: string;
  strength12: string;

  // Facilities & Educational Environment
  facilitiesTag: string;
  facilitiesHeading: string;
  facilitiesSubtitle: string;
  facility1Title: string;
  facility1Desc: string;
  facility2Title: string;
  facility2Desc: string;
  facility3Title: string;
  facility3Desc: string;
  facility4Title: string;
  facility4Desc: string;
  facility5Title: string;
  facility5Desc: string;
  facility6Title: string;
  facility6Desc: string;

  // Principal's Message Dedicated Section
  principalTag: string;
  principalHeading: string;
  principalSubtitle: string;
  principalBadge: string;

  // Teachers Section
  teachersTag: string;
  teachersHeading: string;
  teachersSubtitle: string;
  teacherApplyLink: string;
  teachersEmptyTitle: string;
  teachersEmptyDesc: string;
  teacherDesignationDefault: string;
  teacherDeptSuffix: string;

  // Admission Section
  admissionTag: string;
  admissionHeading: string;
  admissionSubtitle: string;
  admissionRulesTitle: string;
  admissionStep1: string;
  admissionStep2: string;
  admissionStep3: string;
  admissionStep4: string;
  admissionDocsTitle: string;
  admissionDoc1: string;
  admissionDoc2: string;
  admissionDoc3: string;
  admissionDoc4: string;
  admissionFeeTitle: string;
  admissionFeeResidential: string;
  admissionFeeNonResidential: string;
  admissionFeeDayCare: string;
  admissionFeeConcessionNotice: string;
  admissionOnlineApplyBtn: string;
  admissionContactCta: string;

  // Online Admission Modal / Form
  admissionFormModalTitle: string;
  admissionFormSubtitle: string;
  formStudentName: string;
  formStudentNamePh: string;
  formDob: string;
  formFatherName: string;
  formFatherNamePh: string;
  formMotherName: string;
  formMotherNamePh: string;
  formGuardianPhone: string;
  formGuardianPhonePh: string;
  formAddress: string;
  formAddressPh: string;
  formDesiredDept: string;
  formPrevSchool: string;
  formPrevSchoolPh: string;
  formNotes: string;
  formNotesPh: string;
  formSubmitBtn: string;
  formSubmitting: string;
  formSuccessTitle: string;
  formSuccessMsg: string;
  formTrackingLabel: string;
  formTrackingNote: string;

  // Notices Section
  noticesTag: string;
  noticesHeading: string;
  noticesSubtitle: string;
  noticeEmptyTitle: string;
  noticeEmptyDesc: string;
  noticeUrgent: string;
  noticeGeneral: string;

  // Results Section
  resultsTag: string;
  resultsHeading: string;
  resultsSubtitle: string;
  resultsPlaceholder: string;
  resultsSearchBtn: string;
  resultsSearchingBtn: string;
  resultsNotFound: string;
  resultsNoExams: string;
  resultsSearchError: string;
  resultsCertifiedBadge: string;
  resultsStudentIdLabel: string;
  resultsClassLabel: string;
  resultsRollLabel: string;
  resultsThExam: string;
  resultsThSubject: string;
  resultsThMaxMarks: string;
  resultsThObtainedMarks: string;
  resultsThGrade: string;
  resultsDefaultExam: string;
  resultsPassedGrade: string;

  // News and Events
  newsTag: string;
  newsHeading: string;
  newsSubtitle: string;
  newsItem1Title: string;
  newsItem1Desc: string;
  newsItem1Date: string;
  newsItem2Title: string;
  newsItem2Desc: string;
  newsItem2Date: string;
  newsItem3Title: string;
  newsItem3Desc: string;
  newsItem3Date: string;

  // Gallery Section
  galleryTag: string;
  galleryHeading: string;
  gallerySubtitle: string;
  galFilterAll: string;
  galFilterCampus: string;
  galFilterClass: string;
  galFilterEvent: string;
  gal1Title: string;
  gal1Desc: string;
  gal2Title: string;
  gal2Desc: string;
  gal3Title: string;
  gal3Desc: string;
  gal4Title: string;
  gal4Desc: string;
  gal5Title: string;
  gal5Desc: string;
  gal6Title: string;
  gal6Desc: string;

  // Admission CTA Banner Section
  ctaBannerHeading: string;
  ctaBannerSub: string;
  ctaBannerApplyBtn: string;
  ctaBannerCallBtn: string;

  // Contact Section
  contactTag: string;
  contactHeading: string;
  contactSubtitle: string;
  contactAddressTitle: string;
  contactPhoneTitle: string;
  contactEmailTitle: string;
  contactHoursTitle: string;
  contactHoursValue: string;
  contactFormTitle: string;
  contactFormSubtitle: string;
  formNameLabel: string;
  formNamePlaceholder: string;
  formPhoneLabel: string;
  formPhonePlaceholder: string;
  formSubjectLabel: string;
  formSubjectPlaceholder: string;
  formMessageLabel: string;
  formMessagePlaceholder: string;
  contactFormSubmitBtn: string;
  formSubmittingBtn: string;
  formSuccessAlert: string;
  formValidationAlert: string;

  // Footer
  footerVerseArabic: string;
  footerVerseTranslation: string;
  footerVerseRef: string;
  footerBrandDesc: string;
  footerQuickLinks: string;
  footerAcademicLinks: string;
  footerAdmissionLinks: string;
  footerContactInfo: string;
  footerCopyright: string;
  footerAllRights: string;

  // Login Modal
  modalBadge: string;
  modalTitle: string;
  modalSubtitle: string;
  modalOpt1Title: string;
  modalOpt1Desc: string;
  modalOpt1Badge: string;
  modalOpt1Hint: string;
  modalOpt2Title: string;
  modalOpt2Desc: string;
  modalOpt2Badge: string;
  modalOpt2Hint: string;
  modalOpt3Title: string;
  modalOpt3Desc: string;
  modalOpt3Badge: string;
  modalOpt3Hint: string;

  // Teacher Application Page
  careerBackLink: string;
  careerTitle: string;
  careerSubtitle: string;
  careerFullNameLabel: string;
  careerFullNamePlaceholder: string;
  careerPhoneLabel: string;
  careerPhonePlaceholder: string;
  careerEmailLabel: string;
  careerEmailPlaceholder: string;
  careerAddressLabel: string;
  careerAddressPlaceholder: string;
  careerQualificationLabel: string;
  careerQualificationPlaceholder: string;
  careerDeptLabel: string;
  careerExpLabel: string;
  careerExpPlaceholder: string;
  careerPrevInstLabel: string;
  careerPrevInstPlaceholder: string;
  careerIntroLabel: string;
  careerIntroPlaceholder: string;
  careerCvLabel: string;
  careerCvPlaceholder: string;
  careerSubmitBtn: string;
  careerSubmittingBtn: string;
  careerSuccessTitle: string;
  careerSuccessDesc1: string;
  careerSuccessDesc2: string;
  careerSuccessDesc3: string;
  careerValidationError: string;
}

export const publicTranslations: Record<'bn' | 'en', PublicTranslations> = {
  bn: {
    // Common & Top Bar
    phone: "01670529333",
    whatsapp: "01670529333",
    email: "tamimnur908@gmail.com",
    address: "নন্দুয়াইন ২২ নং ওয়ার্ড, স্টাইলো গার্মেন্টসের পশ্চিম পাশে, মরহুম মাওলানা নুরুল ইসলাম সাহেবের বাড়ি, গাজীপুর সিটি কর্পোরেশন।",
    established: "স্থাপিত : ২০১৬ইং",
    teacherCareer: "শিক্ষক পদে আবেদন",
    langSwitchBn: "বাংলা",
    langSwitchEn: "English",
    brandName: "জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা",
    brandSubtitle: "Jamia Madinatun Nur Islamia Madrasa",
    officialTagline: "দ্বীনি শিক্ষায় আলোকিত হোক আগামী প্রজন্ম।",
    officialPhilosophy: "জ্ঞান অর্জন প্রত্যেক মুসলিমের উপর ফরজ।",
    officialMessage: "আলিম শিক্ষা, নৈতিকতা ও আধুনিকতার সমন্বয়।",
    officialPledge: "আলোকিত মানুষ গড়ার অঙ্গীকার",
    currency: "৳",

    // Nav Links
    navHome: "হোম",
    navAbout: "আমাদের সম্পর্কে",
    navAcademics: "বিভাগসমূহ",
    navTeachers: "শিক্ষকবৃন্দ",
    navAdmission: "ভর্তি তথ্য",
    navNotices: "নোটিশ",
    navResults: "ফলাফল",
    navGallery: "গ্যালারি",
    navNews: "সংবাদ ও কার্যক্রম",
    navContact: "যোগাযোগ",
    navLogin: "লগইন / প্রবেশ",

    // Hero Section
    heroBadge: "দ্বীনি ও যুগোপযোগী শিক্ষার সমন্বয়",
    heroHeading: "জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা",
    heroSubtitle: "Jamia Madinatun Nur Islamia Madrasa",
    heroTagline: "দ্বীনি শিক্ষায় আলোকিত হোক আগামী প্রজন্ম।",
    heroIntroduction: "পবিত্র কুরআন ও সুন্নাহর আলোকে ইলম অর্জন, নৈতিক চরিত্র গঠন এবং আধুনিক শিক্ষার সমন্বয়ে আদর্শ মানুষ গড়ে তোলাই আমাদের লক্ষ্য।",
    heroPrimaryCta: "ভর্তি আবেদন করুন",
    heroSecondaryCta: "মাদরাসা সম্পর্কে জানুন",
    heroPillar1: "আন্তর্জাতিক মানের হিফজ বিভাগ",
    heroPillar2: "কওমি সিলেবাসে ৭ বছরের দাওরায়ে হাদিস",
    heroPillar3: "জাতীয় শিক্ষাবোর্ড সমন্বয়ে প্লে-দ্বাদশ শ্রেণি",
    heroPillar4: "বালক ও বালিকাদের পৃথক নিজস্ব ক্যাম্পাস",

    // About Section
    aboutTag: "আমাদের মাদরাসা সম্পর্কে",
    aboutHeading: "আলিম শিক্ষা, নৈতিকতা ও আধুনিকতার অনন্য সমন্বয়",
    aboutP1: "জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা ২০১৬ সালে সুন্নাতে নববীর আদর্শ ও কুরআনুল কারীমের শিক্ষাকে সমাজের সর্বস্তরে পৌঁছে দেওয়ার মহান ব্রত নিয়ে প্রতিষ্ঠিত হয়। নন্দুয়াইন ২২ নং ওয়ার্ড, গাজীপুর সিটি কর্পোরেশনের মনোরম ও শান্তিময় পরিবেশে প্রতিষ্ঠানটি অবস্থিত।",
    aboutP2: "এখানে প্রতিটি শিক্ষার্থীকে একজন আদর্শ, চরিত্রবান ও নিষ্ঠাবান মুসলিম এবং দেশের সুনাগরিক হিসেবে গড়ে তুলতে আন্তরিক ও অভিজ্ঞ উস্তাদগণের মাধ্যমে সার্বক্ষণিক যত্ন নেওয়া হয়। বিশুদ্ধ কুরআন তিলাওয়াত, হিফজ ও কিতাব বিভাগের পাশাপাশি জাতীয় শিক্ষাক্রম অনুসারে সাধারণ শিক্ষায় সমান গুরুত্ব প্রদান করা হয়।",
    aboutMissionTitle: "আমাদের মিশন",
    aboutMissionDesc: "পবিত্র কুরআন ও সুন্নাহর বিশুদ্ধ জ্ঞানে সমৃদ্ধ, তাকওয়াবান, উন্নত চরিত্রের অধিকারী আলেম ও হাফেজে কুরআন তৈরি করা—যারা সমাজে দ্বীন ও মানবতার সেবায় অগ্রণী ভূমিকা পালন করবেন।",
    aboutVisionTitle: "আমাদের ভিশন",
    aboutVisionDesc: "আধুনিক শিক্ষা ব্যবস্থাপনা ও প্রযুক্তির সুষ্ঠু সমন্বয়ে একটি সুশৃঙ্খল, স্বচ্ছ ও আন্তর্জাতিক মানসম্পন্ন অগ্রগামী ইসলামী শিক্ষাকেন্দ্র হিসেবে প্রতিষ্ঠা লাভ করা।",
    aboutPhilosophyTitle: "শিক্ষা দর্শন",
    aboutPhilosophyDesc: "জ্ঞান অর্জন প্রত্যেক মুসলিমের উপর ফরজ। ইলমের সাথে আমল এবং আখলাকের সমন্বয়ই আমাদের শিক্ষার মূল ভিত্তি।",
    aboutPrincipalTitle: "প্রধান শিক্ষকের বাণী",
    aboutPrincipalName: "মাওলানা তামিম নূর",
    aboutPrincipalDesignation: "মুহতামিম ও পরিচালক",
    aboutPrincipalMessage: "সুশৃঙ্খল পরিবেশ, যোগ্য উস্তাদ এবং সার্বক্ষণিক পর্যবেক্ষণের মাধ্যমে প্রতিটি সন্তানের আধ্যাত্মিক, চারিত্রিক ও প্রাতিষ্ঠানিক বিকাশ নিশ্চিত করাই আমাদের প্রধান অঙ্গীকার।",

    // 6 Academic Departments
    academicsTag: "আমাদের শিক্ষা বিভাগসমূহ",
    academicsHeading: "বিশেষায়িত ৬টি শিক্ষা কার্যক্রম",
    academicsSubtitle: "নূরানী শিশু শ্রেণি হতে হিফজ, দাওরায়ে হাদিস ও জাতীয় শিক্ষাক্রম পর্যন্ত পূর্ণাঙ্গ পাঠদান",
    dept1Title: "০১. নূরানী ও নাজেরা বিভাগ",
    dept1Desc: "সহজ পদ্ধতিতে বিশুদ্ধ উচ্চারণ, মাখরাজ ও তাজবীদের সাথে পবিত্র কুরআনুল কারীম নাজেরা তিলাওয়াত শিক্ষা। জরুরি মাসআলা, দোয়া ও বর্ণমালা।",
    dept1Duration: "শিশু শ্রেণি হতে ২ বছর",
    dept1Feature: "আধুনিক নূরানী পদ্ধতি",
    dept2Title: "০২. হিফজুল কুরআন বিভাগ",
    dept2Desc: "৩০ পারা পবিত্র কুরআনুল কারীম পূর্ণাঙ্গ হিফজ, নিয়মিত ছবক, আমপারা ও শোনার সুশৃঙ্খল পরিবেশ। আন্তর্জাতিক মানের কেরাত ও লাহনে জলী-খফী মুক্ত মশ্ক।",
    dept2Duration: "২-৩ বছর মেয়াদি",
    dept2Feature: "আন্তর্জাতিক মানসম্পন্ন",
    dept3Title: "০৩. কিতাব বিভাগ (দরসে নেজামী)",
    dept3Desc: "কওমি সিলেবাসভিত্তিক প্রাথমিক স্তর হতে জামাতওয়ারী পাঠদান। আরবি ব্যাকরণ (নাহু-সরফ), ফিকাহ ও ইসলামী অনুশাসন শিক্ষা।",
    dept3Duration: "পর্যায়ক্রমিক জামাত",
    dept3Feature: "দরসে নেজামী পাঠ্যক্রম",
    dept4Title: "০৪. দাওরায়ে হাদিস মাদানি নিসাব",
    dept4Desc: "বেফাকুল মাদারিসিল আরাবিয়া বাংলাদেশ বোর্ডের অধীনে পরিচালিত ৭ বছর মেয়াদি সর্বোচ্চ হাদিস শাস্ত্রের উচ্চতর শিক্ষা ও সনদ।",
    dept4Duration: "৭ বছর মেয়াদি কোর্স",
    dept4Feature: "বেফাক বোর্ড অনুমোদিত",
    dept5Title: "০৫. তাজবীদ, ক্বিরাত ও আরবি ভাষা",
    dept5Desc: "হুসনুত তিলাওয়াত, আন্তর্জাতিক ক্বিরাতের সুর ও লয় অনুশীলন এবং আরবিতে সাবলীল কথোপকথন ও সাহিত্য চর্চা।",
    dept5Duration: "১-২ বছর মেয়াদি",
    dept5Feature: "বিশুদ্ধ তিলাওয়াত ও আদব",
    dept6Title: "০৬. ডে-কেয়ার ও সমন্বিত স্কুল শাখা",
    dept6Desc: "জাতীয় শিক্ষাবোর্ডের সমন্বয়ে প্লে থেকে দ্বাদশ শ্রেণি পর্যন্ত পাঠদান, কর্মজীবী অভিভাবকদের জন্য ডে-কেয়ার সেবা ও কম্পিউটার প্রশিক্ষণ।",
    dept6Duration: "প্লে থেকে দ্বাদশ শ্রেণি",
    dept6Feature: "জাতীয় শিক্ষাবোর্ড সমন্বিত",

    // Why Choose Us / Institutional Strengths (12 Verified Points)
    strengthsTag: "কেন আমাদের মাদরাসা?",
    strengthsHeading: "আমাদের অনন্য প্রাতিষ্ঠানিক বৈশিষ্ট্যসমূহ",
    strengthsSubtitle: "অভিভাবকদের আস্থার প্রতীক হিসেবে পরিকল্পিত এক স্বয়ংসম্পূর্ণ ইসলামিক শিক্ষা প্রতিষ্ঠান",
    strength1: "আন্তর্জাতিক মানের হিফজ বিভাগ",
    strength2: "জাতীয় শিক্ষাবোর্ডের সমন্বয়ে প্লে থেকে দ্বাদশ শ্রেণি পর্যন্ত পাঠদান",
    strength3: "শতভাগ তথ্য প্রযুক্তিনির্ভর নিজস্ব আধুনিক ক্যাম্পাস",
    strength4: "কওমি সিলেবাসে ৭ বছরের দাওরায়ে হাদিস",
    strength5: "স্বল্প সময়ে হিফজ সম্পন্ন এবং দায়িত্বশীল শিক্ষকদের সার্বক্ষণিক তত্ত্বাবধান",
    strength6: "ক্লাসেই পাঠদান ও প্রস্তুতি সম্পন্ন",
    strength7: "বাংলা, ইংরেজি ও আরবি ভাষায় পাঠদান",
    strength8: "শিক্ষার্থীদের নৈতিকতার সাথে সৎ ও দক্ষ করে গড়ে তুলতে সাপ্তাহিক কো-কারিকুলার কার্যক্রম",
    strength9: "আধুনিক পদ্ধতিতে নূরানী ও নাজেরা সম্পন্ন করার সুব্যবস্থা",
    strength10: "বালক ও বালিকা শাখা সম্পূর্ণ আলাদা ক্যাম্পাস",
    strength11: "সার্বক্ষণিক CCTV ক্যামেরা দ্বারা নিয়ন্ত্রিত ও নিরাপত্তা ব্যবস্থা",
    strength12: "লোডশেডিং এ ক্ষতি না হয় সেজন্য নিরবচ্ছিন্ন IPS এর সুব্যবস্থা ও আবাসিক/ডে-কেয়ার সুবিধা",

    // Facilities & Educational Environment
    facilitiesTag: "ক্যাম্পাস সুযোগ-সুবিধা",
    facilitiesHeading: "উন্নত ও আধুনিক শিক্ষা পরিবেশ",
    facilitiesSubtitle: "শিক্ষার্থীদের শারীরিক, মানসিক ও আধ্যাত্মিক বিকাশে বিশ্বমানের আধুনিক অবকাঠামো",
    facility1Title: "সুসজ্জিত আবাসিক ছাত্রাবাস",
    facility1Desc: "স্বাস্থ্যসম্মত ও পরিচ্ছন্ন পরিবেশে প্রতিটি শিক্ষার্থীর আরামদায়ক থাকার সুব্যবস্থা এবং দায়িত্বশীল উস্তাদদের সার্বক্ষণিক নজরদারি।",
    facility2Title: "সম্পূর্ণ পৃথক বালক ও বালিকা ক্যাম্পাস",
    facility2Desc: "পরিপূর্ণ পর্দা ও ইসলামী অনুশাসনের মধ্যে ছাত্র এবং ছাত্রীদের জন্য শতভাগ পৃথক ক্যাম্পাস ও প্রশাসনিক ব্যবস্থা।",
    facility3Title: "২৪/৭ সিসিটিভি ও নিশ্ছিদ্র নিরাপত্তা",
    facility3Desc: "ক্যাম্পাসের প্রতিটি ক্লাসরুম, করিডোর ও প্রাঙ্গণ সার্বক্ষণিক আধুনিক সিসিটিভি ক্যামেরা ও নিরাপত্তা প্রহরী দ্বারা নিয়ন্ত্রিত।",
    facility4Title: "নিরবচ্ছিন্ন আইপিএস বিদ্যুৎ ব্যাকআপ",
    facility4Desc: "লোডশেডিংয়ে পড়াশোনা ও বিশ্রামের যেন বিঘ্ন না ঘটে সেজন্য উচ্চ ক্ষমতাসম্পন্ন আইপিএস ও জেনারেটর সংযোগ।",
    facility5Title: "তথ্যপ্রযুক্তি ও আধুনিক কম্পিউটার ল্যাব",
    facility5Desc: "দ্বীনি শিক্ষার পাশাপাশি আধুনিক যুগে তাল মিলিয়ে চলার জন্য প্রাথমিক কম্পিউটার ও ডিজিটাল জ্ঞানচর্চার সুব্যবস্থা।",
    facility6Title: "বিশুদ্ধ পানীয় জল ও পুষ্টিকর খাদ্য",
    facility6Desc: "ডিপ টিউবওয়েল ও আধুনিক ফিল্টারেশন প্রক্রিয়ার বিশুদ্ধ পানি এবং মানসম্মত বাবুর্চি দ্বারা প্রস্তুত পুষ্টিকর হালাল খাবার।",

    // Principal's Message Dedicated Section
    principalTag: "মুহতামিম ও পরিচালকের বাণী",
    principalHeading: "দ্বীন ও নৈতিকতার আলোয় ভবিষ্যৎ বিনির্মাণ",
    principalSubtitle: "জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসার প্রতিষ্ঠাতা ও মুহতামিমের দিকনির্দেশনামূলক বার্তা",
    principalBadge: "প্রতিষ্ঠাতা মুহতামিম ও পরিচালক",

    // Teachers Section
    teachersTag: "শিক্ষকবৃন্দ",
    teachersHeading: "আমাদের উস্তাদ ও শিক্ষকমণ্ডলী",
    teachersSubtitle: "বেফাক ও দাওরায়ে হাদিস উত্তীর্ণ অভিজ্ঞ উস্তাদগণের প্রত্যক্ষ তত্ত্বাবধানে পরিচালিত",
    teacherApplyLink: "নতুন শিক্ষক হিসেবে আবেদন করুন",
    teachersEmptyTitle: "যোগ্য ও নিবেদিতপ্রাণ শিক্ষকমণ্ডলী",
    teachersEmptyDesc: "মাদরাসায় হিফজ, কিতাব, দাওরায়ে হাদিস ও স্কুল বিভাগে অভিজ্ঞ উস্তাদ ও শিক্ষকগণ পরম মমতায় পাঠদান করেন।",
    teacherDesignationDefault: "সহকারী শিক্ষক",
    teacherDeptSuffix: "বিভাগ",

    // Admission Section
    admissionTag: "ভর্তি বিভাগ",
    admissionHeading: "ভর্তি নির্দেশিকা ও নিয়মাবলী",
    admissionSubtitle: "নতুন শিক্ষাবর্ষে নূরানী, নাজেরা, হিফজ, কিতাব ও স্কুল বিভাগে ভর্তি চলছে",
    admissionRulesTitle: "ভর্তি প্রক্রিয়া ও নিয়মাবলী",
    admissionStep1: "অফিস কাউন্টার থেকে সরাসরি অথবা অনলাইনে ভর্তি ফরম পূরণ করুন।",
    admissionStep2: "নাজেরা ও হিফজ বিভাগে মৌখিক সাক্ষাৎকার ও তিলাওয়াত যাচাই গ্রহণ করা হয়।",
    admissionStep3: "অভিভাবকের উপস্থিতিতে বিভাগভিত্তিক শ্রেণি নির্ধারণ সম্পন্ন হয়।",
    admissionStep4: "প্রদেয় ফি পরিশোধ সাপেক্ষে চূড়ান্ত ভর্তি নিশ্চিতকরণ করা হয়।",
    admissionDocsTitle: "প্রয়োজনীয় কাগজপত্র",
    admissionDoc1: "শিক্ষার্থীর অনলাইন জন্মনিবন্ধন সনদের ফটোকপি (বাধ্যতামূলক)।",
    admissionDoc2: "পাসপোর্ট সাইজের সাম্প্রতিক রঙিন ছবি (২ কপি)।",
    admissionDoc3: "পিতা ও মাতার জাতীয় পরিচয়পত্রের (NID) ফটোকপি।",
    admissionDoc4: "পূর্ববর্তী প্রতিষ্ঠানের প্রশংসাপত্র বা ছাড়পত্র (যদি থাকে)।",
    admissionFeeTitle: "প্রদেয় মাসিক ফি শিডিউল",
    admissionFeeResidential: "আবাসিক শিক্ষার্থী ফি:",
    admissionFeeNonResidential: "অনাবাসিক শিক্ষার্থী ফি:",
    admissionFeeDayCare: "ডে-কেয়ার শিক্ষার্থী ফি:",
    admissionFeeConcessionNotice: "দরিদ্র, মেধাবী ও এতিম শিক্ষার্থীদের জন্য মাদরাসা তহবিলের পক্ষ থেকে বিশেষ ছাড়ের ব্যবস্থা রয়েছে।",
    admissionOnlineApplyBtn: "অনলাইনে ভর্তি ফরম পূরণ করুন",
    admissionContactCta: "ভর্তি সংক্রান্ত যেকোনো তথ্যের জন্য সরাসরি যোগাযোগ করুন",

    // Online Admission Modal / Form
    admissionFormModalTitle: "অনলাইন শিক্ষার্থী ভর্তি আবেদন ফরম",
    admissionFormSubtitle: "আপনার সন্তানের জন্য নিচের তথ্যগুলো সঠিক ও নির্ভুলভাবে পূরণ করে আবেদন জমা দিন:",
    formStudentName: "শিক্ষার্থীর পূর্ণ নাম *",
    formStudentNamePh: "যেমন: আব্দুল্লাহ আল মামুন",
    formDob: "জন্ম তারিখ",
    formFatherName: "পিতার নাম *",
    formFatherNamePh: "যেমন: মাওলানা মোহাম্মদ রফিক",
    formMotherName: "মাতার নাম",
    formMotherNamePh: "যেমন: ফাতেমা বেগম",
    formGuardianPhone: "অভিভাবকের মোবাইল নম্বর *",
    formGuardianPhonePh: "01XXXXXXXXX",
    formAddress: "বর্তমান ঠিকানা *",
    formAddressPh: "গ্রাম/রোড, পোস্ট অফিস, থানা, জেলা",
    formDesiredDept: "কাঙ্ক্ষিত বিভাগ নির্বাচন করুন *",
    formPrevSchool: "পূর্ববর্তী শিক্ষা প্রতিষ্ঠান (যদি থাকে)",
    formPrevSchoolPh: "মাদরাসা বা স্কুলের নাম",
    formNotes: "অতিরিক্ত তথ্য বা মন্তব্য",
    formNotesPh: "আবাসিক/অনাবাসিক ইত্যাদি সুবিধা বা বিশেষ চাহিদা...",
    formSubmitBtn: "ভর্তি আবেদন জমা দিন",
    formSubmitting: "জমা হচ্ছে...",
    formSuccessTitle: "ভর্তি আবেদন সফলভাবে গৃহীত হয়েছে!",
    formSuccessMsg: "আপনার আবেদনটি মাদরাসা কর্তৃপক্ষ যাচাই করবেন। অনুগ্রহ করে অফিস চলাকালীন সময়ে সরাসরি যোগাযোগ করুন।",
    formTrackingLabel: "আপনার আবেদন ট্র্যাকিং নম্বর:",
    formTrackingNote: "ভর্তির পরবর্তী কার্যক্রমের জন্য এই ট্র্যাকিং নম্বরটি সংরক্ষণ করুন।",

    // Notices Section
    noticesTag: "নোটিশ বোর্ড",
    noticesHeading: "সর্বশেষ প্রাতিষ্ঠানিক নোটিশ",
    noticesSubtitle: "পরীক্ষা, ছুটি, অভিভাবক সমাবেশ ও প্রাতিষ্ঠানিক জরুরি ঘোষণা",
    noticeEmptyTitle: "বর্তমানে কোনো নোটিশ নেই",
    noticeEmptyDesc: "সকল প্রাতিষ্ঠানিক নোটিশ এই ফলকে প্রকাশ করা হবে।",
    noticeUrgent: "জরুরি নোটিশ",
    noticeGeneral: "সাধারণ বিজ্ঞপ্তি",

    // Results Section
    resultsTag: "পরীক্ষার ফলাফল",
    resultsHeading: "অনলাইন ফলাফল অনুসন্ধান",
    resultsSubtitle: "শিক্ষার্থীর আইডি নম্বর দিয়ে পরীক্ষার মার্কশিট ও গ্রেড যাচাই করুন",
    resultsPlaceholder: "স্টুডেন্ট আইডি লিখুন (যেমন: S-2024-001)",
    resultsSearchBtn: "ফলাফল খুঁজুন",
    resultsSearchingBtn: "অনুসন্ধান হচ্ছে...",
    resultsNotFound: "এই আইডি দিয়ে কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি। সঠিক আইডি লিখুন।",
    resultsNoExams: "শিক্ষার্থী পাওয়া গেছে, তবে কোনো পরীক্ষার ফলাফল প্রকাশিত হয়নি।",
    resultsSearchError: "ফলাফল অনুসন্ধানে সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।",
    resultsCertifiedBadge: "মাদরাসা পরীক্ষা নিয়ন্ত্রক দপ্তর কর্তৃক অনুমোদিত",
    resultsStudentIdLabel: "আইডি",
    resultsClassLabel: "শ্রেণি",
    resultsRollLabel: "রোল",
    resultsThExam: "পরীক্ষার নাম",
    resultsThSubject: "বিষয়",
    resultsThMaxMarks: "পূর্ণমান",
    resultsThObtainedMarks: "প্রাপ্ত নম্বর",
    resultsThGrade: "গ্রেড",
    resultsDefaultExam: "সাময়িক পরীক্ষা",
    resultsPassedGrade: "উত্তীর্ণ",

    // News and Events
    newsTag: "সংবাদ ও কার্যক্রম",
    newsHeading: "মাদরাসার সর্বশেষ সংবাদ ও ইভেন্ট",
    newsSubtitle: "বার্ষিক মাহফিল, কিরাত প্রতিযোগিতা ও ইসলামিক শিক্ষা কার্যক্রমের খবরাখবর",
    newsItem1Title: "নতুন শিক্ষাবর্ষে সব বিভাগে ভর্তি কার্যক্রম শুরু",
    newsItem1Desc: "নূরানী, নাজেরা, হিফজ, কিতাব ও স্কুল শাখায় সীমিত আসনে ভর্তি কার্যক্রম অব্যাহত রয়েছে।",
    newsItem1Date: "নভেম্বর ২০২৬",
    newsItem2Title: "বার্ষিক হুসনুত তিলাওয়াত ও কিরাত প্রতিযোগিতা",
    newsItem2Desc: "হিফজ ও নাজেরা বিভাগের শিক্ষার্থীদের অংশগ্রহণে অনুষ্ঠিত হলো বার্ষিক কিরাত প্রতিযোগিতা।",
    newsItem2Date: "অক্টোবর ২০২৬",
    newsItem3Title: "অভিভাবক সমাবেশ ও ত্রৈমাসিক ফলাফল প্রকাশ",
    newsItem3Desc: "শিক্ষার্থীদের সার্বিক অগ্রগতি ও নৈতিক চরিত্র মূল্যায়নে অনুষ্ঠিত হলো ত্রৈমাসিক অভিভাবক সমাবেশ।",
    newsItem3Date: "সেপ্টেম্বর ২০২৬",

    // Gallery Section
    galleryTag: "আমাদের কার্যক্রম ও ছবির গ্যালারি",
    galleryHeading: "ক্যাম্পাস ও শিক্ষা পরিবেশের স্থিরচিত্র",
    gallerySubtitle: "হিফজ ক্লাস, কিতাব পাঠদান, পরিচ্ছন্ন ছাত্রাবাস ও বার্ষিক মাহফিলের কিছু মুহূর্ত",
    galFilterAll: "সকল ছবি",
    galFilterCampus: "ক্যাম্পাস",
    galFilterClass: "ক্লাসরুম",
    galFilterEvent: "অনুষ্ঠান",
    gal1Title: "হিফজুল কুরআন ক্লাস",
    gal1Desc: "দৈনিক মশ্ক ও ছবক গ্রহণ পর্ব",
    gal2Title: "কিতাব পাঠদান",
    gal2Desc: "দরসে নেজামী আলোচনা ও গবেষণা",
    gal3Title: "বার্ষিক কিরাত প্রতিযোগিতা",
    gal3Desc: "পুরস্কার বিতরণী ও দোয়া মাহফিল",
    gal4Title: "পরিপাটি আবাসিক ছাত্রাবাস",
    gal4Desc: "স্বাস্থ্যসম্মত ও নিরাপদ পরিবেশ",
    gal5Title: "নূরানী শিশু শ্রেণি",
    gal5Desc: "বিশুদ্ধ তিলাওয়াত ও শিষ্টাচার শিক্ষা",
    gal6Title: "গ্রন্থাগার ও কিতাবখানা",
    gal6Desc: "মুতালাআ ও গবেষণা",

    // Admission CTA Banner Section
    ctaBannerHeading: "আপনার সন্তানের সুন্দর ভবিষ্যৎ গড়ার যাত্রা শুরু হোক এখান থেকে।",
    ctaBannerSub: "দ্বীনি শিক্ষার সাথে আধুনিক নৈতিক মূল্যবোধের সমন্বয়ে সন্তানকে আদর্শ মানুষ হিসেবে গড়ে তুলুন।",
    ctaBannerApplyBtn: "ভর্তি আবেদন ফরম",
    ctaBannerCallBtn: "সরাসরি কল করুন (01670529333)",

    // Contact Section
    contactTag: "যোগাযোগ ও অবস্থান",
    contactHeading: "মাদরাসা অফিসের সাথে সরাসরি যোগাযোগ",
    contactSubtitle: "যেকোনো পরামর্শ, ভর্তি অনুসন্ধান বা তথ্যের জন্য মাদরাসা অফিসে যোগাযোগ করুন",
    contactAddressTitle: "অফিসিয়াল ঠিকানা",
    contactPhoneTitle: "যোগাযোগের ফোন ও ইমো/হোয়াটসঅ্যাপ",
    contactEmailTitle: "অফিসিয়াল ইমেইল",
    contactHoursTitle: "অফিস সময়সূচী",
    contactHoursValue: "শনিবার - বৃহস্পতিবার: সকাল ৮:০০ - বিকাল ৫:০০ (শুক্রবার সাপ্তাহিক ছুটি)",
    contactFormTitle: "একটি বার্তা বা তথ্য জানতে লিখুন",
    contactFormSubtitle: "আপনার যেকোনো প্রশ্ন বা পরামর্শ নিচের ফরমে লিখে পাঠান:",
    formNameLabel: "আপনার পূর্ণ নাম *",
    formNamePlaceholder: "যেমন: মো: আব্দুল্লাহ",
    formPhoneLabel: "মোবাইল নম্বর *",
    formPhonePlaceholder: "01XXXXXXXXX",
    formSubjectLabel: "বিষয় *",
    formSubjectPlaceholder: "যেমন: ভর্তি সংক্রান্ত তথ্য",
    formMessageLabel: "আপনার বার্তা বা প্রশ্ন *",
    formMessagePlaceholder: "আপনার প্রশ্নটি বিস্তারিত লিখুন...",
    contactFormSubmitBtn: "বার্তা পাঠান",
    formSubmittingBtn: "পাঠানো হচ্ছে...",
    formSuccessAlert: "আপনার বার্তা সফলভাবে গ্রহণ করা হয়েছে! মাদরাসা কর্তৃপক্ষ শীঘ্রই আপনার সাথে যোগাযোগ করবে, ইনশাআল্লাহ।",
    formValidationAlert: "অনুগ্রহ করে সকল আবশ্যকীয় তথ্য সঠিকভাবে পূরণ করুন।",

    // Footer
    footerVerseArabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    footerVerseTranslation: "তোমাদের মধ্যে সর্বোত্তম ব্যক্তি সেই, যে নিজে কুরআন শিখে এবং অপরকে তা শিক্ষা দেয়।",
    footerVerseRef: "সহীহ বুখারী: ৫০২৭",
    footerBrandDesc: "আলিম শিক্ষা, নৈতিকতা ও আধুনিকতার সমন্বয়ে পরিচালিত একটি ঐতিহ্যবাহী দ্বীনি শিক্ষাপ্রতিষ্ঠান। নন্দুয়াইন, গাজীপুর সিটি কর্পোরেশন।",
    footerQuickLinks: "প্রয়োজনীয় লিংক",
    footerAcademicLinks: "শিক্ষা বিভাগসমূহ",
    footerAdmissionLinks: "ভর্তি ও সেবা",
    footerContactInfo: "যোগাযোগ ও ঠিকানা",
    footerCopyright: "© 2026 Jamia Madinatun Nur Islamia Madrasa. All Rights Reserved.",
    footerAllRights: "আলোকিত মানুষ গড়ার অঙ্গীকার",

    // Login Modal
    modalBadge: "লগইন নির্বাচন পোর্টাল",
    modalTitle: "আপনার কাঙ্ক্ষিত পোর্টালে প্রবেশ করুন",
    modalSubtitle: "আপনার পদমর্যাদা বা প্রয়োজন অনুযায়ী নিচের উপযুক্ত বিকল্পটি বেছে নিন:",
    modalOpt1Title: "অপশন ১: ছাত্র / অভিভাবক লগইন",
    modalOpt1Desc: "শিক্ষার্থীর হাজিরা, মাসিক ফি, বকেয়া পরিশোধ, পরীক্ষার ফলাফল এবং ক্লাস রুটিন দেখতে প্রবেশ করুন।",
    modalOpt1Badge: "অভিভাবক পোর্টাল",
    modalOpt1Hint: "নতুন অভিভাবক? রেজিস্ট্রেশন অপশন ভেতরে রয়েছে",
    modalOpt2Title: "অপশন ২: শিক্ষক ও কর্মকর্তা ERP লগইন",
    modalOpt2Desc: "জিপিএস হাজিরা, ক্লাস ও পরীক্ষা মূল্যায়ন, বেতন রশিদ এবং প্রশাসনিক কার্যক্রমের জন্য প্রবেশ করুন।",
    modalOpt2Badge: "কর্মকর্তা / উস্তাদ ERP",
    modalOpt2Hint: "ইউজার আইডি ও পাসওয়ার্ড দিয়ে লগইন করুন",
    modalOpt3Title: "অপশন ৩: নতুন শিক্ষক পদের জন্য আবেদন",
    modalOpt3Desc: "আমাদের প্রতিষ্ঠানে শিক্ষক হিসেবে যোগদানে আগ্রহী হলে অনলাইন শিক্ষক আবেদন ফরম পূরণ করুন।",
    modalOpt3Badge: "অনলাইন নিয়োগ",
    modalOpt3Hint: "আবেদন ফরম জমা দিন ও ট্র্যাকিং করুন",

    // Teacher Application Page
    careerBackLink: "পাবলিক ওয়েবসাইটে ফিরে যান",
    careerTitle: "শিক্ষক পদের জন্য অনলাইন আবেদন ফরম",
    careerSubtitle: "জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসায় শিক্ষক হিসেবে দায়িত্ব পালনে আগ্রহী প্রার্থীদের আবেদন আহ্বান করা হচ্ছে।",
    careerFullNameLabel: "পূর্ণ নাম (উস্তাদের নাম) *",
    careerFullNamePlaceholder: "যেমন: মাওলানা আব্দুল্লাহ আল মামুন",
    careerPhoneLabel: "যোগাযোগের মোবাইল নম্বর (হোয়াটসঅ্যাপ) *",
    careerPhonePlaceholder: "01XXXXXXXXX",
    careerEmailLabel: "ইমেইল এড্রেস (যদি থাকে)",
    careerEmailPlaceholder: "teacher@example.com",
    careerAddressLabel: "বর্তমান ঠিকানা *",
    careerAddressPlaceholder: "গ্রাম/রোড, পোস্ট অফিস, থানা, জেলা",
    careerQualificationLabel: "শিক্ষাগত যোগ্যতা ও সনদ *",
    careerQualificationPlaceholder: "যেমন: দাওরায়ে হাদীস (বেফাক), হিফজুল কুরআন",
    careerDeptLabel: "আবেদিত বিভাগ *",
    careerExpLabel: "শিক্ষকতার অভিজ্ঞতা (বছর)",
    careerExpPlaceholder: "যেমন: ৩ বছর",
    careerPrevInstLabel: "সর্বশেষ কর্মরত প্রতিষ্ঠান (যদি থাকে)",
    careerPrevInstPlaceholder: "যেমন: জামিয়া ইসলামিয়া মাদরাসা",
    careerIntroLabel: "সংক্ষিপ্ত পরিচিতি ও বিশেষ দক্ষতা",
    careerIntroPlaceholder: "আপনার পাঠদান পদ্ধতি ও বিশেষ পারদর্শিতা সম্পর্কে লিখুন...",
    careerCvLabel: "সিভি / জীবনবৃত্তান্ত লিংক (গুগল ড্রাইভ ইত্যাদি)",
    careerCvPlaceholder: "https://drive.google.com/...",
    careerSubmitBtn: "আবেদন জমা দিন",
    careerSubmittingBtn: "জমা হচ্ছে...",
    careerSuccessTitle: "আপনার শিক্ষক পদের আবেদন সফলভাবে গৃহীত হয়েছে!",
    careerSuccessDesc1: "আপনার আবেদনটি মাদরাসার সম্মানিত মুহতামিম ও অ্যাডমিন প্যানেল পর্যালোচনা করবেন।",
    careerSuccessDesc2: "প্রাথমিক যাচাই-বাছাইয়ে মনোনীত হলে আপনার প্রদত্ত মোবাইল নম্বরে সরাসরি সাক্ষাৎকারের জন্য যোগাযোগ করা হবে।",
    careerSuccessDesc3: "প্রয়োজনে সরাসরি মাদরাসা অফিসে যোগাযোগ করার জন্য অনুরোধ করা হচ্ছে।",
    careerValidationError: "অনুগ্রহ করে তারকাচিহ্নিত (*) সকল তথ্য সঠিকভাবে পূরণ করুন।"
  },

  en: {
    // Common & Top Bar
    phone: "01670529333",
    whatsapp: "01670529333",
    email: "tamimnur908@gmail.com",
    address: "House of Late Maulana Nurul Islam Sahib, West of Stylo Garments, Ward No. 22, Nanduyain, Gazipur City Corporation, Bangladesh.",
    established: "Est. 2016",
    teacherCareer: "Teacher Application",
    langSwitchBn: "বাংলা",
    langSwitchEn: "English",
    brandName: "Jamia Madinatun Nur Islamia Madrasa",
    brandSubtitle: "জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা",
    officialTagline: "Illuminate the Next Generation Through Islamic Education.",
    officialPhilosophy: "Seeking knowledge is an obligation for every Muslim.",
    officialMessage: "Integrating Islamic Knowledge, Moral Values, and Modern Education.",
    officialPledge: "Committed to Nurturing Enlightened Individuals",
    currency: "৳",

    // Nav Links
    navHome: "Home",
    navAbout: "About Us",
    navAcademics: "Academic Departments",
    navTeachers: "Our Teachers",
    navAdmission: "Admission",
    navNotices: "Notices",
    navResults: "Results",
    navGallery: "Gallery",
    navNews: "News & Events",
    navContact: "Contact Us",
    navLogin: "Login / Portal",

    // Hero Section
    heroBadge: "Combining Islamic Values with Contemporary Education",
    heroHeading: "Jamia Madinatun Nur Islamia Madrasa",
    heroSubtitle: "জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা",
    heroTagline: "Illuminate the Next Generation Through Islamic Education.",
    heroIntroduction: "Our mission is to nurture knowledgeable, ethical, and well-rounded individuals through education guided by the Holy Quran and Sunnah, combined with contemporary academic learning.",
    heroPrimaryCta: "Apply for Admission",
    heroSecondaryCta: "Discover Our Madrasah",
    heroPillar1: "International Standard Hifz Division",
    heroPillar2: "7-Year Dawra-e-Hadith Qawmi Curriculum",
    heroPillar3: "National Curriculum Playgroup to Grade 12",
    heroPillar4: "Dedicated Separate Campuses for Boys & Girls",

    // About Section
    aboutTag: "About Our Madrasah",
    aboutHeading: "Integrating Islamic Knowledge, Moral Values, and Modern Education",
    aboutP1: "Jamia Madinatun Nur Islamia Madrasa was established in 2016 with the noble commitment of imparting the Prophetic Sunnah and the Holy Quran to society. Located in a tranquil campus environment at Ward No. 22, Nanduyain, Gazipur City Corporation.",
    aboutP2: "Under the devoted mentorship of accomplished scholars, every student is nurtured to become a pious, morally upright Muslim and a conscientious citizen. Alongside Quranic memorization and classical Kitab studies, balanced instruction in the National Curriculum is imparted.",
    aboutMissionTitle: "Our Mission",
    aboutMissionDesc: "To nurture God-fearing, morally refined Islamic scholars and Huffaz-ul-Quran grounded in authentic classical knowledge, equipped to serve society with devotion.",
    aboutVisionTitle: "Our Vision",
    aboutVisionDesc: "To establish an exemplary Islamic seat of learning harmonizing traditional Islamic heritage with modern administrative precision and transparent technology.",
    aboutPhilosophyTitle: "Educational Philosophy",
    aboutPhilosophyDesc: "Seeking knowledge is an obligation for every Muslim. True education is the harmonious synthesis of sacred knowledge (Ilm), sincere practice (Amal), and noble character (Akhlaq).",
    aboutPrincipalTitle: "Message from the Principal",
    aboutPrincipalName: "Mawlana Tamim Nur",
    aboutPrincipalDesignation: "Principal & Director",
    aboutPrincipalMessage: "Through disciplined mentorship, qualified scholars, and relentless pastoral care, our commitment is the holistic spiritual and intellectual growth of every student.",

    // 6 Academic Departments
    academicsTag: "Our Academic Departments",
    academicsHeading: "Six Specialized Academic Divisions",
    academicsSubtitle: "Comprehensive instruction from foundational Noorani levels to advanced Dawra-e-Hadith and National Curriculum",
    dept1Title: "01. Noorani & Nazira Department",
    dept1Desc: "Systematic mastery of Arabic articulation points (Makharij) and Tajweed rules for fluent Quranic recitation, along with essential supplications, Islamic etiquette, and early literacy.",
    dept1Duration: "Early Childhood to 2 Years",
    dept1Feature: "Modern Noorani Method",
    dept2Title: "02. Tahfizul Quran Department",
    dept2Desc: "Complete 30-para memorization of the Holy Quran through disciplined daily Sabak, Sabki, and Manzil revisions under experienced international-standard Qaris.",
    dept2Duration: "2-3 Years Program",
    dept2Feature: "International Standards",
    dept3Title: "03. Kitab Department (Dars-e-Nizami)",
    dept3Desc: "Progressive classical Islamic scholarship covering Arabic grammar (Nahw & Sarf), literature (Adab), jurisprudence (Fiqh), Tafsir, and Hadith.",
    dept3Duration: "Sequential Grades",
    dept3Feature: "Dars-e-Nizami Tradition",
    dept4Title: "04. Dawra-e-Hadith Madani Nisab",
    dept4Desc: "Comprehensive seven-year advanced Hadith specialization program governed by the Befaqul Madarisil Arabia Bangladesh Board.",
    dept4Duration: "Seven-Year Program",
    dept4Feature: "Wifaq Board Accredited",
    dept5Title: "05. Tajweed, Qira'at & Arabic Language",
    dept5Desc: "Advanced phonetics, melodious Quranic recitation styles (Qira'at), and classical Arabic conversation and prose.",
    dept5Duration: "1-2 Years Program",
    dept5Feature: "Fluent Arabic & Qira'at",
    dept6Title: "06. Integrated School & Day Care Division",
    dept6Desc: "Contemporary academic education from Playgroup to Grade 12 integrated with National Curriculum Board standards, IT education, and dedicated daycare facilities.",
    dept6Duration: "Playgroup to Grade 12",
    dept6Feature: "National Board Integrated",

    // Why Choose Us / Institutional Strengths (12 Verified Points)
    strengthsTag: "Why Choose Our Madrasah?",
    strengthsHeading: "Distinctive Institutional Strengths",
    strengthsSubtitle: "An esteemed educational sanctuary providing holistic spiritual, moral, and academic excellence",
    strength1: "International standard Tahfizul Quran division",
    strength2: "National curriculum integrated teaching from Playgroup to Grade 12",
    strength3: "100% IT-enabled modern campus infrastructure",
    strength4: "Seven-year Dawra-e-Hadith program under Qawmi syllabus",
    strength5: "Accelerated Hifz completion with dedicated round-the-clock mentorship",
    strength6: "Complete classroom-based instruction and lesson preparation",
    strength7: "Instruction in Bengali, English, and Arabic languages",
    strength8: "Weekly co-curricular programs to cultivate moral leadership and public speaking",
    strength9: "Modern instructional methodology for Noorani and Nazira mastery",
    strength10: "Completely separate dedicated campuses for boys and girls",
    strength11: "24/7 round-the-clock CCTV surveillance and campus security",
    strength12: "Uninterrupted power supply with dedicated IPS backup & residential/day care facilities",

    // Facilities & Educational Environment
    facilitiesTag: "Campus Facilities",
    facilitiesHeading: "Exceptional Learning Infrastructure",
    facilitiesSubtitle: "State-of-the-art amenities designed for students' academic, physical, and spiritual flourishing",
    facility1Title: "Modern Residential Hostels",
    facility1Desc: "Hygienic, comfortable living quarters under continuous pastoral mentorship from resident Islamic scholars.",
    facility2Title: "Completely Separate Boys & Girls Campuses",
    facility2Desc: "Fully distinct campuses adhering to strict Islamic modesty and dedicated gender-appropriate administrative setups.",
    facility3Title: "24/7 CCTV & Comprehensive Campus Security",
    facility3Desc: "Round-the-clock surveillance across classrooms and pathways with dedicated security staff ensuring child safety.",
    facility4Title: "Uninterrupted IPS Power Backup",
    facility4Desc: "High-capacity continuous power backup systems preventing any disruption to study routines, prayers, and lodging.",
    facility5Title: "IT & Modern Digital Literacy",
    facility5Desc: "Early computing fundamentals and digital skills to prepare students for the modern technological landscape.",
    facility6Title: "Pure Water & Nutritious Dining",
    facility6Desc: "Deep-well purified drinking water and chef-prepared balanced, wholesome halal meals for growing children.",

    // Principal's Message Dedicated Section
    principalTag: "Message from the Principal",
    principalHeading: "Shaping the Future with Faith & Integrity",
    principalSubtitle: "Guidance and institutional vision from the Founder & Principal of Jamia Madinatun Nur",
    principalBadge: "Founder Principal & Director",

    // Teachers Section
    teachersTag: "Our Teachers",
    teachersHeading: "Our Learned Scholars & Dedicated Faculty",
    teachersSubtitle: "Guided by certified Islamic scholars with prestigious sanads and profound teaching acumen",
    teacherApplyLink: "Apply as a Teacher",
    teachersEmptyTitle: "Distinguished Islamic Faculty",
    teachersEmptyDesc: "Our departments are led by graduates of Dawra-e-Hadith, certified Huffaz, and qualified school educators.",
    teacherDesignationDefault: "Assistant Teacher",
    teacherDeptSuffix: "Department",

    // Admission Section
    admissionTag: "Admission Information",
    admissionHeading: "Admission Guidelines & Procedures",
    admissionSubtitle: "Admissions currently open across Noorani, Nazira, Hifz, Kitab, Dawra-e-Hadith, and School sections",
    admissionRulesTitle: "Admission Procedures & Criteria",
    admissionStep1: "Collect and complete the admission form online or directly at the Madrasah office.",
    admissionStep2: "Attend the in-person recitation verification and placement interview.",
    admissionStep3: "Departmental placement finalized in the presence of parents or guardian.",
    admissionStep4: "Finalize registration upon payment of official institutional dues.",
    admissionDocsTitle: "Required Documentation",
    admissionDoc1: "Photocopy of student's online Birth Registration Certificate (Mandatory).",
    admissionDoc2: "Recent passport-sized color photographs (2 copies).",
    admissionDoc3: "Photocopy of Father's and Mother's National ID Cards (NID).",
    admissionDoc4: "Transfer Certificate from previous institution (if applicable).",
    admissionFeeTitle: "Official Monthly Fee Schedule",
    admissionFeeResidential: "Residential Student Fee:",
    admissionFeeNonResidential: "Non-Residential Student Fee:",
    admissionFeeDayCare: "Day Care Student Fee:",
    admissionFeeConcessionNotice: "Special tuition concessions and stipend assistance are available for deserving, orphaned, and underprivileged students.",
    admissionOnlineApplyBtn: "Fill Online Admission Form",
    admissionContactCta: "Contact Office for Admission Inquiries",

    // Online Admission Modal / Form
    admissionFormModalTitle: "Online Student Admission Application",
    admissionFormSubtitle: "Please complete all mandatory information accurately to submit your admission application:",
    formStudentName: "Student Full Name *",
    formStudentNamePh: "e.g., Abdullah Al Mamun",
    formDob: "Date of Birth",
    formFatherName: "Father's Name *",
    formFatherNamePh: "e.g., Mawlana Mohammad Rafiq",
    formMotherName: "Mother's Name",
    formMotherNamePh: "e.g., Fatema Begum",
    formGuardianPhone: "Guardian Contact Number *",
    formGuardianPhonePh: "01XXXXXXXXX",
    formAddress: "Present Address *",
    formAddressPh: "Village/Road, Post Office, Police Station, District",
    formDesiredDept: "Select Desired Department *",
    formPrevSchool: "Previous School / Madrasah (if any)",
    formPrevSchoolPh: "Name of previous institution",
    formNotes: "Additional Information or Notes",
    formNotesPh: "Boarding preferences, dietary or medical considerations...",
    formSubmitBtn: "Submit Admission Application",
    formSubmitting: "Submitting...",
    formSuccessTitle: "Admission Application Successfully Submitted!",
    formSuccessMsg: "Your application has been received. Please retain your tracking number and visit our office to complete admission.",
    formTrackingLabel: "Your Application Tracking Number:",
    formTrackingNote: "Please retain this tracking reference for all subsequent admission correspondence.",

    // Notices Section
    noticesTag: "Notice Board",
    noticesHeading: "Latest Institutional Notices",
    noticesSubtitle: "Official advisories regarding examinations, holidays, assemblies, and academic schedules",
    noticeEmptyTitle: "No Notices Currently Available",
    noticeEmptyDesc: "All upcoming announcements and official updates will be published here.",
    noticeUrgent: "Urgent Notice",
    noticeGeneral: "General Notice",

    // Results Section
    resultsTag: "Examination Results",
    resultsHeading: "Online Examination Results Portal",
    resultsSubtitle: "Enter student identification number (e.g. S-2024-001) to verify official results",
    resultsPlaceholder: "Enter Student ID (e.g., S-2024-001)",
    resultsSearchBtn: "Search Result",
    resultsSearchingBtn: "Searching...",
    resultsNotFound: "No student records found matching this Student ID. Please verify the ID and try again.",
    resultsNoExams: "Student record located, but examination results have not been published yet.",
    resultsSearchError: "An error occurred while retrieving exam results. Please try again shortly.",
    resultsCertifiedBadge: "Certified by Madrasah Examination Controller",
    resultsStudentIdLabel: "ID",
    resultsClassLabel: "Class",
    resultsRollLabel: "Roll",
    resultsThExam: "Examination",
    resultsThSubject: "Subject",
    resultsThMaxMarks: "Max Marks",
    resultsThObtainedMarks: "Marks Obtained",
    resultsThGrade: "Grade",
    resultsDefaultExam: "Term Examination",
    resultsPassedGrade: "Passed",

    // News and Events
    newsTag: "News & Events",
    newsHeading: "Madrasah News & Academic Activities",
    newsSubtitle: "Annual assemblies, Qira'at competitions, and Islamic educational highlights",
    newsItem1Title: "Admissions Open Across All Departments for New Academic Session",
    newsItem1Desc: "Limited seats available in Noorani, Nazira, Hifz, Kitab, Dawra-e-Hadith, and School sections.",
    newsItem1Date: "November 2026",
    newsItem2Title: "Annual Qira'at & Husnut Tilawat Competition Held",
    newsItem2Desc: "Students across Hifz and Nazira sections exhibited outstanding Quranic recitation proficiency.",
    newsItem2Date: "October 2026",
    newsItem3Title: "Guardian Assembly and Quarterly Progress Review",
    newsItem3Desc: "Parents assembled to review academic progression, attendance, and moral development.",
    newsItem3Date: "September 2026",

    // Gallery Section
    galleryTag: "Activities & Photo Gallery",
    galleryHeading: "Campus Life, Ceremonies & Academic Activities",
    gallerySubtitle: "A glimpse of daily Quranic circles, recitation competitions, annual gatherings, and campus life",
    galFilterAll: "All Photos",
    galFilterCampus: "Campus",
    galFilterClass: "Classroom",
    galFilterEvent: "Events",
    gal1Title: "Tahfizul Quran Classes",
    gal1Desc: "Daily memorization and Tajweed sessions",
    gal2Title: "Kitab Lecture Halls",
    gal2Desc: "Dars-e-Nizami classical discourse",
    gal3Title: "Annual Qira'at Competition",
    gal3Desc: "Prize distribution & Dua assembly",
    gal4Title: "Spacious Student Quarters",
    gal4Desc: "Clean, hygienic, and secure boarding",
    gal5Title: "Noorani Junior Class",
    gal5Desc: "Foundational phonetics and etiquette",
    gal6Title: "Library & Research",
    gal6Desc: "Classical commentary study circles",

    // Admission CTA Banner Section
    ctaBannerHeading: "Begin Your Child's Journey Towards a Brighter Future.",
    ctaBannerSub: "Nurturing sacred Islamic knowledge alongside contemporary education to build exemplary character.",
    ctaBannerApplyBtn: "Admission Application Form",
    ctaBannerCallBtn: "Call Us (01670529333)",

    // Contact Section
    contactTag: "Contact & Location",
    contactHeading: "Connect With Our Administrative Office",
    contactSubtitle: "For admission inquiries, general questions, or directions, our office is at your service",
    contactAddressTitle: "Official Address",
    contactPhoneTitle: "Telephone & Imo/WhatsApp",
    contactEmailTitle: "Official Email",
    contactHoursTitle: "Office Hours",
    contactHoursValue: "Saturday - Thursday: 8:00 AM - 5:00 PM (Friday Closed)",
    contactFormTitle: "Send an Inquiry or Message",
    contactFormSubtitle: "Have questions regarding admission or general inquiries? Send us a message:",
    formNameLabel: "Full Name *",
    formNamePlaceholder: "e.g., Abdullah Al Mamun",
    formPhoneLabel: "Phone Number *",
    formPhonePlaceholder: "01XXXXXXXXX",
    formSubjectLabel: "Subject *",
    formSubjectPlaceholder: "e.g., Admission Inquiry",
    formMessageLabel: "Your Message *",
    formMessagePlaceholder: "Please describe your query in detail...",
    contactFormSubmitBtn: "Send Message",
    formSubmittingBtn: "Sending...",
    formSuccessAlert: "Your message has been received successfully! The Madrasah administration will get in touch with you shortly, InshaAllah.",
    formValidationAlert: "Please fill in all mandatory fields (*) with valid information.",

    // Footer
    footerVerseArabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    footerVerseTranslation: "The best among you are those who learn the Quran and teach it.",
    footerVerseRef: "Sahih al-Bukhari: 5027",
    footerBrandDesc: "Integrating Islamic Knowledge, Moral Values, and Modern Education. Nanduyain, Gazipur City Corporation, Bangladesh.",
    footerQuickLinks: "Quick Links",
    footerAcademicLinks: "Academic Divisions",
    footerAdmissionLinks: "Admissions & Services",
    footerContactInfo: "Contact Information",
    footerCopyright: "© 2026 Jamia Madinatun Nur Islamia Madrasa. All Rights Reserved.",
    footerAllRights: "Committed to Nurturing Enlightened Individuals",

    // Login Modal
    modalBadge: "Portal Selection Hub",
    modalTitle: "Access Your Institutional Portal",
    modalSubtitle: "Please select the appropriate portal corresponding to your role:",
    modalOpt1Title: "Option 1: Student / Guardian Login",
    modalOpt1Desc: "Access student attendance records, fee statements, exam result cards, and academic notices.",
    modalOpt1Badge: "Guardian Portal",
    modalOpt1Hint: "New guardian? Registration option available inside",
    modalOpt2Title: "Option 2: Teacher & Staff ERP Login",
    modalOpt2Desc: "GPS-verified attendance, grade entry, payroll receipts, and institutional administrative controls.",
    modalOpt2Badge: "Faculty / Staff ERP",
    modalOpt2Hint: "Login with institutional username and password",
    modalOpt3Title: "Option 3: Teacher Recruitment Application",
    modalOpt3Desc: "Apply to join our esteemed faculty. Submit credentials and track your application status.",
    modalOpt3Badge: "Faculty Careers",
    modalOpt3Hint: "Submit application form online",

    // Teacher Application Page
    careerBackLink: "Back to Public Website",
    careerTitle: "Online Teacher Application Form",
    careerSubtitle: "Jamia Madinatun Nur Islamia Madrasa invites applications from dedicated, qualified Islamic educators.",
    careerFullNameLabel: "Full Name (Teacher's Name) *",
    careerFullNamePlaceholder: "e.g., Mawlana Abdullah Al Mamun",
    careerPhoneLabel: "Contact Phone / WhatsApp *",
    careerPhonePlaceholder: "01XXXXXXXXX",
    careerEmailLabel: "Email Address (Optional)",
    careerEmailPlaceholder: "teacher@example.com",
    careerAddressLabel: "Current Residential Address *",
    careerAddressPlaceholder: "Village/Road, Post Office, Police Station, District",
    careerQualificationLabel: "Educational Qualifications & Sanads *",
    careerQualificationPlaceholder: "e.g., Dawra-e-Hadith (Befaq), Tahfizul Quran",
    careerDeptLabel: "Department Applied For *",
    careerExpLabel: "Teaching Experience (Years)",
    careerExpPlaceholder: "e.g., 3 Years",
    careerPrevInstLabel: "Previous Institution Name (Optional)",
    careerPrevInstPlaceholder: "e.g., Jamia Islamia Madrasa",
    careerIntroLabel: "Brief Introduction & Pedagogical Strengths",
    careerIntroPlaceholder: "Describe your teaching methodology and core strengths...",
    careerCvLabel: "CV / Resume Link (Google Drive, Dropbox, etc.)",
    careerCvPlaceholder: "https://drive.google.com/...",
    careerSubmitBtn: "Submit Application",
    careerSubmittingBtn: "Submitting...",
    careerSuccessTitle: "Your Teacher Application Has Been Successfully Submitted!",
    careerSuccessDesc1: "Your application has been received and will be reviewed by the Principal and the Madrasah Academic Board.",
    careerSuccessDesc2: "If shortlisted, our office will contact you via your provided telephone number for an interview.",
    careerSuccessDesc3: "You are welcome to visit our administrative office during working hours for further inquiries.",
    careerValidationError: "Please complete all mandatory fields (*) marked with an asterisk."
  }
};

export const usePublicTranslation = () => {
  const { language, setLanguage } = useLanguage();
  const currentLang = language === 'en' ? 'en' : 'bn';
  const t = publicTranslations[currentLang];

  return {
    lang: currentLang,
    isBn: currentLang === 'bn',
    setLang: (l: 'bn' | 'en') => setLanguage(l),
    t,
  };
};
