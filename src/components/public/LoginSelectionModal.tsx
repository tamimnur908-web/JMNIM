import React from 'react';
import { 
  X, 
  UserCheck, 
  ShieldCheck, 
  Briefcase, 
  ArrowRight
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { usePublicTranslation } from '../../utils/publicTranslations';

interface LoginSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOption: (option: 'guardian' | 'erp' | 'teacher_application') => void;
}

export const LoginSelectionModal: React.FC<LoginSelectionModalProps> = ({
  isOpen,
  onClose,
  onSelectOption,
}) => {
  const { settings } = useSettings();
  const { t, isBn } = usePublicTranslation();

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200 ${isBn ? 'font-bengali' : 'font-english'}`}>
      <div 
        className="bg-white rounded-3xl shadow-2xl border border-emerald-100 max-w-lg w-full overflow-hidden transition-all scale-100 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition focus:outline-none"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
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
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 bg-emerald-950/70 px-2.5 py-0.5 rounded-full border border-amber-400/30">
                {t.modalBadge}
              </span>
              <h3 className="text-lg font-bold text-white mt-1">
                {t.modalTitle}
              </h3>
            </div>
          </div>
          <p className="text-xs text-emerald-100/90 mt-2">
            {t.modalSubtitle}
          </p>
        </div>

        {/* 3 Portal Options */}
        <div className="p-6 space-y-3.5 bg-slate-50">
          {/* Option 1: Student / Guardian Login */}
          <button
            onClick={() => {
              onClose();
              onSelectOption('guardian');
            }}
            className="w-full text-left p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-600 hover:shadow-lg transition-all group flex items-start gap-4 active:scale-[0.99]"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
              <UserCheck className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900 text-sm group-hover:text-emerald-800 transition">
                  {t.modalOpt1Title}
                </h4>
                <ArrowRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform shrink-0" />
              </div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {t.modalOpt1Desc}
              </p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-200">
                  {t.modalOpt1Badge}
                </span>
                <span className="text-[10px] text-slate-400">{t.modalOpt1Hint}</span>
              </div>
            </div>
          </button>

          {/* Option 2: Teacher & Staff ERP Login */}
          <button
            onClick={() => {
              onClose();
              onSelectOption('erp');
            }}
            className="w-full text-left p-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-600 hover:shadow-lg transition-all group flex items-start gap-4 active:scale-[0.99]"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center shrink-0 group-hover:bg-blue-700 group-hover:text-white transition-colors">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900 text-sm group-hover:text-blue-800 transition">
                  {t.modalOpt2Title}
                </h4>
                <ArrowRight className="w-4 h-4 text-blue-600 group-hover:translate-x-1 transition-transform shrink-0" />
              </div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {t.modalOpt2Desc}
              </p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className="text-[10px] bg-blue-50 text-blue-800 font-bold px-2 py-0.5 rounded border border-blue-200">
                  {t.modalOpt2Badge}
                </span>
                <span className="text-[10px] text-slate-400">{t.modalOpt2Hint}</span>
              </div>
            </div>
          </button>

          {/* Option 3: Teacher Job Application */}
          <button
            onClick={() => {
              onClose();
              onSelectOption('teacher_application');
            }}
            className="w-full text-left p-4 rounded-2xl bg-white border border-slate-200 hover:border-amber-600 hover:shadow-lg transition-all group flex items-start gap-4 active:scale-[0.99]"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <Briefcase className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900 text-sm group-hover:text-amber-800 transition">
                  {t.modalOpt3Title}
                </h4>
                <ArrowRight className="w-4 h-4 text-amber-600 group-hover:translate-x-1 transition-transform shrink-0" />
              </div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {t.modalOpt3Desc}
              </p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className="text-[10px] bg-amber-50 text-amber-900 font-bold px-2 py-0.5 rounded border border-amber-200">
                  {t.modalOpt3Badge}
                </span>
                <span className="text-[10px] text-slate-400">{t.modalOpt3Hint}</span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
