import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, writeBatch } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { Student } from '../../types';
import {
  CalendarOff,
  NotebookPen,
  BookMarked,
  ArrowUpCircle,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Loader2
} from 'lucide-react';

type AcademicMode = 'studentLeave' | 'homework' | 'syllabus' | 'sessionUpgrade';

export const AcademicExtrasPage: React.FC<{ mode: AcademicMode }> = ({ mode }) => {
  const { language } = useLanguage();
  const { settings, updateSettings } = useSettings();
  const isBn = language === 'bn';

  const [students, setStudents] = useState<Student[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Leave form
  const [leaveStudentId, setLeaveStudentId] = useState('');
  const [leaveFrom, setLeaveFrom] = useState('');
  const [leaveTo, setLeaveTo] = useState('');
  const [leaveReason, setLeaveReason] = useState('');

  // Homework / Syllabus form
  const [className, setClassName] = useState('নূরানী');
  const [subject, setSubject] = useState('');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [dueDate, setDueDate] = useState('');

  // Session Upgrade state
  const [fromClass, setFromClass] = useState('');
  const [toClass, setToClass] = useState('');
  const [newSession, setNewSession] = useState('2027');
  const [promoting, setPromoting] = useState(false);
  const [promoteMsg, setPromoteMsg] = useState<string | null>(null);

  const collectionMap: Record<Exclude<AcademicMode, 'sessionUpgrade'>, string> = {
    studentLeave: 'student_leaves',
    homework: 'homework_diary',
    syllabus: 'syllabus_items',
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const sSnap = await getDocs(query(collection(db, 'students'), where('isArchived', '!=', true)));
        const sList: Student[] = [];
        sSnap.forEach((d) => sList.push({ id: d.id, ...d.data() } as Student));
        setStudents(sList);
        if (sList.length > 0 && !leaveStudentId) setLeaveStudentId(sList[0].id);

        if (mode !== 'sessionUpgrade') {
          const snap = await getDocs(collection(db, collectionMap[mode]));
          const list: any[] = [];
          snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
          setItems(list);
        }
      } catch (err) {
        console.warn('Academic extras load handled safely:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [mode]);

  const handleAddLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const stu = students.find((s) => s.id === leaveStudentId);
    if (!stu || !leaveFrom || !leaveReason.trim()) return;
    const payload = {
      studentDocId: stu.id,
      studentId: stu.studentId,
      studentName: stu.fullName,
      className: stu.className || '',
      fromDate: leaveFrom,
      toDate: leaveTo || leaveFrom,
      reason: leaveReason.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    try {
      const ref = await addDoc(collection(db, 'student_leaves'), payload);
      setItems((prev) => [{ id: ref.id, ...payload }, ...prev]);
      setLeaveReason('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleLeaveStatus = async (id: string, status: 'approved' | 'rejected') => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status } : it)));
    try {
      await updateDoc(doc(db, 'student_leaves', id), { status });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddAcademicItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || mode === 'sessionUpgrade' || mode === 'studentLeave') return;
    const payload = {
      className,
      subject: subject.trim() || (isBn ? 'সাধারণ' : 'General'),
      title: title.trim(),
      details: details.trim(),
      dueDate: dueDate || new Date().toISOString().slice(0, 10),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    try {
      const ref = await addDoc(collection(db, collectionMap[mode]), payload);
      setItems((prev) => [{ id: ref.id, ...payload }, ...prev]);
      setTitle('');
      setDetails('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (mode === 'sessionUpgrade') return;
    setItems((prev) => prev.filter((it) => it.id !== id));
    try {
      await deleteDoc(doc(db, collectionMap[mode], id));
    } catch (err) {
      console.error(err);
    }
  };

  const handlePromoteClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromClass || !toClass.trim()) return;
    setPromoting(true);
    setPromoteMsg(null);
    try {
      const targets = students.filter((s) => s.className === fromClass);
      const batch = writeBatch(db);
      targets.forEach((s) => {
        batch.update(doc(db, 'students', s.id), {
          className: toClass.trim(),
          sessionId: newSession.trim() || settings.currentSessionId,
          updatedAt: new Date().toISOString(),
        });
      });
      await batch.commit();
      if (newSession.trim()) {
        await updateSettings({ currentSessionId: newSession.trim() });
      }
      setPromoteMsg(
        isBn
          ? `সফলভাবে ${targets.length} জন শিক্ষার্থীকে "${fromClass}" থেকে "${toClass}" শ্রেণিতে উন্নীত করা হয়েছে।`
          : `Promoted ${targets.length} students from ${fromClass} to ${toClass}.`
      );
    } catch (err) {
      console.error(err);
      setPromoteMsg(isBn ? 'প্রমোশন সম্পন্ন করতে সমস্যা হয়েছে।' : 'Failed to promote students.');
    } finally {
      setPromoting(false);
    }
  };

  const classes = Array.from(new Set(students.map((s) => s.className || '').filter(Boolean)));

  const headerMeta: Record<AcademicMode, { title: string; desc: string; icon: React.ComponentType<{ className?: string }> }> = {
    studentLeave: {
      title: isBn ? 'শিক্ষার্থীর ছুটি ব্যবস্থাপনা' : 'Student Leave Management',
      desc: isBn ? 'শিক্ষার্থীদের ছুটির আবেদন, অনুমোদন ও রেকর্ড' : 'Manage student leave requests',
      icon: CalendarOff,
    },
    homework: {
      title: isBn ? 'বাড়ির কাজ ও ডায়েরি' : 'Homework & Diary',
      desc: isBn ? 'শ্রেণি ও বিষয়ভিত্তিক দৈনিক বাড়ির কাজ ও ডায়েরি' : 'Class and subject homework diary',
      icon: NotebookPen,
    },
    syllabus: {
      title: isBn ? 'পাঠ্যসূচি ও সিলেবাস' : 'Syllabus Tracker',
      desc: isBn ? 'শ্রেণি ও পরীক্ষাভিত্তিক সিলেবাস তালিকা' : 'Manage class and term syllabus',
      icon: BookMarked,
    },
    sessionUpgrade: {
      title: isBn ? 'নতুন শিক্ষাবর্ষ ও শ্রেণি প্রমোশন' : 'New Academic Session & Promotion',
      desc: isBn ? 'শিক্ষাবর্ষ পরিবর্তন এবং এক ক্লিকে শিক্ষার্থীদের পরবর্তী শ্রেণিতে উন্নীত করুন' : 'Promote classes and switch session',
      icon: ArrowUpCircle,
    },
  };

  const Icon = headerMeta[mode].icon;

  return (
    <div className="space-y-6 font-bengali">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-[#6C3FF5]/10 text-[#6C3FF5] flex items-center justify-center shrink-0">
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900">{headerMeta[mode].title}</h1>
          <p className="text-xs text-slate-500">{headerMeta[mode].desc}</p>
        </div>
      </div>

      {mode === 'sessionUpgrade' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm max-w-2xl space-y-5">
          <form onSubmit={handlePromoteClass} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'বর্তমান শ্রেণি' : 'From Class'}
                </label>
                <select
                  value={fromClass}
                  onChange={(e) => setFromClass(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#6C3FF5]"
                >
                  <option value="">{isBn ? 'শ্রেণি নির্বাচন করুন' : 'Select class'}</option>
                  {classes.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'নতুন শ্রেণি (প্রমোশন)' : 'Promote To Class'}
                </label>
                <input
                  type="text"
                  value={toClass}
                  onChange={(e) => setToClass(e.target.value)}
                  required
                  placeholder={isBn ? 'যেমন: হিফজ / মিজান' : 'e.g. Next Class'}
                  className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#6C3FF5]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isBn ? 'নতুন শিক্ষাবর্ষ' : 'New Session'}
              </label>
              <input
                type="text"
                value={newSession}
                onChange={(e) => setNewSession(e.target.value)}
                className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#6C3FF5]"
              />
            </div>

            {promoteMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                {promoteMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={promoting}
              className="px-5 py-2.5 rounded-xl bg-[#6C3FF5] hover:bg-[#5B2EE0] text-white text-xs font-bold shadow-sm transition inline-flex items-center gap-2"
            >
              {promoting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isBn ? 'শ্রেণি প্রমোশন সম্পন্ন করুন' : 'Promote Class'}</span>
            </button>
          </form>
        </div>
      ) : mode === 'studentLeave' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form onSubmit={handleAddLeave} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 h-fit">
            <h3 className="text-sm font-bold text-slate-900">{isBn ? 'নতুন ছুটির আবেদন' : 'New Leave Request'}</h3>
            <select
              value={leaveStudentId}
              onChange={(e) => setLeaveStudentId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.fullName} ({s.studentId})</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="date" value={leaveFrom} onChange={(e) => setLeaveFrom(e.target.value)} required className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl" />
              <input type="date" value={leaveTo} onChange={(e) => setLeaveTo(e.target.value)} className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl" />
            </div>
            <textarea
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
              placeholder={isBn ? 'ছুটির কারণ লিখুন...' : 'Leave reason...'}
              required
              rows={3}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#6C3FF5] hover:bg-[#5B2EE0] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" />
              <span>{isBn ? 'ছুটি যোগ করুন' : 'Add Leave'}</span>
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900">{isBn ? 'ছুটির তালিকা' : 'Leave Requests'}</h3>
            {loading ? (
              <Loader2 className="w-6 h-6 animate-spin text-[#6C3FF5] mx-auto my-8" />
            ) : items.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">{isBn ? 'কোনো ছুটির আবেদন নেই' : 'No leave records'}</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {items.map((it) => (
                  <div key={it.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{it.studentName} ({it.studentId})</p>
                      <p className="text-[11px] text-slate-500">{it.fromDate} → {it.toDate} • {it.reason}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        it.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : it.status === 'rejected' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {it.status === 'approved' ? 'অনুমোদিত' : it.status === 'rejected' ? 'বাতিল' : 'অপেক্ষমাণ'}
                      </span>
                      <button onClick={() => handleLeaveStatus(it.id, 'approved')} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg" title="Approve"><CheckCircle2 className="w-4 h-4" /></button>
                      <button onClick={() => handleLeaveStatus(it.id, 'rejected')} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg" title="Reject"><XCircle className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(it.id)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form onSubmit={handleAddAcademicItem} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 h-fit">
            <h3 className="text-sm font-bold text-slate-900">{isBn ? 'নতুন এন্ট্রি যোগ করুন' : 'Add Entry'}</h3>
            <input type="text" value={className} onChange={(e) => setClassName(e.target.value)} placeholder={isBn ? 'শ্রেণি / জামাত' : 'Class'} className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl" />
            <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={isBn ? 'বিষয় / কিতাব' : 'Subject'} className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl" />
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder={isBn ? 'শিরোনাম / অধ্যায়' : 'Title / Topic'} className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl" />
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl" />
            <textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={3} placeholder={isBn ? 'বিস্তারিত নির্দেশনা...' : 'Details...'} className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#6C3FF5] hover:bg-[#5B2EE0] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" />
              <span>{isBn ? 'সংরক্ষণ করুন' : 'Save'}</span>
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900">{isBn ? 'তালিকা' : 'Entries'}</h3>
            {loading ? (
              <Loader2 className="w-6 h-6 animate-spin text-[#6C3FF5] mx-auto my-8" />
            ) : items.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">{isBn ? 'এখনো কোনো তথ্য যোগ করা হয়নি' : 'No entries yet'}</p>
            ) : (
              <div className="space-y-2.5">
                {items.map((it) => (
                  <div key={it.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] font-bold text-[#6C3FF5]">
                        <span>{it.className}</span>
                        <span>•</span>
                        <span>{it.subject}</span>
                        <span>•</span>
                        <span className="text-slate-500">{it.dueDate}</span>
                      </div>
                      <p className="text-xs font-bold text-slate-900 mt-1">{it.title}</p>
                      {it.details && <p className="text-xs text-slate-600 mt-0.5">{it.details}</p>}
                    </div>
                    <button onClick={() => handleDelete(it.id)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
