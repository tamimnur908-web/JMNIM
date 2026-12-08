import React from 'react';
import { GraduationCap } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { usePublicTranslation } from '../../utils/publicTranslations';
import { resolveAdmissionCampaign } from '../../utils/admissionCampaignHelper';

interface MobileStickyAdmissionButtonProps {
  onApplyClick: () => void;
}

export const MobileStickyAdmissionButton: React.FC<MobileStickyAdmissionButtonProps> = ({
  onApplyClick,
}) => {
  const { settings } = useSettings();
  const { isBn } = usePublicTranslation();
  const campaign = resolveAdmissionCampaign(settings);

  if (!campaign.showMobileStickyButton) return null;

  const handleClick = () => {
    if (campaign.applicationUrl) {
      window.open(campaign.applicationUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    onApplyClick();
  };

  return (
    <div
      className={`md:hidden fixed bottom-3 left-3 right-3 z-40 pb-[env(safe-area-inset-bottom)] pointer-events-none ${
        isBn ? 'font-bengali' : 'font-english'
      }`}
    >
      <button
        type="button"
        onClick={handleClick}
        className="pointer-events-auto w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#0B382A] via-[#134E3A] to-[#0B382A] text-white border-2 border-[#C6A04A] shadow-xl shadow-emerald-950/30 text-xs font-extrabold tracking-wide active:scale-[0.98] transition-transform"
        aria-label={isBn ? 'ভর্তি চলছে — আবেদন করুন' : 'Admission Open — Apply Now'}
      >
        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
        <GraduationCap className="w-4 h-4 text-[#C6A04A] shrink-0" />
        <span>{isBn ? 'ভর্তি চলছে — আবেদন করুন' : 'Admission Open — Apply Now'}</span>
      </button>
    </div>
  );
};
