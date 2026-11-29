import React from 'react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  ChevronRight,
  BookOpen,
  MessageCircle,
  GraduationCap
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { usePublicTranslation } from '../../utils/publicTranslations';

interface PublicFooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenAdmissionModal?: () => void;
  onNavigateToPage?: (page: string) => void;
}

export const PublicFooter: React.FC<PublicFooterProps> = ({
  onNavigateSection,
  onOpenAdmissionModal,
  onNavigateToPage,
}) => {
  const { settings } = useSettings();
  const web = settings.websiteSettings || {};
  const { t, isBn } = usePublicTranslation();

  return (
    <footer className={`bg-[#061A14] text-slate-300 border-t border-[#0B382A] transition-colors ${isBn ? 'font-bengali' : 'font-english'}`}>
      {/* Quranic / Hadith Inspiration Banner */}
      <div className="bg-gradient-to-r from-[#061A14] via-[#0B382A] to-[#061A14] py-8 px-4 border-b border-emerald-900/40 text-center">
        <div className="max-w-4xl mx-auto space-y-2">
          <p className="font-serif text-[#C6A04A] text-sm md:text-base tracking-widest uppercase">
            {t.footerVerseArabic}
          </p>
          <p className="text-emerald-100/95 text-base md:text-lg font-medium italic">
            "{t.footerVerseTranslation}"
          </p>
          <p className="text-xs text-[#C6A04A] font-semibold">— {t.footerVerseRef}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Col 1: Brand & Logo */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-[#C6A04A] bg-white p-1 shadow-md shrink-0 flex items-center justify-center">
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
                <h3 className="font-bold text-white text-sm sm:text-base leading-snug">
                  {isBn ? t.brandName : t.brandSubtitle}
                </h3>
                <p className="text-xs text-[#C6A04A] font-sans">
                  {isBn ? t.brandSubtitle : t.brandName}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              {t.footerBrandDesc}
            </p>

            <div className="pt-2 text-xs text-slate-400 space-y-1.5 border-t border-emerald-950">
              <p>
                <span className="text-slate-200 font-semibold">{t.aboutPrincipalTitle}:</span>{' '}
                {settings?.authorizedSignatoryName || t.aboutPrincipalName}
              </p>
              <p>
                <span className="text-slate-200 font-semibold">{isBn ? 'প্রতিষ্ঠা সাল:' : 'Established:'}</span>{' '}
                {t.established}
              </p>
            </div>
          </div>

          {/* Col 2: Academic Divisions (All 6 from Banner) */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-emerald-900/60 pb-2">
              <BookOpen className="w-4 h-4 text-[#C6A04A]" />
              <span>{t.footerAcademicLinks}</span>
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              {[
                { label: t.dept1Title },
                { label: t.dept2Title },
                { label: t.dept3Title },
                { label: t.dept4Title },
                { label: t.dept5Title },
                { label: t.dept6Title },
              ].map((item, idx) => (
                <li key={idx} className="flex items-center gap-1.5 hover:text-[#C6A04A] transition">
                  <ChevronRight className="w-3.5 h-3.5 text-[#C6A04A] shrink-0" />
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Quick & Admission Links */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-emerald-900/60 pb-2">
              <GraduationCap className="w-4 h-4 text-[#C6A04A]" />
              <span>{t.footerAdmissionLinks}</span>
            </h4>
            <div className="space-y-2.5 text-xs">
              {onOpenAdmissionModal && (
                <button
                  onClick={onOpenAdmissionModal}
                  className="w-full text-left p-2.5 rounded-xl bg-[#0B382A]/80 hover:bg-[#145A43] border border-emerald-800 transition flex items-center justify-between group"
                >
                  <span className="font-bold text-[#C6A04A]">{t.admissionOnlineApplyBtn}</span>
                  <ChevronRight className="w-4 h-4 text-[#C6A04A] group-hover:translate-x-1 transition-transform" />
                </button>
              )}

              <button
                onClick={() => onNavigateToPage?.('guardian-login')}
                className="w-full text-left p-2.5 rounded-xl bg-slate-900 hover:bg-emerald-950 border border-slate-800 hover:border-emerald-700 transition flex items-center justify-between group"
              >
                <div>
                  <p className="font-bold text-white">{t.modalOpt1Badge}</p>
                  <p className="text-[11px] text-slate-400">{t.modalOpt1Desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-emerald-400 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigateToPage?.('teacher-application')}
                className="w-full text-left p-2.5 rounded-xl bg-slate-900 hover:bg-amber-950/40 border border-slate-800 hover:border-amber-700/60 transition flex items-center justify-between group"
              >
                <div>
                  <p className="font-bold text-amber-300">{t.teacherCareer}</p>
                  <p className="text-[11px] text-slate-400">{isBn ? 'নতুন শিক্ষক নিয়োগ ফরম' : 'Faculty Application Form'}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-amber-400 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Col 4: Verified Contact Information */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-emerald-900/60 pb-2">
              <MapPin className="w-4 h-4 text-[#C6A04A]" />
              <span>{t.footerContactInfo}</span>
            </h4>
            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C6A04A] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{t.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C6A04A] shrink-0" />
                <a href="tel:01670529333" className="hover:text-emerald-300 transition font-sans">
                  {t.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <a href="https://wa.me/8801670529333" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-300 transition font-sans">
                  WhatsApp: {t.whatsapp}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C6A04A] shrink-0" />
                <a href={`mailto:${web.contactEmail || settings?.email || t.email}`} className="hover:text-emerald-300 transition">
                  {web.contactEmail || settings?.email || t.email}
                </a>
              </div>
              <div className="flex items-start gap-2.5 pt-1">
                <Clock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-[11px] text-slate-400">{t.contactHoursValue}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Slogan */}
        <div className="mt-12 pt-6 border-t border-emerald-950 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
          <p>{t.footerCopyright}</p>
          <p className="text-[#C6A04A] font-medium text-center sm:text-right">
            — {t.officialPledge} —
          </p>
        </div>
      </div>
    </footer>
  );
};
