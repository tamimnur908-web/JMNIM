import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useSettings } from '../../context/SettingsContext';
import { useLanguage } from '../../context/LanguageContext';
import { Student } from '../../types';
import { FileBadge, Printer, Loader2 } from 'lucide-react';

type DocType = 'testimonial' | 'tc' | 'study' | 'admit';

export const CertificatesPage: React.FC<{ initialDocType?: DocType }> = ({ initialDocType = 'testimonial' }) => {
  const { settings } = useSettings();
  const { language } = useLanguage();
  const isBn = language === 'bn';

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [docType, setDocType] = useState<DocType>(initialDocType);
  const [examName, setExamName] = useState('বার্ষিক পরীক্ষা ২০২৬');

  useEffect(() => {
    setDocType(initialDocType);
  }, [initialDocType]);

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'students'), where('isArchived', '!=', true)));
        const list: Student[] = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Student));
        list.sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));
        setStudents(list);
        if (list.length > 0) setSelectedStudentId(list[0].id);
      } catch (err) {
        console.warn('Could not load students for certificates:', err);
      } finally {
        setLoading(false);
      }
    };
    loadStudents();
  }, []);

  const student = students.find((s) => s.id === selectedStudentId);

  const docTitles: Record<DocType, { bn: string; en: string }> = {
    testimonial: { bn: 'প্রশংসাপত্র (Testimonial)', en: 'Testimonial Certificate' },
    tc: { bn: 'ছাড়পত্র (Transfer Certificate)', en: 'Transfer Certificate' },
    study: { bn: 'অধ্যয়ন সনদপত্র (Study Certificate)', en: 'Study Certificate' },
    admit: { bn: 'পরীক্ষার প্রবেশপত্র (Admit Card)', en: 'Exam Admit Card' },
  };

  return (
    <div className="space-y-6 font-bengali">
      {/* Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#6C3FF5]/10 text-[#6C3FF5] flex items-center justify-center">
              <FileBadge className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                {isBn ? 'সনদপত্র ও প্রবেশপত্র' : 'Certificates & Admit Cards'}
              </h1>
              <p className="text-xs text-slate-500">
                {isBn ? 'প্রশংসাপত্র, ছাড়পত্র, অধ্যয়ন সনদ ও প্রবেশপত্র প্রিন্ট করুন' : 'Generate and print official certificates & admit cards'}
              </p>
            </div>
          </div>

          <button
            onClick={() => window.print()}
            disabled={!student}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6C3FF5] hover:bg-[#5B2EE0] disabled:opacity-50 text-white text-xs font-bold shadow-sm transition"
          >
            <Printer className="w-4 h-4" />
            <span>{isBn ? 'প্রিন্ট করুন' : 'Print Document'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value as DocType)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:border-[#6C3FF5]"
          >
            <option value="testimonial">{docTitles.testimonial.bn}</option>
            <option value="tc">{docTitles.tc.bn}</option>
            <option value="study">{docTitles.study.bn}</option>
            <option value="admit">{docTitles.admit.bn}</option>
          </select>

          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:border-[#6C3FF5]"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.fullName} ({s.studentId})
              </option>
            ))}
          </select>

          {docType === 'admit' && (
            <input
              type="text"
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
              placeholder={isBn ? 'পরীক্ষার নাম...' : 'Exam name...'}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#6C3FF5]"
            />
          )}
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <Loader2 className="w-8 h-8 animate-spin text-[#6C3FF5] mx-auto" />
        </div>
      ) : !student ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 text-xs text-slate-500">
          {isBn ? 'কোনো শিক্ষার্থী পাওয়া যায়নি।' : 'No student found.'}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border-4 border-double border-[#130D26]/30 p-8 sm:p-12 shadow-sm max-w-3xl mx-auto print:border-2 print:shadow-none">
          {/* Header */}
          <div className="text-center border-b-2 border-slate-200 pb-5 mb-6 space-y-1.5">
            <img src={settings.logoUrl || '/logo.png'} alt="Logo" className="w-14 h-14 mx-auto object-contain" />
            <h2 className="text-xl font-extrabold text-[#130D26]">{settings.institutionName}</h2>
            <p className="text-xs text-slate-500">{settings.address} • {settings.phone}</p>
            <div className="inline-block mt-2 px-5 py-1.5 rounded-full bg-[#130D26] text-amber-300 text-sm font-bold">
              {docType === 'admit' ? `${docTitles.admit.bn} — ${examName}` : docTitles[docType].bn}
            </div>
          </div>

          {/* Body */}
          {docType === 'admit' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-800 bg-slate-50 p-5 rounded-2xl border border-slate-200">
              <p><span className="font-bold">শিক্ষার্থীর নাম:</span> {student.fullName}</p>
              <p><span className="font-bold">আইডি / রোল:</span> {student.studentId}</p>
              <p><span className="font-bold">শ্রেণি / বিভাগ:</span> {student.className || '-'}</p>
              <p><span className="font-bold">অভিভাবকের নাম:</span> {student.guardianName || '-'}</p>
              <p><span className="font-bold">শিক্ষাবর্ষ:</span> {settings.currentSessionId}</p>
              <p><span className="font-bold">অভিভাবক মোবাইল:</span> {student.guardianPhone || '-'}</p>
            </div>
          ) : (
            <div className="space-y-4 text-sm sm:text-base text-slate-800 leading-relaxed text-justify">
              <p>
                এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, <span className="font-bold">{student.fullName}</span> (আইডি: <span className="font-bold">{student.studentId}</span>),
                অভিভাবক: <span className="font-bold">{student.guardianName || '—'}</span>,
                অত্র মাদরাসার <span className="font-bold">{student.className || '—'}</span> শ্রেণির/বিভাগের একজন নিয়মিত শিক্ষার্থী
                {docType === 'tc' ? ' ছিল।' : '।'}
              </p>
              <p>
                {docType === 'testimonial' && 'আমার জানামতে সে উত্তম চরিত্রের অধিকারী এবং মাদরাসার নিয়ম-শৃঙ্খলা মেনে চলেছে। আমি তার জীবনের সার্বিক উন্নতি ও সফলতা কামনা করি।'}
                {docType === 'tc' && 'অভিভাবকের আবেদনের প্রেক্ষিতে তাকে অত্র প্রতিষ্ঠান হতে ছাড়পত্র প্রদান করা হলো। তার চরিত্র ও আচরণ সন্তোষজনক ছিল।'}
                {docType === 'study' && `বর্তমানে সে শিক্ষাবর্ষ ${settings.currentSessionId}-এ অত্র প্রতিষ্ঠানে অধ্যয়নরত আছে।`}
              </p>
            </div>
          )}

          {/* Footer / Signatory */}
          <div className="mt-14 pt-6 flex items-end justify-between text-xs text-slate-600">
            <div>
              <p>{isBn ? 'তারিখ:' : 'Date:'} {new Date().toLocaleDateString(isBn ? 'bn-BD' : 'en-US')}</p>
            </div>
            <div className="text-center border-t border-slate-400 pt-2 px-6">
              <p className="font-bold text-slate-900">{settings.authorizedSignatoryName || 'মুহতামিম'}</p>
              <p className="text-[11px]">{settings.authorizedSignatoryTitle || 'প্রধান শিক্ষক / মুহতামিম'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
