import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  GraduationCap, 
  Award, 
  Users, 
  Bell, 
  FileCheck, 
  Phone, 
  Mail, 
  MapPin, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Search, 
  Building2, 
  ShieldCheck, 
  HeartHandshake, 
  ChevronRight, 
  AlertCircle,
  Send,
  Loader2,
  Calendar,
  Compass,
  ScrollText,
  MessageCircle,
  Zap,
  Camera,
  Layers,
  X,
  ExternalLink,
  Check,
  Star,
  Quote
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { usePublicTranslation } from '../../utils/publicTranslations';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';
import { LoginSelectionModal } from '../../components/public/LoginSelectionModal';
import { AdmissionApplicationModal } from '../../components/public/AdmissionApplicationModal';
import { DepartmentDetailsModal, DepartmentInfo } from '../../components/public/DepartmentDetailsModal';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Notice, Teacher, ExamMark, Student } from '../../types';

interface PublicWebsiteProps {
  onNavigateToPage: (page: string) => void;
}

export const PublicWebsite: React.FC<PublicWebsiteProps> = ({ onNavigateToPage }) => {
  const { settings } = useSettings();
  const web = settings.websiteSettings || {};
  const { t, isBn } = usePublicTranslation();

  const [currentSection, setCurrentSection] = useState<string>('home');
  const [loginModalOpen, setLoginModalOpen] = useState<boolean>(false);
  const [admissionModalOpen, setAdmissionModalOpen] = useState<boolean>(false);
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentInfo | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ title: string; desc: string; category: string } | null>(null);
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'campus' | 'class' | 'event'>('all');

  // Live data fetched from existing Firestore
  const [notices, setNotices] = useState<Notice[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [loadingData, setLoadingData] = useState<boolean>(true);

  // Public Result Search
  const [searchStudentId, setSearchStudentId] = useState<string>('');
  const [searchedMarks, setSearchedMarks] = useState<ExamMark[] | null>(null);
  const [searchedStudent, setSearchedStudent] = useState<Student | null>(null);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);

  // Fetch live notices and teachers
  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        // 1. Notices
        const nSnap = await getDocs(collection(db, 'notices'));
        const nList: Notice[] = [];
        nSnap.forEach((d) => {
          const item = { id: d.id, ...d.data() } as Notice;
          if (item.targetRole === 'all' || item.targetRole === 'students') {
            nList.push(item);
          }
        });
        nList.sort((a, b) => (b.publishDate > a.publishDate ? 1 : -1));
        setNotices(nList.slice(0, 6));

        // 2. Teachers
        const tSnap = await getDocs(collection(db, 'teachers'));
        const tList: Teacher[] = [];
        tSnap.forEach((d) => {
          const tItem = { id: d.id, ...d.data() } as Teacher;
          if (tItem.employmentStatus === 'active') {
            tList.push(tItem);
          }
        });
        setTeachers(tList);
      } catch (err) {
        console.warn("Could not load live public data, using graceful fallback:", err);
      } finally {
        setLoadingData(false);
      }
    };

    fetchPublicData();
  }, []);

  const scrollToSection = (sectionId: string) => {
    setCurrentSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Public Results Search Handler
  const handleSearchResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchStudentId.trim()) return;

    setSearchLoading(true);
    setSearchError(null);
    setSearchedMarks(null);
    setSearchedStudent(null);

    try {
      const trimmed = searchStudentId.trim();
      const sQuery = query(collection(db, 'students'), where('studentId', '==', trimmed));
      const sSnap = await getDocs(sQuery);

      if (sSnap.empty) {
        setSearchError(t.resultsNotFound);
        setSearchLoading(false);
        return;
      }

      const sData = { id: sSnap.docs[0].id, ...sSnap.docs[0].data() } as Student;
      setSearchedStudent(sData);

      const marksQuery = query(collection(db, 'exam_marks'), where('studentId', '==', trimmed));
      const marksSnap = await getDocs(marksQuery);
      const marksList: ExamMark[] = [];
      marksSnap.forEach((doc) => {
        marksList.push({ id: doc.id, ...doc.data() } as ExamMark);
      });

      if (marksList.length === 0) {
        setSearchError(t.resultsNoExams);
      } else {
        setSearchedMarks(marksList);
      }
    } catch (err) {
      console.error("Error searching results:", err);
      setSearchError(t.resultsSearchError);
    } finally {
      setSearchLoading(false);
    }
  };

  // Contact Form Submission Handler
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim() || !contactMessage.trim()) {
      alert(t.formValidationAlert);
      return;
    }

    setContactSubmitting(true);
    setTimeout(() => {
      setContactSubmitting(false);
      setContactSuccess(true);
      setContactName('');
      setContactPhone('');
      setContactSubject('');
      setContactMessage('');
      setTimeout(() => setContactSuccess(false), 8000);
    }, 600);
  };

  // 6 Academic Departments Data
  const departmentsData: DepartmentInfo[] = [
    {
      number: "০১",
      title: t.dept1Title,
      desc: t.dept1Desc,
      duration: t.dept1Duration,
      feature: t.dept1Feature,
      curriculum: [
        isBn ? 'বিশুদ্ধ মাখরাজ ও হরফের সঠিক উচ্চারণ' : 'Accurate Arabic phonetics and articulation points',
        isBn ? 'সহজ পদ্ধতিতে পূর্ণাঙ্গ নাজেরা তিলাওয়াত' : 'Structured fluent Quran recitation training',
        isBn ? 'দৈনন্দিন দোয়া, হাদিস ও জরুরি মাসআলা' : 'Daily Islamic supplications, basic Hadith & etiquette',
        isBn ? 'প্রাথমিক বাংলা, ইংরেজি ও গণিত বর্ণমালা' : 'Foundational Bengali, English, and elementary math',
      ],
      objectives: [
        isBn ? 'কচি বয়সে শিশুর মুখে সহীহ তিলাওয়াত ফুটিয়ে তোলা' : 'Inculcate correct Quran recitation from early childhood',
        isBn ? 'হিফজুল কুরআন বিভাগে ভর্তির পূর্ণ যোগ্যতা অর্জন' : 'Prepare thoroughly for full Tahfizul Quran enrollment',
      ]
    },
    {
      number: "০২",
      title: t.dept2Title,
      desc: t.dept2Desc,
      duration: t.dept2Duration,
      feature: t.dept2Feature,
      curriculum: [
        isBn ? '৩০ পারা পূর্ণাঙ্গ হিফজুল কুরআন সম্পন্নকরণ' : 'Complete 30-para Quranic memorization',
        isBn ? 'দৈনিক নিয়মিত নতুন ছবক, সবকি ও মনজিল' : 'Disciplined daily Sabak, Sabki, and Manzil revisions',
        isBn ? 'হুসনুত তিলাওয়াত ও আন্তর্জাতিক কিরাত অনুশীলন' : 'Melodious Husnut Tilawat and international Qira\'at drills',
        isBn ? 'দায়িত্বশীল অভিজ্ঞ হাফেজগণের সার্বক্ষণিক পর্যবেক্ষণ' : 'Dedicated 24/7 close scholar mentorship',
      ],
      objectives: [
        isBn ? 'স্বল্প সময়ে পুঙ্খানুপুঙ্খ হিফজ সম্পন্ন করা' : 'Achieve disciplined, accelerated memorization completion',
        isBn ? 'জাতীয় ও আন্তর্জাতিক প্রতিযোগিতার উপযোগী করে গড়ে তোলা' : 'Prepare for national and international Qira\'at stages',
      ]
    },
    {
      number: "০৩",
      title: t.dept3Title,
      desc: t.dept3Desc,
      duration: t.dept3Duration,
      feature: t.dept3Feature,
      curriculum: [
        isBn ? 'আরবি ব্যাকরণ (নাহু ও সরফ শাস্ত্র)' : 'Classical Arabic syntax (Nahw) and morphology (Sarf)',
        isBn ? 'আরবি সাহিত্য ও কথোপকথন (আদব)' : 'Classical Arabic literature, vocabulary & expression',
        isBn ? 'ইসলামী ফিকাহ ও মাসআলা-মাসায়েল' : 'Islamic jurisprudence (Fiqh) and practical rules',
        isBn ? 'কওমি সিলেবাসের পর্যায়ক্রমিক জামাতসমূহ' : 'Sequential Qawmi Dars-e-Nizami graded classes',
      ],
      objectives: [
        isBn ? 'আরবি কিতাবাদি সরাসরি বোঝার যোগ্যতা তৈরি' : 'Enable direct comprehension of classical Islamic texts',
        isBn ? 'দাওরায়ে হাদিসের উচ্চতর স্তরে উত্তীর্ণ হওয়ার প্রস্তুতি' : 'Prepare thoroughly for higher Dawra-e-Hadith specialization',
      ]
    },
    {
      number: "০৪",
      title: t.dept4Title,
      desc: t.dept4Desc,
      duration: t.dept4Duration,
      feature: t.dept4Feature,
      curriculum: [
        isBn ? 'সিহাহ সিত্তাহ সহ হাদিসের মূল কিতাবসমূহ (বুখারী, মুসলিম ইত্যাদি)' : 'Sihah Sittah Hadith compendiums (Bukhari, Muslim, etc.)',
        isBn ? 'উসূলে হাদিস, উসূলে ফিকাহ ও তাফসীর শাস্ত্র' : 'Usul al-Hadith, Usul al-Fiqh, and Quranic exegesis',
        isBn ? 'বেফাকুল মাদারিসিল আরাবিয়া বোর্ড অনুমোদিত ৭ বছর মেয়াদি পাঠ্যক্রম' : 'Befaqul Madarisil Arabia Bangladesh approved 7-year curriculum',
        isBn ? 'গবেষণাধর্মী মুতালাআ ও ফতোয়া প্রণয়নের প্রাথমিক প্রশিক্ষণ' : 'Scholarly research, reading, and foundational Ifta guidance',
      ],
      objectives: [
        isBn ? 'বিজ্ঞ, আদর্শ ও মুত্তাকী আলেমে দ্বীন গড়ে তোলা' : 'Nurture authoritative, pious Islamic scholars',
        isBn ? 'সমাজে দ্বীন ও নৈতিকতার সঠিক পথনির্দেশনা প্রদান' : 'Provide authentic guidance to the Muslim Ummah',
      ]
    },
    {
      number: "০৫",
      title: t.dept5Title,
      desc: t.dept5Desc,
      duration: t.dept5Duration,
      feature: t.dept5Feature,
      curriculum: [
        isBn ? 'তাজবীদের সূক্ষ্ম নিয়মাবলী ও আন্তর্জাতিক সাত ক্বিরাত মশ্ক' : 'Advanced Tajweed rules and 7 canonical recitation styles',
        isBn ? 'হুসনুত সাউত (মধুর কণ্ঠস্বর) ও শ্বাস-প্রশ্বাসের অনুশীলন' : 'Vocal timbre, melody, and breath control training',
        isBn ? 'আরবি কথোপকথন ও আধুনিক সাহিত্যের চর্চা' : 'Modern standard Arabic fluency and literature practice',
        isBn ? 'জাতীয় ও আন্তর্জাতিক ক্বিরাত প্রতিযোগিতার বিশেষ প্রশিক্ষণ' : 'Specialized preparation for national & global Qira\'at contests',
      ],
      objectives: [
        isBn ? 'আন্তর্জাতিক মানের কারী ও সুমিষ্ট কণ্ঠের তিলাওয়াতকারী তৈরি' : 'Produce internationally certified Qaris of high distinction',
        isBn ? 'আরবি ভাষায় সাবলীল যোগাযোগ সক্ষমতা বৃদ্ধি' : 'Achieve fluent communicative mastery of classical Arabic',
      ]
    },
    {
      number: "০৬",
      title: t.dept6Title,
      desc: t.dept6Desc,
      duration: t.dept6Duration,
      feature: t.dept6Feature,
      curriculum: [
        isBn ? 'জাতীয় শিক্ষাক্রমের পাঠ্যপুস্তক (বাংলা, ইংরেজি, গণিত ও বিজ্ঞান)' : 'National Curriculum textbooks (Bengali, English, Math, Science)',
        isBn ? 'তথ্যপ্রযুক্তি, ডিজিটাল কম্পিউটার সাক্ষরতা ও ব্যবহারিক প্রশিক্ষণ' : 'Information technology and fundamental digital computer skills',
        isBn ? 'কর্মজীবী অভিভাবকদের জন্য নিরাপদ ও মমতাময়ী ডে-কেয়ার ব্যবস্থা' : 'Dedicated nurturing daycare care for working parents',
        isBn ? 'সাপ্তাহিক কো-কারিকুলার বিতর্ক, হস্তলিপি ও বক্তৃতা প্রশিক্ষণ' : 'Weekly co-curricular debates, calligraphy & public speaking',
      ],
      objectives: [
        isBn ? 'দ্বীনি শিক্ষার সাথে আধুনিক সাধারণ শিক্ষার মেলবন্ধন' : 'Harmonize Islamic values with contemporary academic education',
        isBn ? 'বোর্ড পরীক্ষায় কৃতিত্বপূর্ণ ফলাফল ও আদর্শ নাগরিক গঠন' : 'Achieve outstanding academic results as ethical citizens',
      ]
    }
  ];

  return (
    <div className={`min-h-screen bg-[#FAF8F5] flex flex-col text-[#222823] antialiased selection:bg-amber-200 selection:text-emerald-950 transition-colors ${isBn ? 'font-bengali' : 'font-english'}`}>
      
      {/* ========================================================================= */}
      {/* 1. PROFESSIONAL INSTITUTIONAL HEADER */}
      {/* ========================================================================= */}
      <PublicHeader
        currentSection={currentSection}
        onNavigateSection={scrollToSection}
        onOpenLoginModal={() => setLoginModalOpen(true)}
        onOpenAdmissionModal={() => setAdmissionModalOpen(true)}
        onNavigateToPage={onNavigateToPage}
      />

      <main className="flex-1">
        {/* ========================================================================= */}
        {/* PROFESSIONAL ADMISSION CAMPAIGN BANNER (IMMEDIATELY VISIBLE ON LOAD)      */}
        {/* ========================================================================= */}
        <section
          aria-label={isBn ? 'ভর্তি বিজ্ঞপ্তি' : 'Admission Notice'}
          className="relative bg-gradient-to-r from-[#07261C] via-[#0B382A] to-[#07261C] text-white border-b-2 border-[#C6A04A] overflow-hidden"
        >
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#C6A04A_1px,transparent_1px)] [background-size:18px_18px] pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-[#E5B95C] text-[#07261C] text-xs font-extrabold tracking-wide shrink-0 shadow-md w-fit">
                  <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                  <span>{isBn ? 'সীমিত আসনে ভর্তি চলছে' : 'LIMITED SEATS — ADMISSION OPEN'}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-extrabold text-white leading-snug">
                    {isBn
                      ? 'নূরানী, হিফজুল কুরআন, কিতাব, দাওরায়ে হাদিস ও ডে-কেয়ার বিভাগে নতুন ভর্তি চলছে'
                      : 'Admissions Open for Nurani, Hifzul Quran, Kitab, Dawra-e-Hadith & Daycare'}
                  </p>
                  <p className="text-[11px] sm:text-xs text-emerald-200/90 font-medium mt-0.5">
                    {isBn
                      ? 'আবাসিক ও অনাবাসিক সুব্যবস্থা • বালক-বালিকা পৃথক শাখা • এতিম ও মেধাবীদের জন্য বিশেষ ছাড়'
                      : 'Residential & Non-Residential • Separate Campuses • Special Waivers for Orphans & Meritorious Students'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setAdmissionModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-[#E5B95C] hover:from-amber-300 hover:to-amber-400 text-[#07261C] text-xs font-extrabold shadow-lg shadow-amber-500/20 transition active:scale-95 inline-flex items-center gap-1.5"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{isBn ? 'অনলাইনে ভর্তি আবেদন' : 'Apply Online'}</span>
                </button>
                <a
                  href={`tel:${web.contactPhone || settings.phone || '01670529333'}`}
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-800/70 hover:bg-emerald-700 text-amber-200 border border-emerald-500/40 text-xs font-bold transition inline-flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{web.contactPhone || settings.phone || '01670529333'}</span>
                </a>
                <button
                  onClick={() => scrollToSection('admission-notice')}
                  className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition inline-flex items-center gap-1"
                >
                  <span>{isBn ? 'বিজ্ঞপ্তি দেখুন' : 'Details'}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 2. PREMIUM SPLIT-LAYOUT HERO SECTION */}
        {/* ========================================================================= */}
        <section id="home" className="relative bg-gradient-to-b from-[#FAF8F5] via-[#FFFDF9] to-[#F5F1EB] pt-10 sm:pt-16 pb-16 sm:pb-24 border-b border-amber-900/10 overflow-hidden">
          {/* Subtle Islamic Arch Decorative SVG Background Motif */}
          <div className="absolute top-0 right-0 w-96 h-96 opacity-5 pointer-events-none translate-x-1/3 -translate-y-1/3">
            <svg viewBox="0 0 200 200" fill="currentColor" className="text-[#0B382A] w-full h-full">
              <path d="M100 0 C120 40 160 80 200 100 C160 120 120 160 100 200 C80 160 40 120 0 100 C40 80 80 40 100 0 Z" />
            </svg>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              
              {/* LEFT COLUMN: Institutional Dignity & Editorial Presentation */}
              <div className="lg:col-span-7 space-y-6 text-left">
                
                {/* Quranic Verse / Sacred Introduction Badge */}
                <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-emerald-900/5 border border-emerald-900/15 text-[#0B382A]">
                  <span className="font-serif text-[#C6A04A] font-bold text-xs sm:text-sm tracking-wider">
                    رب زدني علما
                  </span>
                  <span className="w-1 h-1 rounded-full bg-[#C6A04A]" />
                  <span className="text-xs font-semibold text-slate-700">
                    {t.officialPhilosophy}
                  </span>
                </div>

                {/* Establishment & Accreditation Pill */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-[#C6A04A] bg-amber-500/10 px-3 py-1 rounded-md border border-amber-500/20">
                    {t.established}
                  </span>
                  <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0B382A]" />
                    <span>{isBn ? 'নন্দুয়াইন, গাজীপুর সিটি কর্পোরেশন' : 'Nanduyain, Gazipur City'}</span>
                  </span>
                  <span className="text-xs text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200 font-semibold">
                    {isBn ? 'বেফাক অনুমোদিত' : 'Befaq Accredited'}
                  </span>
                </div>

                {/* Institution Title */}
                <div className="space-y-2">
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B382A] tracking-tight leading-[1.2]">
                    {isBn ? t.brandName : t.brandSubtitle}
                  </h1>
                  <p className="text-base sm:text-lg text-[#C6A04A] font-bold font-sans tracking-wide">
                    {isBn ? t.brandSubtitle : t.brandName}
                  </p>
                </div>

                {/* Tagline */}
                <p className="text-xs sm:text-sm text-slate-500 font-semibold tracking-wider uppercase border-l-2 border-[#C6A04A] pl-3">
                  {t.officialTagline}
                </p>

                {/* Refined Institutional Introduction Paragraph */}
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-2xl">
                  {isBn 
                    ? 'পবিত্র কুরআন ও সুন্নাহর সুমহান আদর্শে আলোকিত, নৈতিক চরিত্রবান ও দ্বীনি জ্ঞানে সমৃদ্ধ ভবিষ্যৎ প্রজন্ম গড়ে তোলার এক অনুপম শিক্ষাপ্রতিষ্ঠান। নূরানী শিশু শ্রেণি হতে আন্তর্জাতিক মানের হিফজুল কুরআন, কওমি দাওরায়ে হাদিস এবং আধুনিক সাধারণ শিক্ষার এক আদর্শ সমন্বয়।'
                    : t.heroIntroduction
                  }
                </p>

                {/* CTA Action Buttons */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    onClick={() => setAdmissionModalOpen(true)}
                    className="bg-[#0B382A] hover:bg-[#145A43] text-white font-bold px-7 py-3.5 rounded-xl shadow-lg shadow-emerald-950/15 hover:shadow-xl transition-all active:scale-95 flex items-center gap-2.5 text-sm sm:text-base border border-[#0B382A] group"
                  >
                    <GraduationCap className="w-5 h-5 text-[#C6A04A] group-hover:rotate-12 transition-transform" />
                    <span>{t.heroPrimaryCta}</span>
                  </button>

                  <button
                    onClick={() => scrollToSection('about')}
                    className="bg-white hover:bg-amber-50/50 text-[#0B382A] font-bold px-7 py-3.5 rounded-xl border-2 border-[#C6A04A] shadow-xs transition-all flex items-center gap-2 text-sm sm:text-base active:scale-95"
                  >
                    <BookOpen className="w-5 h-5 text-[#C6A04A]" />
                    <span>{t.heroSecondaryCta}</span>
                  </button>
                </div>

                {/* Institutional Highlights Row */}
                <div className="pt-4 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-700">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#0B382A] shrink-0" />
                    <span>{isBn ? 'আন্তর্জাতিক হিফজ' : 'Global Hifz'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#0B382A] shrink-0" />
                    <span>{isBn ? 'দাওরায়ে হাদিস নিসাব' : 'Dawra-e-Hadith'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#0B382A] shrink-0" />
                    <span>{isBn ? 'বালক-বালিকা পৃথক শাখা' : 'Separate Campuses'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#0B382A] shrink-0" />
                    <span>{isBn ? 'তথ্যপ্রযুক্তি ও সিসিটিভি' : 'CCTV & IT Ready'}</span>
                  </div>
                </div>

              </div>

              {/* RIGHT COLUMN: Sophisticated Architectural Visual Composition */}
              <div className="lg:col-span-5">
                <div className="relative mx-auto max-w-md lg:max-w-none">
                  
                  {/* Master Architectural Frame with Ivory & Gold Border */}
                  <div className="relative rounded-3xl bg-gradient-to-b from-white via-[#FCFBF7] to-[#F7F4EC] border-2 border-[#C6A04A]/50 p-7 sm:p-9 shadow-2xl overflow-hidden group">
                    
                    {/* Subtle Top Arch Motif */}
                    <div className="w-32 h-1 bg-[#C6A04A] mx-auto rounded-full mb-6 opacity-70" />

                    {/* Central Official Logo Emblem with Gold Concentric Frame */}
                    <div className="relative flex flex-col items-center text-center space-y-4">
                      
                      <div className="relative w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-white p-3 shadow-xl border-4 border-[#0B382A] flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                        {/* Concentric Gold Accent Ring */}
                        <div className="absolute inset-1.5 rounded-full border border-dashed border-[#C6A04A]" />
                        <img 
                          src={web.logoUrl || settings?.logoUrl || '/logo.png'} 
                          alt="Jamia Madinatun Nur Logo" 
                          className="w-24 h-24 sm:w-28 sm:h-28 object-contain z-10"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      </div>

                      {/* Sacred Calligraphy Banner */}
                      <div className="space-y-1">
                        <span className="font-serif text-[#0B382A] text-lg font-bold tracking-widest block">
                          نُورٌ عَلَىٰ نُورٍ
                        </span>
                        <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                          {isBn ? 'জামিয়া মাদীনাতুন নূর ইসলামিয়া' : 'Jamia Madinatun Nur Islamia'}
                        </h3>
                        <p className="text-xs text-[#C6A04A] font-bold">
                          {isBn ? 'দ্বীনি ও আধুনিক শিক্ষার সমন্বিত প্রতিষ্ঠান' : 'Integrated Islamic & Academic Excellence'}
                        </p>
                      </div>

                      {/* 3 Core Editorial Cards Inside Hero Visual */}
                      <div className="w-full space-y-2.5 pt-3 text-left">
                        
                        <div className="p-3 rounded-xl bg-white/90 border border-slate-200/90 shadow-2xs flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#0B382A] flex items-center justify-center font-bold">
                              <Award className="w-4 h-4 text-[#C6A04A]" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                {isBn ? 'বেফাক বোর্ড ও কওমি সিলেবাস' : 'Wifaq Board & Qawmi Syllabus'}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {isBn ? '৭ বছর মেয়াদি দাওরায়ে হাদিস' : '7-Year Dawra-e-Hadith Masters'}
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold bg-[#0B382A] text-white px-2 py-0.5 rounded-full">
                            {isBn ? 'স্বীকৃত' : 'Accredited'}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-white/90 border border-slate-200/90 shadow-2xs flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#0B382A] flex items-center justify-center font-bold">
                              <Sparkles className="w-4 h-4 text-[#C6A04A]" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                {isBn ? 'আন্তর্জাতিক হিফজুল কুরআন' : 'International Standard Hifz'}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {isBn ? 'সহীহ মাখরাজ ও হুসনুত তিলাওয়াত' : 'Pure Tajweed & Melodious Tilawat'}
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold bg-[#C6A04A] text-slate-950 px-2 py-0.5 rounded-full">
                            {isBn ? 'বিশেষায়িত' : 'Specialized'}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-white/90 border border-slate-200/90 shadow-2xs flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#0B382A] flex items-center justify-center font-bold">
                              <ShieldCheck className="w-4 h-4 text-[#C6A04A]" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                {isBn ? 'নিরাপদ আবাসিক ও সিসিটিভি' : 'Safe Residential & CCTV'}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {isBn ? 'নিরবচ্ছিন্ন আইপিএস বিদ্যুৎ সুবিধা' : 'Uninterrupted IPS Power Backup'}
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold bg-emerald-100 text-[#0B382A] px-2 py-0.5 rounded-full">
                            {isBn ? '২৪/৭ সক্রিয়' : '24/7 Active'}
                          </span>
                        </div>

                      </div>

                    </div>
                  </div>

                  {/* Corner Accent Badge */}
                  <div className="absolute -bottom-3 -right-3 bg-[#0B382A] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg border border-[#C6A04A] hidden sm:flex items-center gap-2">
                    <Star className="w-3.5 h-3.5 text-[#C6A04A] fill-[#C6A04A]" />
                    <span>{isBn ? '২০১৬ হতে সেবায় নিয়োজিত' : 'Serving Since 2016'}</span>
                  </div>

                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* PROFESSIONAL ADMISSION POSTER / CIRCULAR SECTION (ভর্তি বিজ্ঞপ্তি)        */}
        {/* ========================================================================= */}
        <section id="admission-notice" className="scroll-mt-32 py-14 sm:py-20 bg-gradient-to-b from-[#FAF8F5] via-amber-50/40 to-white border-b border-amber-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-white border-2 border-[#C6A04A]/80 shadow-2xl overflow-hidden">
              {/* Top Ad Poster Header */}
              <div className="relative bg-gradient-to-br from-[#07261C] via-[#0B382A] to-[#134E3A] px-6 sm:px-10 py-8 text-white overflow-hidden">
                <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex items-start sm:items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-white p-1.5 shadow-xl border-2 border-[#C6A04A] shrink-0">
                      <img src={web.logoUrl || settings.logoUrl || '/logo.png'} alt="Logo" className="w-full h-full object-contain" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-[#E5B95C] text-[#07261C] text-xs font-extrabold shadow">
                          <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
                          <span>{isBn ? 'সীমিত আসনে ভর্তি চলছে' : 'LIMITED SEATS — ADMISSION OPEN'}</span>
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-semibold text-emerald-100">
                          {isBn ? 'আবাসিক • অনাবাসিক • ডে-কেয়ার' : 'Residential • Non-Residential • Daycare'}
                        </span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                        {isBn ? 'ভর্তি বিজ্ঞপ্তি — আপনার সন্তানের আদর্শ দ্বীনি ও আধুনিক শিক্ষা' : 'Official Admission Circular'}
                      </h2>
                      <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl">
                        {isBn
                          ? 'পবিত্র কুরআন ও সুন্নাহর আলোকে নৈতিক চরিত্র গঠন এবং যুগোপযোগী শিক্ষার সমন্বয়ে প্রতিটি শিক্ষার্থীকে গড়ে তুলতে আজই ভর্তি সম্পন্ন করুন।'
                          : 'Enroll your child today for balanced Quranic, moral, and contemporary academic excellence.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
                    <button
                      onClick={() => setAdmissionModalOpen(true)}
                      className="bg-gradient-to-r from-amber-400 to-[#E5B95C] hover:from-amber-300 hover:to-amber-400 text-[#07261C] font-extrabold px-6 py-3.5 rounded-xl shadow-lg transition active:scale-95 text-xs sm:text-sm inline-flex items-center justify-center gap-2"
                    >
                      <GraduationCap className="w-4 h-4" />
                      <span>{isBn ? 'অনলাইনে ভর্তি আবেদন করুন' : 'Apply Online Now'}</span>
                    </button>
                    <a
                      href={`tel:${web.contactPhone || settings.phone || '01670529333'}`}
                      className="bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold px-5 py-2.5 rounded-xl text-xs inline-flex items-center justify-center gap-2 transition"
                    >
                      <Phone className="w-3.5 h-3.5 text-amber-300" />
                      <span>{isBn ? `সরাসরি কল: ${web.contactPhone || settings.phone || '01670529333'}` : `Call: ${web.contactPhone || settings.phone || '01670529333'}`}</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* 4-Pillar Trust Strip */}
              <div className="bg-amber-50/70 border-b border-amber-200/70 px-6 sm:px-10 py-3.5 grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-bold text-[#0B382A]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{isBn ? 'দক্ষ ও অভিজ্ঞ হাফেজ-আলেম উস্তাদ' : 'Experienced Scholars & Huffaz'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{isBn ? 'সিসিটিভি নিয়ন্ত্রিত নিরাপদ ক্যাম্পাস' : '24/7 CCTV Secured Campus'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{isBn ? 'বালক-বালিকা পৃথক ও পর্দাশীল ব্যবস্থা' : 'Separate Campuses for Boys & Girls'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{isBn ? 'মানসম্মত খাবার ও আবাসিক তদারকি' : 'Quality Meals & Hostel Care'}</span>
                </div>
              </div>

              {/* 3-Column Admission Details */}
              <div className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-5 space-y-3">
                  <h3 className="font-extrabold text-[#0B382A] flex items-center gap-2 text-base">
                    <BookOpen className="w-4 h-4 text-[#C6A04A]" />
                    <span>{isBn ? 'ভর্তিযোগ্য বিভাগসমূহ' : 'Departments Open'}</span>
                  </h3>
                  <ul className="text-xs text-slate-700 space-y-2 leading-relaxed font-medium">
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-700" /><span>{t.dept1Title} ({t.dept1Feature})</span></li>
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-700" /><span>{t.dept2Title} ({t.dept2Feature})</span></li>
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-700" /><span>{t.dept3Title} ও {t.dept4Title}</span></li>
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-700" /><span>{t.dept5Title} ও {t.dept6Title}</span></li>
                  </ul>
                </div>

                <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-5 space-y-3">
                  <h3 className="font-extrabold text-[#0B382A] flex items-center gap-2 text-base">
                    <FileCheck className="w-4 h-4 text-[#C6A04A]" />
                    <span>{isBn ? 'ভর্তির নিয়ম ও কাগজপত্র' : 'Admission Rules & Docs'}</span>
                  </h3>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {web.admissionProcedure || (isBn ? 'নূরানী ও কিতাব বিভাগে সরাসরি অফিস বা অনলাইনের মাধ্যমে ভর্তি সম্পন্ন করা হয়। হিফজ বিভাগে মৌখিক তিলাওয়াত পরীক্ষা সাপেক্ষে ভর্তি নেওয়া হয়।' : 'Direct office or online application for Nurani & Kitab; oral recitation test for Hifz.')}
                  </p>
                  <div className="bg-white rounded-xl p-3 border border-amber-200/80 text-xs font-semibold text-slate-800">
                    {web.requiredDocuments || (isBn ? 'প্রয়োজনীয় কাগজপত্র: শিক্ষার্থীর জন্মনিবন্ধন, ২ কপি পাসপোর্ট সাইজ ছবি ও অভিভাবকের NID ফটোকপি।' : 'Required: Birth certificate, 2 photos & Guardian NID copy.')}
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h3 className="font-extrabold text-[#0B382A] flex items-center gap-2 text-base">
                    <HeartHandshake className="w-4 h-4 text-[#C6A04A]" />
                    <span>{isBn ? 'বিশেষ সুবিধা ও যোগাযোগ' : 'Special Waivers & Office'}</span>
                  </h3>
                  <p className="text-xs text-emerald-950 bg-emerald-100 border border-emerald-200 rounded-xl px-3.5 py-2.5 font-bold leading-relaxed">
                    {web.feeNoticeText || (isBn ? 'দরিদ্র ও এতিম শিক্ষার্থীদের জন্য মাদরাসা তহবিল থেকে বিশেষ ছাড়ের ব্যবস্থা রয়েছে।' : 'Special fee waivers available for orphans and underprivileged students.')}
                  </p>
                  <div className="text-xs text-slate-700 space-y-1.5 pt-1">
                    <p><span className="font-bold text-[#0B382A]">{isBn ? 'ঠিকানা:' : 'Address:'}</span> {isBn ? 'নন্দুয়াইন ২২ নং ওয়ার্ড, গাজীপুর সিটি কর্পোরেশন' : 'Ward 22, Nanduyain, Gazipur'}</p>
                    <p><span className="font-bold text-[#0B382A]">{isBn ? 'অফিস সময়:' : 'Office Hours:'}</span> {web.officeHours || (isBn ? 'শনি - বৃহস্পতি: সকাল ৮টা - বিকাল ৫টা' : 'Sat - Thu: 8:00 AM - 5:00 PM')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 3. ELEGANT INSTITUTIONAL INTRODUCTION & HISTORY */}
        {/* ========================================================================= */}
        <section id="about" className="py-16 sm:py-24 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B382A] bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200">
                {t.aboutTag}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mt-3 leading-snug">
                {t.aboutHeading}
              </h2>
              <div className="w-16 h-1 bg-[#C6A04A] mx-auto mt-3 rounded-full" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              
              {/* Text Narrative */}
              <div className="lg:col-span-7 space-y-5 text-slate-700 text-sm sm:text-base leading-relaxed">
                <p className="text-slate-800 font-medium">
                  {t.aboutP1}
                </p>
                <p>
                  {t.aboutP2}
                </p>

                {/* Mission & Vision Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                  <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-amber-900/10 hover:border-[#0B382A] transition">
                    <div className="w-10 h-10 rounded-xl bg-[#0B382A] text-white flex items-center justify-center mb-3">
                      <HeartHandshake className="w-5 h-5 text-[#C6A04A]" />
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">{t.aboutMissionTitle}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{t.aboutMissionDesc}</p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-amber-900/10 hover:border-[#0B382A] transition">
                    <div className="w-10 h-10 rounded-xl bg-[#0B382A] text-white flex items-center justify-center mb-3">
                      <Compass className="w-5 h-5 text-[#C6A04A]" />
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">{t.aboutVisionTitle}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{t.aboutVisionDesc}</p>
                  </div>
                </div>
              </div>

              {/* Institutional Core Pillars Display Card */}
              <div className="lg:col-span-5 bg-gradient-to-br from-[#0B382A] via-[#104836] to-[#072B20] rounded-3xl p-7 text-white shadow-xl space-y-6 border border-emerald-900">
                <div className="flex items-center gap-3.5 pb-4 border-b border-emerald-700/60">
                  <div className="w-14 h-14 rounded-2xl bg-white p-1 shrink-0 flex items-center justify-center shadow-md">
                    <img 
                      src={web.logoUrl || settings?.logoUrl || '/logo.png'} 
                      alt="Logo" 
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{isBn ? t.brandName : t.brandSubtitle}</h3>
                    <p className="text-xs text-[#C6A04A] font-semibold">{t.officialPledge}</p>
                  </div>
                </div>

                <div className="space-y-3.5 text-xs text-emerald-100/95 leading-relaxed">
                  <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800">
                    <p className="font-bold text-[#C6A04A] text-xs uppercase mb-1">
                      {isBn ? 'মূল লক্ষ্য ও অঙ্গীকার' : 'Core Institutional Pillar'}
                    </p>
                    <p>
                      {t.aboutPhilosophyDesc}
                    </p>
                  </div>

                  <div className="space-y-2 pt-1 text-xs">
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#C6A04A] shrink-0" />
                      <span>{t.strength1}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#C6A04A] shrink-0" />
                      <span>{t.strength4}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#C6A04A] shrink-0" />
                      <span>{t.strength10}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-emerald-800/80 flex items-center justify-between text-xs text-emerald-200">
                  <span>{isBn ? 'প্রতিষ্ঠা সাল: ২০১৬ইং' : 'Est. 2016'}</span>
                  <span className="text-[#C6A04A] font-bold">{isBn ? 'গাজীপুর, বাংলাদেশ' : 'Gazipur, Bangladesh'}</span>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 4. SIX ACADEMIC DEPARTMENTS WITH DISTINCT VISUAL PRESENTATION */}
        {/* ========================================================================= */}
        <section id="academics" className="py-16 sm:py-24 bg-[#FAF8F5] border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B382A] bg-white px-3.5 py-1.5 rounded-full border border-slate-200 shadow-2xs">
                {t.academicsTag}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mt-3 leading-snug">
                {t.academicsHeading}
              </h2>
              <div className="w-16 h-1 bg-[#C6A04A] mx-auto mt-3 rounded-full" />
              <p className="text-xs sm:text-sm text-slate-600 mt-2">{t.academicsSubtitle}</p>
            </div>

            {/* 6 Distinct Department Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {departmentsData.map((dept, idx) => {
                // Distinct styling accents for each department card
                const accents = [
                  { border: 'hover:border-emerald-700', badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200', iconBg: 'bg-emerald-100 text-emerald-800' },
                  { border: 'hover:border-amber-600', badgeBg: 'bg-amber-50 text-amber-900 border-amber-200', iconBg: 'bg-amber-100 text-amber-800' },
                  { border: 'hover:border-[#0B382A]', badgeBg: 'bg-emerald-50 text-[#0B382A] border-emerald-300', iconBg: 'bg-emerald-100 text-[#0B382A]' },
                  { border: 'hover:border-indigo-600', badgeBg: 'bg-indigo-50 text-indigo-900 border-indigo-200', iconBg: 'bg-indigo-100 text-indigo-800' },
                  { border: 'hover:border-amber-700', badgeBg: 'bg-amber-50 text-amber-800 border-amber-300', iconBg: 'bg-amber-100 text-amber-900' },
                  { border: 'hover:border-teal-700', badgeBg: 'bg-teal-50 text-teal-900 border-teal-200', iconBg: 'bg-teal-100 text-teal-800' },
                ];
                const acc = accents[idx % accents.length];

                return (
                  <div 
                    key={idx} 
                    className={`bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 ${acc.border} hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative`}
                  >
                    <div>
                      {/* Department Top Meta */}
                      <div className="flex items-center justify-between mb-4">
                        <span className={`text-xs font-bold px-3 py-1 rounded-full border ${acc.badgeBg}`}>
                          {dept.duration}
                        </span>
                        <span className="text-sm font-black text-slate-300 group-hover:text-[#C6A04A] transition font-mono">
                          {dept.number}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="font-extrabold text-slate-900 text-lg sm:text-xl group-hover:text-[#0B382A] transition leading-snug">
                        {dept.title}
                      </h3>

                      {/* Description */}
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2.5">
                        {dept.desc}
                      </p>

                      {/* Curriculum Highlights Bullets */}
                      <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5">
                        {dept.curriculum.slice(0, 2).map((c, cIdx) => (
                          <div key={cIdx} className="flex items-start gap-2 text-xs text-slate-600">
                            <Check className="w-3.5 h-3.5 text-[#C6A04A] shrink-0 mt-0.5" />
                            <span className="line-clamp-1">{c}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Footer Action */}
                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-700 bg-[#FAF8F5] px-2.5 py-1 rounded-md border border-slate-200">
                        {dept.feature}
                      </span>
                      <button
                        onClick={() => setSelectedDepartment(dept)}
                        className="text-xs font-bold text-[#0B382A] hover:text-[#145A43] flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                      >
                        <span>{isBn ? 'সিলেবাস ও বিস্তারিত' : 'Curriculum & Details'}</span>
                        <ArrowRight className="w-4 h-4 text-[#C6A04A]" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 5. WHY CHOOSE OUR MADRASAH SECTION (12 Institutional Strengths) */}
        {/* ========================================================================= */}
        <section id="strengths" className="py-16 sm:py-24 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B382A] bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200">
                {t.strengthsTag}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mt-3 leading-snug">
                {t.strengthsHeading}
              </h2>
              <div className="w-16 h-1 bg-[#C6A04A] mx-auto mt-3 rounded-full" />
              <p className="text-xs sm:text-sm text-slate-600 mt-2">{t.strengthsSubtitle}</p>
            </div>

            {/* 12 Distinct Strength Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { title: t.strength1, icon: <Award className="w-5 h-5 text-[#0B382A]" /> },
                { title: t.strength2, icon: <GraduationCap className="w-5 h-5 text-[#0B382A]" /> },
                { title: t.strength3, icon: <Building2 className="w-5 h-5 text-[#0B382A]" /> },
                { title: t.strength4, icon: <ScrollText className="w-5 h-5 text-[#0B382A]" /> },
                { title: t.strength5, icon: <Clock className="w-5 h-5 text-[#0B382A]" /> },
                { title: t.strength6, icon: <BookOpen className="w-5 h-5 text-[#0B382A]" /> },
                { title: t.strength7, icon: <Layers className="w-5 h-5 text-[#0B382A]" /> },
                { title: t.strength8, icon: <Sparkles className="w-5 h-5 text-[#0B382A]" /> },
                { title: t.strength9, icon: <CheckCircle2 className="w-5 h-5 text-[#0B382A]" /> },
                { title: t.strength10, icon: <Users className="w-5 h-5 text-[#0B382A]" /> },
                { title: t.strength11, icon: <Camera className="w-5 h-5 text-[#0B382A]" /> },
                { title: t.strength12, icon: <Zap className="w-5 h-5 text-[#0B382A]" /> },
              ].map((item, idx) => (
                <div 
                  key={idx} 
                  className="p-5 rounded-2xl bg-[#FAF8F5] border border-slate-200/80 hover:border-[#0B382A] hover:bg-white hover:shadow-md transition-all flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-white text-[#0B382A] shadow-xs flex items-center justify-center shrink-0 border border-slate-200/80">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                      {item.title}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 6. FACILITIES AND EDUCATIONAL ENVIRONMENT */}
        {/* ========================================================================= */}
        <section id="facilities" className="py-16 sm:py-24 bg-[#FAF8F5] border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B382A] bg-white px-3.5 py-1.5 rounded-full border border-slate-200 shadow-2xs">
                {t.facilitiesTag}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mt-3 leading-snug">
                {t.facilitiesHeading}
              </h2>
              <div className="w-16 h-1 bg-[#C6A04A] mx-auto mt-3 rounded-full" />
              <p className="text-xs sm:text-sm text-slate-600 mt-2">{t.facilitiesSubtitle}</p>
            </div>

            {/* 6 High-Quality Facility Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  title: t.facility1Title,
                  desc: t.facility1Desc,
                  icon: <Building2 className="w-6 h-6 text-[#C6A04A]" />,
                  badge: isBn ? 'আবাসিক' : 'Residential'
                },
                {
                  title: t.facility2Title,
                  desc: t.facility2Desc,
                  icon: <Users className="w-6 h-6 text-[#C6A04A]" />,
                  badge: isBn ? 'পৃথক ক্যাম্পাস' : 'Separate'
                },
                {
                  title: t.facility3Title,
                  desc: t.facility3Desc,
                  icon: <ShieldCheck className="w-6 h-6 text-[#C6A04A]" />,
                  badge: isBn ? '২৪/৭ নিরাপত্তা' : '24/7 Security'
                },
                {
                  title: t.facility4Title,
                  desc: t.facility4Desc,
                  icon: <Zap className="w-6 h-6 text-[#C6A04A]" />,
                  badge: isBn ? 'আইপিএস ব্যাকআপ' : 'Continuous Power'
                },
                {
                  title: t.facility5Title,
                  desc: t.facility5Desc,
                  icon: <Layers className="w-6 h-6 text-[#C6A04A]" />,
                  badge: isBn ? 'ডিজিটাল ল্যাব' : 'IT Lab'
                },
                {
                  title: t.facility6Title,
                  desc: t.facility6Desc,
                  icon: <HeartHandshake className="w-6 h-6 text-[#C6A04A]" />,
                  badge: isBn ? 'পুষ্টিকর খাদ্য' : 'Pure Care'
                },
              ].map((fac, idx) => (
                <div 
                  key={idx}
                  className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 hover:border-[#0B382A] hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-[#0B382A] flex items-center justify-center shadow-sm">
                        {fac.icon}
                      </div>
                      <span className="text-[11px] font-bold text-[#0B382A] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        {fac.badge}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                      {fac.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {fac.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 7. PRINCIPAL'S / MUHTAMIM'S MESSAGE (Dedicated Prestige Section) */}
        {/* ========================================================================= */}
        <section id="principal" className="py-16 sm:py-24 bg-gradient-to-br from-[#0B382A] via-[#104836] to-[#072B20] text-white border-b border-emerald-950 relative overflow-hidden">
          {/* Subtle Background Watermark */}
          <div className="absolute -right-20 -bottom-20 w-80 h-80 opacity-5 pointer-events-none">
            <svg viewBox="0 0 200 200" fill="currentColor" className="text-white w-full h-full">
              <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="8" fill="none" />
            </svg>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              
              {/* Left Column: Formal Portrait & Title Card */}
              <div className="lg:col-span-4 text-center">
                <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-emerald-600/40 shadow-2xl space-y-4 max-w-sm mx-auto">
                  <div className="w-32 h-32 rounded-full bg-white p-2 mx-auto shadow-inner border-2 border-[#C6A04A] flex items-center justify-center">
                    <img 
                      src={web.logoUrl || settings?.logoUrl || '/logo.png'} 
                      alt="Principal Seal" 
                      className="w-20 h-20 object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg sm:text-xl text-white">
                      {settings?.authorizedSignatoryName || t.aboutPrincipalName}
                    </h3>
                    <p className="text-xs text-[#C6A04A] font-semibold mt-1">
                      {t.principalBadge}
                    </p>
                    <p className="text-[11px] text-emerald-200 mt-0.5">
                      {isBn ? t.brandName : t.brandSubtitle}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-emerald-700/60 text-xs text-emerald-300">
                    <span>{isBn ? 'ফোন: ০১৬৭০৫২৯৩৩৩' : 'Phone: 01670529333'}</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Directional Message Narrative */}
              <div className="lg:col-span-8 space-y-5 text-left">
                <div className="inline-flex items-center gap-2 bg-[#C6A04A]/20 px-3.5 py-1 rounded-full border border-[#C6A04A]/40 text-[#C6A04A] text-xs font-bold">
                  <Quote className="w-3.5 h-3.5" />
                  <span>{t.principalTag}</span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight">
                  {t.principalHeading}
                </h2>

                <blockquote className="text-base sm:text-lg text-emerald-100 font-serif italic border-l-4 border-[#C6A04A] pl-5 py-2 leading-relaxed bg-white/5 rounded-r-2xl">
                  "{t.aboutPrincipalMessage}"
                </blockquote>

                <p className="text-xs sm:text-sm text-emerald-200/90 leading-relaxed">
                  {isBn 
                    ? 'আমাদের লক্ষ্য কেবল প্রাতিষ্ঠানিক ডিগ্রি অর্জন নয়; বরং কুরআন ও সুন্নাহর বাস্তব আমল, চরিত্রবান মানুষ এবং জাতির প্রতিটি অঙ্গনে অবদান রাখতে সক্ষম দূরদর্শী আলেম ও আদর্শ নাগরিক তৈরি করা। আপনাদের সন্তানদের আমানতদারিতার সাথে গড়ে তোলার এই কাফেলায় আপনাদের দোয়া ও সহযোগিতা কাম্য।'
                    : 'Our goal extends beyond diplomas to nurturing sincere Islamic practice, noble character, and insightful leaders ready to serve the nation and humanity. We invite parents to join hands in this noble endeavor.'
                  }
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    onClick={() => setAdmissionModalOpen(true)}
                    className="bg-[#C6A04A] hover:bg-amber-600 text-slate-950 font-bold px-6 py-2.5 rounded-xl shadow-md transition text-xs sm:text-sm flex items-center gap-2"
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>{t.admissionOnlineApplyBtn}</span>
                  </button>

                  <a
                    href="tel:01670529333"
                    className="bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-2.5 rounded-xl border border-white/20 transition text-xs sm:text-sm flex items-center gap-2"
                  >
                    <Phone className="w-4 h-4 text-[#C6A04A]" />
                    <span>{t.phone}</span>
                  </a>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 8. LATEST NOTICES (Live from Firestore) */}
        {/* ========================================================================= */}
        <section id="notices" className="py-16 sm:py-24 bg-[#FAF8F5] border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B382A] bg-white px-3.5 py-1.5 rounded-full border border-slate-200 shadow-2xs">
                {t.noticesTag}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mt-3 leading-snug">
                {t.noticesHeading}
              </h2>
              <div className="w-16 h-1 bg-[#C6A04A] mx-auto mt-3 rounded-full" />
              <p className="text-xs sm:text-sm text-slate-600 mt-2">{t.noticesSubtitle}</p>
            </div>

            {notices.length === 0 ? (
              <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center max-w-md mx-auto space-y-2 shadow-xs">
                <Bell className="w-9 h-9 text-slate-400 mx-auto" />
                <p className="text-sm font-bold text-slate-700">{t.noticeEmptyTitle}</p>
                <p className="text-xs text-slate-500">{t.noticeEmptyDesc}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {notices.map((n) => (
                  <div 
                    key={n.id} 
                    onClick={() => setSelectedNotice(n)}
                    className="bg-white rounded-3xl p-6 border border-slate-200 hover:border-[#0B382A] hover:shadow-lg transition flex flex-col justify-between shadow-2xs cursor-pointer group"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-3">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                          n.priority === 'urgent' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-[#0B382A]'
                        }`}>
                          {n.priority === 'urgent' ? t.noticeUrgent : t.noticeGeneral}
                        </span>
                        <span className="text-slate-500 flex items-center gap-1 font-sans">
                          <Calendar className="w-3.5 h-3.5 text-[#C6A04A]" />
                          {n.publishDate}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-base leading-snug group-hover:text-[#0B382A] transition">
                        {n.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed mt-2.5 line-clamp-3">
                        {n.content}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0B382A]">
                      <span>{isBn ? 'পূর্ণ নোটিশ পড়ুন' : 'Read Full Notice'}</span>
                      <ArrowRight className="w-4 h-4 text-[#C6A04A] group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 9. NEWS AND EVENTS */}
        {/* ========================================================================= */}
        <section id="news" className="py-16 sm:py-24 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B382A] bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200">
                {t.newsTag}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mt-3 leading-snug">
                {t.newsHeading}
              </h2>
              <div className="w-16 h-1 bg-[#C6A04A] mx-auto mt-3 rounded-full" />
              <p className="text-xs sm:text-sm text-slate-600 mt-2">{t.newsSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
              {[
                { title: t.newsItem1Title, desc: t.newsItem1Desc, date: t.newsItem1Date, badge: isBn ? 'ভর্তি বিজ্ঞপ্তি' : 'Admission' },
                { title: t.newsItem2Title, desc: t.newsItem2Desc, date: t.newsItem2Date, badge: isBn ? 'প্রতিযোগিতা' : 'Contest' },
                { title: t.newsItem3Title, desc: t.newsItem3Desc, date: t.newsItem3Date, badge: isBn ? 'অভিভাবক সভা' : 'Assembly' },
              ].map((news, idx) => (
                <div 
                  key={idx} 
                  className="bg-[#FAF8F5] rounded-3xl p-6 sm:p-7 border border-slate-200 hover:border-[#0B382A] hover:shadow-lg transition flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#C6A04A] bg-white px-3 py-1 rounded-full border border-slate-200">
                        {news.date}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-600 bg-slate-200/60 px-2 py-0.5 rounded">
                        {news.badge}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-base sm:text-lg leading-snug">{news.title}</h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{news.desc}</p>
                  </div>
                  <div className="pt-5 border-t border-slate-200/60 mt-5">
                    <button 
                      onClick={() => scrollToSection('contact')}
                      className="text-xs font-bold text-[#0B382A] hover:underline flex items-center gap-1.5"
                    >
                      <span>{isBn ? 'বিস্তারিত জানুন বা যোগাযোগ করুন' : 'Contact for Information'}</span>
                      <ArrowRight className="w-4 h-4 text-[#C6A04A]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* ONLINE RESULTS LOOKUP CARD */}
        {/* ========================================================================= */}
        <section id="results" className="py-14 sm:py-16 bg-[#F5F2EB] border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B382A] bg-white px-3.5 py-1.5 rounded-full border border-slate-200">
                {t.resultsTag}
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                {t.resultsHeading}
              </h3>
              <p className="text-xs text-slate-600 mt-1">{t.resultsSubtitle}</p>
            </div>

            <form onSubmit={handleSearchResult} className="bg-white p-5 sm:p-7 rounded-2xl border border-slate-300 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
                  <input
                    type="text"
                    value={searchStudentId}
                    onChange={(e) => setSearchStudentId(e.target.value)}
                    placeholder={t.resultsPlaceholder}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] text-sm font-semibold bg-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searchLoading}
                  className="bg-[#0B382A] hover:bg-[#145A43] text-white font-bold px-7 py-3 rounded-xl shadow-xs transition disabled:opacity-50 text-sm flex items-center justify-center gap-2 active:scale-95"
                >
                  {searchLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t.resultsSearchingBtn}</span>
                    </>
                  ) : (
                    <span>{t.resultsSearchBtn}</span>
                  )}
                </button>
              </div>

              {searchError && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{searchError}</span>
                </div>
              )}
            </form>

            {searchedStudent && searchedMarks && searchedMarks.length > 0 && (
              <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 animate-in fade-in">
                <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-200 gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{searchedStudent.fullName}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t.resultsStudentIdLabel}: <strong className="text-[#0B382A] font-bold">{searchedStudent.studentId}</strong> | {t.resultsClassLabel}: {searchedStudent.className} | {t.resultsRollLabel}: {searchedStudent.roll}
                    </p>
                  </div>
                  <span className="text-xs bg-emerald-100 text-[#0B382A] font-bold px-3 py-1 rounded-full border border-emerald-300">
                    {t.resultsCertifiedBadge}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#FAF8F5] text-slate-700 uppercase font-semibold">
                      <tr>
                        <th className="py-2.5 px-3">{t.resultsThExam}</th>
                        <th className="py-2.5 px-3">{t.resultsThSubject}</th>
                        <th className="py-2.5 px-3 text-center">{t.resultsThMaxMarks}</th>
                        <th className="py-2.5 px-3 text-center">{t.resultsThObtainedMarks}</th>
                        <th className="py-2.5 px-3 text-center">{t.resultsThGrade}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {searchedMarks.map((m) => (
                        <tr key={m.id} className="hover:bg-slate-50 transition">
                          <td className="py-2.5 px-3 font-medium text-slate-900">{m.examName || t.resultsDefaultExam}</td>
                          <td className="py-2.5 px-3">{m.subjectName}</td>
                          <td className="py-2.5 px-3 text-center text-slate-500">{m.maxMarks}</td>
                          <td className="py-2.5 px-3 text-center font-bold text-[#0B382A]">{m.marksObtained}</td>
                          <td className="py-2.5 px-3 text-center">
                            <span className="bg-emerald-50 text-[#0B382A] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                              {m.grade || t.resultsPassedGrade}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 10. BEAUTIFUL PHOTO GALLERY & CAMPUS VISUALS */}
        {/* ========================================================================= */}
        <section id="gallery" className="py-16 sm:py-24 bg-[#FAF8F5] border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B382A] bg-white px-3.5 py-1.5 rounded-full border border-slate-200 shadow-2xs">
                {t.galleryTag}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mt-3 leading-snug">
                {t.galleryHeading}
              </h2>
              <div className="w-16 h-1 bg-[#C6A04A] mx-auto mt-3 rounded-full" />
              <p className="text-xs sm:text-sm text-slate-600 mt-2">{t.gallerySubtitle}</p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
              {[
                { id: 'all', label: t.galFilterAll },
                { id: 'campus', label: t.galFilterCampus },
                { id: 'class', label: t.galFilterClass },
                { id: 'event', label: t.galFilterEvent },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setGalleryFilter(tab.id as any)}
                  className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                    galleryFilter === tab.id
                      ? 'bg-[#0B382A] text-white shadow-md'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Curated Institutional Gallery Items */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { title: t.gal1Title, desc: t.gal1Desc, cat: 'class', icon: <BookOpen className="w-6 h-6 text-[#0B382A]" /> },
                { title: t.gal2Title, desc: t.gal2Desc, cat: 'class', icon: <ScrollText className="w-6 h-6 text-[#0B382A]" /> },
                { title: t.gal3Title, desc: t.gal3Desc, cat: 'event', icon: <Award className="w-6 h-6 text-[#0B382A]" /> },
                { title: t.gal4Title, desc: t.gal4Desc, cat: 'campus', icon: <Building2 className="w-6 h-6 text-[#0B382A]" /> },
                { title: t.gal5Title, desc: t.gal5Desc, cat: 'class', icon: <GraduationCap className="w-6 h-6 text-[#0B382A]" /> },
                { title: t.gal6Title, desc: t.gal6Desc, cat: 'campus', icon: <Layers className="w-6 h-6 text-[#0B382A]" /> },
              ]
                .filter(item => galleryFilter === 'all' || item.cat === galleryFilter)
                .map((item, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => setLightboxImage({ title: item.title, desc: item.desc, category: item.cat })}
                    className="group relative rounded-3xl overflow-hidden bg-white aspect-4/3 flex flex-col items-center justify-center p-4 text-center border border-slate-200 hover:border-[#0B382A] hover:shadow-xl transition-all cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                      {item.icon}
                    </div>
                    <p className="font-bold text-xs sm:text-sm text-slate-900 leading-snug">{item.title}</p>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{item.desc}</p>
                    <span className="mt-2 text-[10px] text-[#0B382A] font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                      {isBn ? 'বড় করে দেখুন' : 'View Details'}
                    </span>
                  </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 11. ADMISSION CALL-TO-ACTION BANNER */}
        {/* ========================================================================= */}
        <section id="admission" className="py-16 sm:py-20 bg-gradient-to-r from-[#0B382A] via-[#104836] to-[#0B382A] text-white relative overflow-hidden">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C6A04A] bg-white/10 px-4 py-1.5 rounded-full border border-white/20">
              {isBn ? 'নতুন শিক্ষাবর্ষে ভর্তি চলছে' : 'Admissions Open for New Academic Year'}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight">
              {t.ctaBannerHeading}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl mx-auto leading-relaxed">
              {t.ctaBannerSub}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
              <button
                onClick={() => setAdmissionModalOpen(true)}
                className="bg-[#C6A04A] hover:bg-amber-600 text-slate-950 font-bold px-8 py-3.5 rounded-xl shadow-xl transition-all active:scale-95 text-xs sm:text-sm flex items-center gap-2"
              >
                <GraduationCap className="w-5 h-5" />
                <span>{t.ctaBannerApplyBtn}</span>
              </button>
              <a
                href="tel:01670529333"
                className="bg-white/10 hover:bg-white/20 text-white font-bold px-8 py-3.5 rounded-xl border border-white/25 transition-all text-xs sm:text-sm flex items-center gap-2"
              >
                <Phone className="w-4 h-4 text-[#C6A04A]" />
                <span>{t.ctaBannerCallBtn}</span>
              </a>
              <a
                href="https://wa.me/8801670529333"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-900/60 hover:bg-emerald-900 text-emerald-200 font-bold px-6 py-3.5 rounded-xl border border-emerald-500/30 transition-all text-xs sm:text-sm flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 12. CONTACT INFORMATION & DIRECT INQUIRY FORM */}
        {/* ========================================================================= */}
        <section id="contact" className="py-16 sm:py-24 bg-[#FAF8F5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B382A] bg-white px-3.5 py-1.5 rounded-full border border-slate-200 shadow-2xs">
                {t.contactTag}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mt-3 leading-snug">
                {t.contactHeading}
              </h2>
              <div className="w-16 h-1 bg-[#C6A04A] mx-auto mt-3 rounded-full" />
              <p className="text-xs sm:text-sm text-slate-600 mt-2">{t.contactSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              
              {/* Contact Information Cards */}
              <div className="space-y-4">
                <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#0B382A] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-[#0B382A]" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm sm:text-base">{t.contactAddressTitle}</p>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {t.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#0B382A] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-[#0B382A]" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm sm:text-base">{t.contactPhoneTitle}</p>
                    <a href="tel:01670529333" className="text-xs sm:text-sm text-[#0B382A] font-bold hover:underline mt-1 block font-sans">
                      {t.phone} (Imo / WhatsApp)
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#0B382A] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-[#0B382A]" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm sm:text-base">{t.contactEmailTitle}</p>
                    <a href={`mailto:${web.contactEmail || settings?.email || t.email}`} className="text-xs sm:text-sm text-[#0B382A] font-semibold hover:underline mt-1 block">
                      {web.contactEmail || settings?.email || t.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-5 rounded-2xl bg-emerald-50/90 border border-emerald-200 shadow-xs">
                  <div className="w-10 h-10 rounded-xl bg-white text-[#0B382A] flex items-center justify-center shrink-0 shadow-xs">
                    <Clock className="w-5 h-5 text-[#0B382A]" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm sm:text-base">{t.contactHoursTitle}</p>
                    <p className="text-xs text-emerald-950 mt-1 leading-relaxed">
                      {t.contactHoursValue}
                    </p>
                  </div>
                </div>
              </div>

              {/* Inquiry Message Form */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg">
                <h3 className="font-bold text-slate-900 text-lg mb-1">{t.contactFormTitle}</h3>
                <p className="text-xs text-slate-500 mb-6">{t.contactFormSubtitle}</p>

                {contactSuccess && (
                  <div className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                    <span>{t.formSuccessAlert}</span>
                  </div>
                )}

                <form onSubmit={handleContactSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">{t.formNameLabel}</label>
                    <input 
                      type="text" 
                      required 
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder={t.formNamePlaceholder} 
                      className="w-full p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] bg-[#FAF8F5]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">{t.formPhoneLabel}</label>
                    <input 
                      type="tel" 
                      required 
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder={t.formPhonePlaceholder} 
                      className="w-full p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] bg-[#FAF8F5]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">{t.formSubjectLabel}</label>
                    <input 
                      type="text" 
                      required 
                      value={contactSubject}
                      onChange={(e) => setContactSubject(e.target.value)}
                      placeholder={t.formSubjectPlaceholder} 
                      className="w-full p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] bg-[#FAF8F5]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">{t.formMessageLabel}</label>
                    <textarea 
                      required 
                      rows={4} 
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder={t.formMessagePlaceholder} 
                      className="w-full p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] bg-[#FAF8F5] leading-relaxed"
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={contactSubmitting}
                    className="w-full bg-[#0B382A] hover:bg-[#145A43] text-white font-bold py-3.5 rounded-xl shadow-md transition text-xs flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                  >
                    {contactSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t.formSubmittingBtn}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 text-[#C6A04A]" />
                        <span>{t.contactFormSubmitBtn}</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

            </div>
          </div>
        </section>
      </main>

      {/* ========================================================================= */}
      {/* 13. PROFESSIONAL INSTITUTIONAL FOOTER */}
      {/* ========================================================================= */}
      <PublicFooter
        onNavigateSection={scrollToSection}
        onOpenAdmissionModal={() => setAdmissionModalOpen(true)}
        onNavigateToPage={onNavigateToPage}
      />

      {/* Login Selection Modal */}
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

      {/* Online Admission Application Modal */}
      <AdmissionApplicationModal
        isOpen={admissionModalOpen}
        onClose={() => setAdmissionModalOpen(false)}
      />

      {/* Department Details Modal */}
      <DepartmentDetailsModal
        department={selectedDepartment}
        onClose={() => setSelectedDepartment(null)}
        onOpenAdmission={() => setAdmissionModalOpen(true)}
      />

      {/* Notice Reader Modal */}
      {selectedNotice && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in"
          onClick={() => setSelectedNotice(null)}
        >
          <div 
            className="relative max-w-lg w-full bg-white rounded-3xl p-6 sm:p-7 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                selectedNotice.priority === 'urgent' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-[#0B382A]'
              }`}>
                {selectedNotice.priority === 'urgent' ? t.noticeUrgent : t.noticeGeneral}
              </span>
              <button
                onClick={() => setSelectedNotice(null)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="font-bold text-slate-900 text-lg leading-snug">
              {selectedNotice.title}
            </h3>

            <p className="text-xs text-slate-500 flex items-center gap-1 font-sans">
              <Calendar className="w-3.5 h-3.5 text-[#C6A04A]" />
              <span>{isBn ? 'প্রকাশের তারিখ:' : 'Published:'} {selectedNotice.publishDate}</span>
            </p>

            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {selectedNotice.content}
            </div>

            <button
              onClick={() => setSelectedNotice(null)}
              className="w-full bg-[#0B382A] text-white py-2.5 rounded-xl font-bold text-xs"
            >
              {isBn ? 'বন্ধ করুন' : 'Close'}
            </button>
          </div>
        </div>
      )}

      {/* Gallery Details Modal */}
      {lightboxImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in"
          onClick={() => setLightboxImage(null)}
        >
          <div 
            className="relative max-w-lg w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-[#0B382A] mx-auto flex items-center justify-center">
              <Camera className="w-8 h-8 text-[#0B382A]" />
            </div>

            <div>
              <h3 className="font-bold text-slate-900 text-lg sm:text-xl">{lightboxImage.title}</h3>
              <p className="text-xs text-[#C6A04A] font-semibold mt-1 uppercase tracking-wider">{lightboxImage.category}</p>
            </div>

            <p className="p-4 rounded-2xl bg-[#FAF8F5] text-xs sm:text-sm text-slate-700 leading-relaxed border border-slate-200">
              {lightboxImage.desc}
            </p>

            <button
              onClick={() => setLightboxImage(null)}
              className="w-full bg-[#0B382A] text-white py-2.5 rounded-xl font-bold text-xs"
            >
              {isBn ? 'ঠিক আছে' : 'Close'}
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
