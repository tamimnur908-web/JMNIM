import React, { useState } from 'react';
import { 
  Menu, 
  X, 
  LogIn, 
  Phone, 
  Mail, 
  MapPin, 
  GraduationCap, 
  Briefcase, 
  UserCheck,
  ShieldCheck,
  Globe,
  MessageCircle
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { usePublicTranslation } from '../../utils/publicTranslations';
import { resolveAdmissionCampaign } from '../../utils/admissionCampaignHelper';

interface PublicHeaderProps {
  currentSection: string;
  onNavigateSection: (sectionId: string) => void;
  onOpenLoginModal: () => void;
  onOpenAdmissionModal?: () => void;
  onNavigateToPage?: (page: string) => void;
}

export const PublicHeader: React.FC<PublicHeaderProps> = ({
  currentSection,
  onNavigateSection,
  onOpenLoginModal,
  onOpenAdmissionModal,
  onNavigateToPage,
}) => {
  const { settings } = useSettings();
  const web = settings.websiteSettings || {};
  const { t, lang, setLang, isBn } = usePublicTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const campaign = resolveAdmissionCampaign(settings);

  const navLinks = [
    { id: 'home', label: t.navHome },
    { id: 'admission-notice', label: isBn ? 'ভর্তি বিজ্ঞপ্তি' : 'Admission Notice', highlight: true },
    { id: 'about', label: t.navAbout },
    { id: 'academics', label: t.navAcademics },
    { id: 'strengths', label: isBn ? 'বৈশিষ্ট্য' : 'Why Us' },
    { id: 'facilities', label: isBn ? 'সুবিধাসমূহ' : 'Facilities' },
    { id: 'principal', label: isBn ? 'মুহতামিমের বাণী' : 'Principal' },
    { id: 'notices', label: t.navNotices },
    { id: 'gallery', label: t.navGallery },
    { id: 'contact', label: t.navContact },
  ];

  const handleNavClick = (id: string) => {
    if (id === 'admission-notice' && onNavigateToPage) {
      onNavigateToPage('admission-info');
      setMobileMenuOpen(false);
      return;
    }
    onNavigateSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <>
    <header className={`fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-colors duration-200 ${isBn ? 'font-bengali' : 'font-english'}`}>
      {/* Global Admission Announcement Bar */}
      {campaign.showAnnouncementBar && (
        <div className="bg-gradient-to-r from-[#07261C] via-[#124D3A] to-[#07261C] text-white border-b border-[#C6A04A]/70 px-3 sm:px-6 py-1.5">
          <div className="max-w-7xl mx-auto flex items-center justify-center sm:justify-between gap-2 text-[11px] sm:text-xs">
            <p className="font-bold text-amber-100 truncate text-center sm:text-left">
              {campaign.announcementBarText}
            </p>
            <button
              type="button"
              onClick={() => onNavigateToPage ? onNavigateToPage('admission-info') : handleNavClick('admission-notice')}
              className="shrink-0 px-2.5 py-0.5 rounded-full bg-amber-400 hover:bg-amber-300 text-[#07261C] font-extrabold text-[11px] transition shadow-xs"
            >
              {isBn ? 'বিস্তারিত দেখুন' : 'View Details'}
            </button>
          </div>
        </div>
      )}

      {/* Top Bar with Contact Info, WhatsApp & Language Switcher */}
      <div className="bg-[#0B382A] text-emerald-100 text-xs py-2 px-4 sm:px-8 border-b border-[#145A43]">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2.5">
          {/* Left Side: Contact Details */}
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
            <a 
              href="tel:01670529333"
              className="flex items-center gap-1.5 hover:text-[#C6A04A] transition"
              title="কল করুন"
            >
              <Phone className="w-3.5 h-3.5 text-[#C6A04A]" />
              <span className="font-sans font-medium">{t.phone}</span>
            </a>
            
            <a 
              href="https://wa.me/8801670529333" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-[#C6A04A] transition text-emerald-200"
              title="WhatsApp / Imo Chat"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline font-sans">WhatsApp: {t.whatsapp}</span>
            </a>

            <a 
              href={`mailto:${web.contactEmail || settings?.email || t.email}`}
              className="hidden md:flex items-center gap-1.5 hover:text-[#C6A04A] transition"
              title="ইমেইল পাঠান"
            >
              <Mail className="w-3.5 h-3.5 text-[#C6A04A]" />
              <span>{web.contactEmail || settings?.email || t.email}</span>
            </a>

            <span className="hidden lg:flex items-center gap-1.5 text-emerald-200/90" title={t.address}>
              <MapPin className="w-3.5 h-3.5 text-[#C6A04A] shrink-0" />
              <span className="truncate max-w-xs">{isBn ? 'নন্দুয়াইন ২২ নং ওয়ার্ড, গাজীপুর সিটি কর্পোরেশন' : 'Ward 22, Nanduyain, Gazipur City'}</span>
            </span>
          </div>

          {/* Right Side: Established + Teacher Career + Language Switcher */}
          <div className="flex items-center gap-3 sm:gap-4 ml-auto">
            <span className="hidden sm:inline-block text-[11px] bg-[#145A43] text-amber-300 px-2.5 py-0.5 rounded font-medium border border-emerald-700">
              {t.established}
            </span>

            <button
              onClick={() => onNavigateToPage?.('teacher-application')}
              className="hover:text-[#C6A04A] transition text-[11px] underline underline-offset-2 flex items-center gap-1 font-semibold text-emerald-200"
            >
              <Briefcase className="w-3 h-3 text-[#C6A04A]" />
              <span>{t.teacherCareer}</span>
            </button>

            {/* Language Switcher */}
            <div className="flex items-center bg-[#145A43] border border-emerald-600/80 rounded-full p-0.5 shadow-inner">
              <div className="flex items-center px-1.5 text-amber-300">
                <Globe className="w-3 h-3" />
              </div>
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold transition-all ${
                  isBn 
                    ? 'bg-[#C6A04A] text-slate-950 shadow-xs' 
                    : 'text-emerald-200 hover:text-white'
                }`}
                title="বাংলা ভাষায় দেখুন"
                aria-label="Switch to Bangla"
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold transition-all ${
                  !isBn 
                    ? 'bg-[#C6A04A] text-slate-950 shadow-xs' 
                    : 'text-emerald-200 hover:text-white'
                }`}
                title="View in English"
                aria-label="Switch to English"
              >
                English
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Madrasah Name */}
          <div 
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 cursor-pointer group select-none shrink-0"
          >
            <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-[#0B382A] bg-white p-1 shadow-sm group-hover:scale-105 transition-transform shrink-0 flex items-center justify-center">
              <img 
                src={web.logoUrl || settings?.logoUrl || '/logo.png'} 
                alt="Madrasah Official Logo" 
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#0B382A] transition leading-snug">
                {isBn ? t.brandName : t.brandSubtitle}
              </h1>
              <p className="text-[11px] sm:text-xs text-[#0B382A]/90 font-sans tracking-wide">
                {isBn ? t.brandSubtitle : t.brandName}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1.5 ${
                  link.highlight
                    ? 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 font-bold'
                    : currentSection === link.id
                      ? 'text-[#0B382A] bg-emerald-50 border border-emerald-200 font-bold'
                      : 'text-slate-700 hover:text-[#0B382A] hover:bg-slate-50'
                }`}
              >
                {link.highlight && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shrink-0" />
                )}
                <span>{link.label}</span>
              </button>
            ))}
          </nav>

          {/* Desktop Login Button */}
          <div className="hidden xl:flex items-center gap-2.5">
            <button
              onClick={onOpenLoginModal}
              className="flex items-center gap-2 bg-[#0B382A] hover:bg-[#145A43] text-white px-4 py-2 rounded-xl font-bold text-xs shadow-md transition-all active:scale-95 border border-[#0B382A]"
            >
              <LogIn className="w-3.5 h-3.5 text-[#C6A04A]" />
              <span>{t.navLogin}</span>
            </button>
          </div>

          {/* Mobile Right Controls */}
          <div className="flex items-center gap-2 xl:hidden">
            <button
              onClick={() => setLang(isBn ? 'en' : 'bn')}
              className="flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-[#0B382A] px-2 py-1.5 rounded-lg text-xs font-bold"
              title="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#0B382A]" />
              <span>{isBn ? 'EN' : 'বাং'}</span>
            </button>

            <button
              onClick={onOpenLoginModal}
              className="flex items-center gap-1.5 bg-[#0B382A] text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-xs active:scale-95"
            >
              <LogIn className="w-3.5 h-3.5 text-[#C6A04A]" />
              <span>{t.navLogin}</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 hover:text-[#0B382A] hover:bg-slate-100 rounded-lg focus:outline-none transition"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 pt-4 pb-6 space-y-4 shadow-xl animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[#0B382A]" />
              <span>Language / ভাষা:</span>
            </span>
            <div className="flex items-center bg-white border border-slate-300 rounded-lg p-0.5 shadow-xs">
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                  isBn ? 'bg-[#0B382A] text-white' : 'text-slate-600 hover:text-[#0B382A]'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                  !isBn ? 'bg-[#0B382A] text-white' : 'text-slate-600 hover:text-[#0B382A]'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-slate-100">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`text-left px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  currentSection === link.id
                    ? 'text-[#0B382A] bg-emerald-50 border border-emerald-200 font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="space-y-2 pt-1">
            {onOpenAdmissionModal && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmissionModal();
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs font-bold shadow-xs"
              >
                <span className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#C6A04A]" />
                  <span>{t.admissionOnlineApplyBtn}</span>
                </span>
                <span className="text-[10px] bg-[#C6A04A] text-slate-950 px-2 py-0.5 rounded font-bold">Apply</span>
              </button>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateToPage?.('guardian-login');
              }}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[#0B382A] text-xs font-bold shadow-xs"
            >
              <span className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#0B382A]" />
                <span>{t.modalOpt1Badge}</span>
              </span>
              <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded font-bold">Portal</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateToPage?.('erp-login');
              }}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold shadow-xs"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#17345B]" />
                <span>{t.modalOpt2Badge}</span>
              </span>
              <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-bold">ERP</span>
            </button>
          </div>
        </div>
      )}
    </header>
    <div className={campaign.showAnnouncementBar ? 'h-[150px] sm:h-[146px]' : 'h-[118px] sm:h-[114px]'} aria-hidden="true" />
    </>
  );
};
