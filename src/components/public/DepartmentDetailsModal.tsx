import React from 'react';
import { 
  X, 
  BookOpen, 
  CheckCircle2, 
  GraduationCap, 
  Clock, 
  Award, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { usePublicTranslation } from '../../utils/publicTranslations';

export interface DepartmentInfo {
  number: string;
  title: string;
  desc: string;
  duration: string;
  feature: string;
  curriculum: string[];
  objectives: string[];
}

interface DepartmentDetailsModalProps {
  department: DepartmentInfo | null;
  onClose: () => void;
  onOpenAdmission: () => void;
}

export const DepartmentDetailsModal: React.FC<DepartmentDetailsModalProps> = ({
  department,
  onClose,
  onOpenAdmission,
}) => {
  const { t, isBn } = usePublicTranslation();

  if (!department) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200 ${isBn ? 'font-bengali' : 'font-english'}`}>
      <div 
        className="bg-white rounded-3xl shadow-2xl border border-emerald-900/10 max-w-xl w-full max-h-[90vh] overflow-y-auto transition-all scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0B382A] via-[#145A43] to-[#0B382A] p-6 text-white relative rounded-t-3xl">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition focus:outline-none"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#C6A04A] bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-[#C6A04A]/30">
            {department.number} • {department.duration}
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-white mt-1.5">
            {department.title}
          </h3>
          <p className="text-xs text-emerald-100/90 mt-2 leading-relaxed">
            {department.desc}
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 text-xs text-slate-700">
          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-2.5 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#0B382A]" />
              <span>{isBn ? 'পাঠ্যক্রম ও সিলেবাসের মূল বিষয়সমূহ:' : 'Curriculum & Key Subjects:'}</span>
            </h4>
            <div className="space-y-1.5 pl-1">
              {department.curriculum.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0B382A] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-2.5 flex items-center gap-2">
              <Award className="w-4 h-4 text-[#C6A04A]" />
              <span>{isBn ? 'শিক্ষাদানের লক্ষ্য ও উদ্দেশ্য:' : 'Educational Objectives:'}</span>
            </h4>
            <div className="space-y-1.5 pl-1">
              {department.objectives.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A04A] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => {
                onClose();
                onOpenAdmission();
              }}
              className="flex-1 bg-[#0B382A] hover:bg-[#145A43] text-white font-bold py-3 rounded-xl transition shadow-md flex items-center justify-center gap-2 text-xs"
            >
              <GraduationCap className="w-4 h-4 text-[#C6A04A]" />
              <span>{isBn ? 'এই বিভাগে ভর্তি আবেদন করুন' : 'Apply for this Department'}</span>
            </button>
            <button
              onClick={onClose}
              className="px-5 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition text-xs"
            >
              {isBn ? 'বন্ধ করুন' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
