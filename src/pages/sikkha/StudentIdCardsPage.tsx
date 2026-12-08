import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useSettings } from '../../context/SettingsContext';
import { useLanguage } from '../../context/LanguageContext';
import { Student } from '../../types';
import { CreditCard, Printer, Search, CheckSquare, Square, Loader2 } from 'lucide-react';

export const StudentIdCardsPage: React.FC = () => {
  const { settings } = useSettings();
  const { language } = useLanguage();
  const isBn = language === 'bn';

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'students'), where('isArchived', '!=', true)));
        const list: Student[] = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Student));
        list.sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));
        setStudents(list);
        const initial: Record<string, boolean> = {};
        list.slice(0, 8).forEach((s) => { initial[s.id] = true; });
        setSelectedIds(initial);
      } catch (err) {
        console.warn('Could not load students for ID cards:', err);
      } finally {
        setLoading(false);
      }
    };
    loadStudents();
  }, []);

  const classes = Array.from(new Set(students.map((s) => s.className || 'অন্যান্য').filter(Boolean)));

  const filtered = students.filter((s) => {
    const cls = s.className || 'অন্যান্য';
    if (selectedClass !== 'all' && cls !== selectedClass) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (s.fullName || '').toLowerCase().includes(q) ||
      (s.studentId || '').toLowerCase().includes(q) ||
      (s.guardianPhone || '').includes(q)
    );
  });

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAllFiltered = () => {
    const allSelected = filtered.length > 0 && filtered.every((s) => selectedIds[s.id]);
    const next = { ...selectedIds };
    filtered.forEach((s) => { next[s.id] = !allSelected; });
    setSelectedIds(next);
  };

  const printableStudents = filtered.filter((s) => selectedIds[s.id]);

  return (
    <div className="space-y-6 font-bengali">
      {/* Header & Controls (hidden on print) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#6C3FF5]/10 text-[#6C3FF5] flex items-center justify-center">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                {isBn ? 'শিক্ষার্থী আইডি কার্ড' : 'Student ID Cards'}
              </h1>
              <p className="text-xs text-slate-500">
                {isBn ? 'শিক্ষার্থী নির্বাচন করে প্রিন্ট-রেডি আইডি কার্ড তৈরি করুন' : 'Select students and print ID cards'}
              </p>
            </div>
          </div>

          <button
            onClick={() => window.print()}
            disabled={printableStudents.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6C3FF5] hover:bg-[#5B2EE0] disabled:opacity-50 text-white text-xs font-bold shadow-sm transition"
          >
            <Printer className="w-4 h-4" />
            <span>{isBn ? `প্রিন্ট করুন (${printableStudents.length})` : `Print (${printableStudents.length})`}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isBn ? 'নাম, আইডি বা মোবাইল দিয়ে খুঁজুন...' : 'Search name, ID, phone...'}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#6C3FF5]"
            />
          </div>

          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#6C3FF5]"
          >
            <option value="all">{isBn ? 'সকল শ্রেণি / বিভাগ' : 'All Classes'}</option>
            {classes.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <button
            onClick={toggleAllFiltered}
            className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition"
          >
            <CheckSquare className="w-4 h-4 text-[#6C3FF5]" />
            <span>{isBn ? 'সব নির্বাচন / বাতিল' : 'Toggle All'}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <Loader2 className="w-8 h-8 animate-spin text-[#6C3FF5] mx-auto" />
        </div>
      ) : (
        <>
          {/* Selection Chips (hidden on print) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm no-print">
            <p className="text-xs font-bold text-slate-700 mb-2.5">
              {isBn ? `শিক্ষার্থী তালিকা (${filtered.length} জন)` : `Students (${filtered.length})`}
            </p>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
              {filtered.map((s) => {
                const checked = Boolean(selectedIds[s.id]);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleOne(s.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                      checked
                        ? 'bg-[#6C3FF5]/10 border-[#6C3FF5]/40 text-[#6C3FF5] font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    {checked ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                    <span>{s.fullName} ({s.studentId})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Printable ID Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 print:grid-cols-2 print:gap-4">
            {printableStudents.map((s) => (
              <div
                key={s.id}
                className="bg-white rounded-2xl border-2 border-[#130D26]/20 overflow-hidden shadow-sm break-inside-avoid print:shadow-none"
              >
                <div className="bg-gradient-to-r from-[#130D26] via-[#1B1336] to-[#6C3FF5] text-white px-4 py-3 flex items-center gap-2.5">
                  <img
                    src={settings.logoUrl || '/logo.png'}
                    alt="Logo"
                    className="w-9 h-9 rounded-lg bg-white p-0.5 object-contain shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{settings.institutionName}</p>
                    <p className="text-[10px] text-amber-300 font-semibold">
                      {isBn ? `শিক্ষার্থী পরিচয়পত্র • ${settings.currentSessionId}` : `Student ID Card • ${settings.currentSessionId}`}
                    </p>
                  </div>
                </div>

                <div className="p-4 flex items-center gap-3.5">
                  <div className="w-16 h-20 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                    <span className="text-xl font-extrabold text-[#6C3FF5]">
                      {(s.fullName || 'S').charAt(0)}
                    </span>
                  </div>
                  <div className="min-w-0 space-y-1 text-xs">
                    <p className="font-extrabold text-slate-900 text-sm truncate">{s.fullName}</p>
                    <p className="text-slate-600"><span className="font-semibold">{isBn ? 'আইডি:' : 'ID:'}</span> {s.studentId}</p>
                    <p className="text-slate-600"><span className="font-semibold">{isBn ? 'শ্রেণি:' : 'Class:'}</span> {s.className || '-'}</p>
                    <p className="text-slate-600"><span className="font-semibold">{isBn ? 'অভিভাবক:' : 'Guardian:'}</span> {s.guardianPhone || '-'}</p>
                  </div>
                </div>

                <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                  <span>{settings.phone}</span>
                  <span className="font-bold text-[#130D26]">
                    {settings.authorizedSignatoryName || (isBn ? 'মুহতামিম' : 'Principal')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
