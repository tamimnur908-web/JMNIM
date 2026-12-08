import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { collection, getDocs, query, where, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';
import {
  Users,
  GraduationCap,
  MapPin,
  Receipt,
  Bell,
  ArrowRight,
  CalendarCheck,
  UserPlus,
  CheckCircle2,
  Circle,
  Plus,
  Sparkles,
  AlertCircle,
  BookOpen,
  Award,
  CreditCard,
  ArrowUpCircle,
  MessageSquare,
  Wallet
} from 'lucide-react';
import { formatBDT, formatNumber, getTodayDateString } from '../utils/formatters';

interface TaskItem {
  id: string;
  title: string;
  done: boolean;
  createdAt: string;
}

export const DashboardPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const { settings } = useSettings();
  const { userProfile, isSuperAdmin } = useAuth();
  const isBn = language === 'bn';

  const [teacherCount, setTeacherCount] = useState<number>(0);
  const [studentCount, setStudentCount] = useState<number>(0);
  const [todayPresent, setTodayPresent] = useState<number>(0);
  const [todayLate, setTodayLate] = useState<number>(0);
  const [todayFees, setTodayFees] = useState<number>(0);
  const [monthFees, setMonthFees] = useState<number>(0);
  const [expectedMonthlyFees, setExpectedMonthlyFees] = useState<number>(0);
  const [pendingApprovalsCount, setPendingApprovalsCount] = useState<number>(0);
  const [cashBalance, setCashBalance] = useState<number>(0);
  const [recentNotices, setRecentNotices] = useState<any[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const today = getTodayDateString();
        const currentMonthPrefix = today.slice(0, 7); // YYYY-MM

        // 1. Teachers count
        const teachersSnap = await getDocs(collection(db, 'teachers'));
        setTeacherCount(teachersSnap.size);

        // 2. Students count & estimated monthly fee billing
        const studentsSnap = await getDocs(query(collection(db, 'students'), where('isArchived', '!=', true)));
        setStudentCount(studentsSnap.size);
        let expectedSum = 0;
        studentsSnap.forEach((d) => {
          const s = d.data();
          const fee = Number(s.monthlyFee || s.feeAmount || 0);
          expectedSum += fee > 0 ? fee : (settings.generalFees?.non_residential || 1500);
        });
        setExpectedMonthlyFees(expectedSum);

        // 3. Today's Teacher Attendance
        const attSnap = await getDocs(query(collection(db, 'teacher_attendance_events'), where('date', '==', today)));
        let present = 0;
        let late = 0;
        attSnap.forEach((d) => {
          const data = d.data();
          if (data.eventType === 'check_in') {
            present++;
            if (data.status === 'late') late++;
          }
        });
        setTodayPresent(present);
        setTodayLate(late);

        // 4. Fee Collection (today + this month)
        const feesSnap = await getDocs(collection(db, 'fee_payments'));
        let todaySum = 0;
        let monthSum = 0;
        feesSnap.forEach((d) => {
          const data = d.data();
          const amt = Number(data.paidAmount || 0);
          if (data.paymentDate === today) todaySum += amt;
          if (typeof data.paymentDate === 'string' && data.paymentDate.startsWith(currentMonthPrefix)) {
            monthSum += amt;
          }
        });
        setTodayFees(todaySum);
        setMonthFees(monthSum);

        // 5. Pending Approvals
        const appSnap = await getDocs(query(collection(db, 'student_approval_requests'), where('status', '==', 'pending')));
        setPendingApprovalsCount(appSnap.size);

        // 6. Cashbook Balance
        const txSnap = await getDocs(collection(db, 'cash_transactions'));
        let income = 0;
        let expense = 0;
        txSnap.forEach((d) => {
          const data = d.data();
          if (data.type === 'income') income += Number(data.amount || 0);
          else if (data.type === 'expense') expense += Number(data.amount || 0);
        });
        setCashBalance(income - expense);

        // 7. Notices
        const noticesSnap = await getDocs(collection(db, 'notices'));
        const nList: any[] = [];
        noticesSnap.forEach((d) => nList.push({ id: d.id, ...d.data() }));
        nList.sort((a, b) => (b.publishDate > a.publishDate ? 1 : -1));
        setRecentNotices(nList.slice(0, 3));

        // 8. My Tasks
        const tasksSnap = await getDocs(collection(db, 'sikkha_tasks'));
        const tList: TaskItem[] = [];
        tasksSnap.forEach((d) => tList.push({ id: d.id, ...(d.data() as Omit<TaskItem, 'id'>) }));
        tList.sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
        setTasks(tList.slice(0, 6));
      } catch (err) {
        console.warn('Dashboard data query handled safely:', err);
      }
    };

    fetchDashboardData();
  }, [settings.generalFees]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    const item: Omit<TaskItem, 'id'> = {
      title: trimmed,
      done: false,
      createdAt: new Date().toISOString(),
    };
    setNewTaskTitle('');
    try {
      const ref = await addDoc(collection(db, 'sikkha_tasks'), item);
      setTasks((prev) => [{ id: ref.id, ...item }, ...prev]);
    } catch {
      setTasks((prev) => [{ id: `local-${Date.now()}`, ...item }, ...prev]);
    }
  };

  const toggleTask = async (task: TaskItem) => {
    const updated = !task.done;
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: updated } : t)));
    if (!task.id.startsWith('local-')) {
      try {
        await updateDoc(doc(db, 'sikkha_tasks', task.id), { done: updated });
      } catch {
        // ignore offline/rule fallback
      }
    }
  };

  const hour = new Date().getHours();
  const greetingBn =
    hour < 12 ? 'শুভ সকাল' : hour < 16 ? 'শুভ দুপুর' : hour < 19 ? 'শুভ বিকাল' : 'শুভ সন্ধ্যা';
  const greetingEn =
    hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const firstName = (userProfile?.displayName || 'অ্যাডমিন').split(' ')[0];
  const collectionPercent =
    expectedMonthlyFees > 0 ? Math.min(100, Math.round((monthFees / expectedMonthlyFees) * 100)) : 0;
  const dueAmount = Math.max(0, expectedMonthlyFees - monthFees);

  const actionCount = (pendingApprovalsCount > 0 ? 1 : 0) + (todayPresent === 0 ? 1 : 0) + (dueAmount > 0 ? 1 : 0);

  return (
    <div className="space-y-6 font-bengali">
      {/* Sikkha-Style Dark Midnight-Violet Hero Summary Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#130D26] via-[#1B1336] to-[#261A4A] text-white p-5 sm:p-7 shadow-xl border border-white/10">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#6C3FF5]/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-6">
          {/* Top Greeting & Institution Info */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-purple-200/80 font-medium flex flex-wrap items-center gap-2">
                <span>{new Date().toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                <span>•</span>
                <span>{isBn ? `${formatNumber(teacherCount)} জন শিক্ষক` : `${teacherCount} Teachers`}</span>
                <span>•</span>
                <span>{isBn ? `${formatNumber(studentCount)} জন শিক্ষার্থী` : `${studentCount} Students`}</span>
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold mt-1 tracking-tight">
                {isBn ? `${greetingBn}, ${firstName}` : `${greetingEn}, ${firstName}`}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => onNavigate('sessionUpgrade')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{isBn ? `শিক্ষাবর্ষ ${settings.currentSessionId}` : `Session ${settings.currentSessionId}`}</span>
              </button>
              <button
                onClick={() => onNavigate('teacherAttendance')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-xs font-semibold text-emerald-300 transition"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{isBn ? `আজ উপস্থিত ${formatNumber(todayPresent)} জন` : `Present ${todayPresent}`}</span>
              </button>
            </div>
          </div>

          {/* Monthly Fee Collection Progress Card */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/10 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-purple-200/80 font-medium">
                  {isBn ? 'এ মাসের বেতন আদায়' : 'Monthly Fee Collection'}
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                  {formatBDT(monthFees)}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-400 text-[#130D26] text-xs font-extrabold shadow-sm">
                {isBn ? `${formatNumber(collectionPercent)}%` : `${collectionPercent}%`}
              </span>
            </div>

            <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#6C3FF5] to-[#9D7BFF] rounded-full transition-all duration-700"
                style={{ width: `${collectionPercent}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="bg-white/5 rounded-xl px-4 py-2.5 border border-white/5">
                <p className="text-[11px] text-purple-200/70">{isBn ? 'মোট মাসিক বিল (আনুমানিক)' : 'Estimated Monthly Bill'}</p>
                <p className="text-sm font-bold text-white mt-0.5">{formatBDT(expectedMonthlyFees)}</p>
              </div>
              <div
                onClick={() => onNavigate('feeManagement')}
                className="bg-white/5 hover:bg-white/10 cursor-pointer rounded-xl px-4 py-2.5 border border-white/5 transition"
              >
                <p className="text-[11px] text-rose-300/90">{isBn ? 'এ মাসের বকেয়া' : 'Monthly Dues'}</p>
                <p className="text-sm font-bold text-rose-300 mt-0.5">{formatBDT(dueAmount)}</p>
              </div>
              <div
                onClick={() => onNavigate('accounts')}
                className="bg-white/5 hover:bg-white/10 cursor-pointer rounded-xl px-4 py-2.5 border border-white/5 transition"
              >
                <p className="text-[11px] text-emerald-300/90">{isBn ? 'আজকের আদায় / ক্যাশ ব্যালেন্স' : 'Today / Cash Balance'}</p>
                <p className="text-sm font-bold text-emerald-300 mt-0.5">
                  {formatBDT(todayFees)} / {formatBDT(cashBalance)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions (`দ্রুত কাজ`) */}
      <div>
        <h2 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
          <span>{isBn ? 'দ্রুত কাজ' : 'Quick Actions'}</span>
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            onClick={() => onNavigate('studentAttendance')}
            className="bg-white hover:border-[#6C3FF5]/40 p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col items-center justify-center gap-2.5 group"
          >
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-800">{isBn ? 'হাজিরা নিন' : 'Take Attendance'}</span>
          </button>

          <button
            onClick={() => onNavigate('feeManagement')}
            className="bg-white hover:border-[#6C3FF5]/40 p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col items-center justify-center gap-2.5 group"
          >
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Receipt className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-800">{isBn ? 'বেতন জমা' : 'Collect Fee'}</span>
          </button>

          <button
            onClick={() => onNavigate('admissions')}
            className="bg-white hover:border-[#6C3FF5]/40 p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col items-center justify-center gap-2.5 group"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#6C3FF5]/10 text-[#6C3FF5] flex items-center justify-center group-hover:scale-110 transition-transform">
              <UserPlus className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-800">{isBn ? 'নতুন ভর্তি' : 'New Admission'}</span>
          </button>

          <button
            onClick={() => onNavigate('smsCenter')}
            className="bg-white hover:border-[#6C3FF5]/40 p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col items-center justify-center gap-2.5 group"
          >
            <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <MessageSquare className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-800">{isBn ? 'SMS ও বার্তা' : 'Send SMS'}</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Columns: Action Required + New Year Checklist + Module Shortcuts */}
        <div className="lg:col-span-2 space-y-5">
          {/* Action Required (`এখন যা করা দরকার`) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#6C3FF5]" />
                <span>{isBn ? 'এখন যা করা দরকার' : 'Action Required'}</span>
                {actionCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-bold">
                    {isBn ? formatNumber(actionCount) : actionCount}
                  </span>
                )}
              </h3>
            </div>

            <div className="divide-y divide-slate-100">
              <div className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    {isBn ? `আজকের শিক্ষক হাজিরা (${formatNumber(todayPresent)}/${formatNumber(teacherCount)})` : `Today's Teacher Attendance (${todayPresent}/${teacherCount})`}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isBn ? `বিলম্বে উপস্থিত: ${formatNumber(todayLate)} জন` : `Late arrivals: ${todayLate}`}
                  </p>
                </div>
                <button
                  onClick={() => onNavigate('teacherAttendance')}
                  className="px-3 py-1.5 rounded-xl bg-[#6C3FF5]/10 hover:bg-[#6C3FF5] text-[#6C3FF5] hover:text-white text-xs font-bold transition shrink-0"
                >
                  {isBn ? 'হাজিরা দেখুন' : 'View'}
                </button>
              </div>

              {isSuperAdmin && (
                <div className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      {isBn ? `অনুমোদনের অপেক্ষায় আবেদন (${formatNumber(pendingApprovalsCount)})` : `Pending Approvals (${pendingApprovalsCount})`}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {isBn ? 'নতুন ইউজার ও অভিভাবক অনুমোদন যাচাই করুন' : 'Review pending user & guardian approvals'}
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigate('userApprovals')}
                    className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-500 text-amber-700 hover:text-white text-xs font-bold transition shrink-0"
                  >
                    {isBn ? 'যাচাই করুন' : 'Review'}
                  </button>
                </div>
              )}

              <div className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    {isBn ? `বকেয়া বেতন আদায় (${formatBDT(dueAmount)})` : `Fee Collection Dues (${formatBDT(dueAmount)})`}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isBn ? 'বকেয়া শিক্ষার্থীদের বেতন সংগ্রহ ও রসিদ প্রদান করুন' : 'Collect overdue fees and issue receipts'}
                  </p>
                </div>
                <button
                  onClick={() => onNavigate('feeManagement')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white text-xs font-bold transition shrink-0"
                >
                  {isBn ? 'বেতন আদায়' : 'Collect'}
                </button>
              </div>
            </div>
          </div>

          {/* Session Preparation Checklist (`নতুন বছরের প্রস্তুতি`) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="bg-[#1B1336] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] text-purple-300 font-medium">
                  {isBn ? 'শিক্ষাবর্ষ ব্যবস্থাপনা' : 'Academic Cycle'}
                </p>
                <h3 className="text-sm font-bold mt-0.5">
                  {isBn ? 'নতুন শিক্ষাবর্ষের প্রস্তুতি' : 'New Session Preparation'}
                </h3>
              </div>
              <ArrowUpCircle className="w-6 h-6 text-[#9D7BFF]" />
            </div>

            <div className="p-5 divide-y divide-slate-100">
              <div className="py-3 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#6C3FF5]/10 text-[#6C3FF5] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">১</span>
                <div className="flex-1">
                  <p className="text-xs font-bold text-slate-900">{isBn ? 'বার্ষিক পরীক্ষা ও ফলাফল সম্পন্ন করুন' : 'Complete Annual Exams & Results'}</p>
                  <button onClick={() => onNavigate('exams')} className="text-[11px] text-[#6C3FF5] font-semibold hover:underline mt-1 inline-flex items-center gap-1">
                    <span>{isBn ? 'পরীক্ষা ও ফলাফলে যান' : 'Go to Exams'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="py-3 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#6C3FF5]/10 text-[#6C3FF5] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">২</span>
                <div className="flex-1">
                  <p className="text-xs font-bold text-slate-900">{isBn ? 'নতুন শিক্ষার্থীদের আইডি কার্ড ও সনদপত্র তৈরি' : 'Generate Student ID Cards & Certificates'}</p>
                  <button onClick={() => onNavigate('idCards')} className="text-[11px] text-[#6C3FF5] font-semibold hover:underline mt-1 inline-flex items-center gap-1">
                    <span>{isBn ? 'আইডি কার্ড তৈরি করুন' : 'Create ID Cards'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="py-3 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#6C3FF5]/10 text-[#6C3FF5] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">৩</span>
                <div className="flex-1">
                  <p className="text-xs font-bold text-slate-900">{isBn ? 'নতুন শিক্ষাবর্ষে শ্রেণি প্রমোশন শুরু করুন' : 'Promote Students to New Session'}</p>
                  <button onClick={() => onNavigate('sessionUpgrade')} className="text-[11px] text-[#6C3FF5] font-semibold hover:underline mt-1 inline-flex items-center gap-1">
                    <span>{isBn ? 'সেশন আপগ্রেডে যান' : 'Go to Session Upgrade'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* All Key Modules Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { id: 'idCards', label: isBn ? 'আইডি কার্ড' : 'ID Cards', icon: CreditCard, color: 'text-[#6C3FF5] bg-[#6C3FF5]/10' },
              { id: 'certificates', label: isBn ? 'সনদপত্র' : 'Certificates', icon: Award, color: 'text-amber-600 bg-amber-50' },
              { id: 'homework', label: isBn ? 'বাড়ির কাজ' : 'Homework', icon: BookOpen, color: 'text-emerald-600 bg-emerald-50' },
              { id: 'teacherSalary', label: isBn ? 'শিক্ষক বেতন' : 'Payroll', icon: Wallet, color: 'text-sky-600 bg-sky-50' },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  onClick={() => onNavigate(m.id)}
                  className="bg-white p-3.5 rounded-2xl border border-slate-200/80 hover:border-[#6C3FF5]/40 shadow-sm flex items-center gap-2.5 text-left transition"
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${m.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 truncate">{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: My Tasks + Recent Notices */}
        <div className="space-y-5">
          {/* My Tasks (`আমার কাজ`) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">{isBn ? 'আমার কাজ' : 'My Tasks'}</h3>
              <button
                onClick={() => onNavigate('myTasks')}
                className="text-[11px] font-bold text-[#6C3FF5] hover:underline"
              >
                {isBn ? 'সব দেখুন' : 'View All'}
              </button>
            </div>

            <form onSubmit={handleAddTask} className="flex gap-1.5">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder={isBn ? 'নতুন কাজ লিখুন...' : 'Add a task...'}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#6C3FF5]"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-[#6C3FF5] hover:bg-[#5B2EE0] text-white text-xs font-bold transition shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {tasks.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                {isBn ? 'কোনো বাকি কাজ নেই 🎉' : 'No pending tasks 🎉'}
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {tasks.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(task)}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-50 text-left transition"
                  >
                    {task.done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                    )}
                    <span className={`text-xs ${task.done ? 'line-through text-slate-400' : 'text-slate-700 font-medium'}`}>
                      {task.title}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Recent Notices (`সর্বশেষ নোটিস`) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-amber-500" />
                <span>{isBn ? 'সাম্প্রতিক নোটিস' : 'Recent Notices'}</span>
              </h3>
              <button
                onClick={() => onNavigate('notices')}
                className="text-[11px] font-bold text-[#6C3FF5] hover:underline"
              >
                {isBn ? 'সব নোটিস' : 'All'}
              </button>
            </div>

            {recentNotices.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                {isBn ? 'কোনো নোটিস নেই' : 'No notices found'}
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentNotices.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => onNavigate('notices')}
                    className="p-3 rounded-xl bg-slate-50 hover:bg-purple-50/50 border border-slate-100 cursor-pointer transition"
                  >
                    <p className="text-xs font-bold text-slate-800 line-clamp-1">{n.title}</p>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{n.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
