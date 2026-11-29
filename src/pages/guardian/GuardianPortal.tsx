import React, { useState, useEffect } from 'react';
import { 
  useAuth 
} from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { 
  GuardianProfile, 
  GuardianChildLink, 
  Student, 
  FeePayment, 
  ExamMark, 
  ClassRoutine, 
  Notice,
  GuardianRelationship
} from '../../types';
import { 
  fetchStudentPortalData, 
  requestLinkAnotherChild 
} from '../../services/guardianService';
import { 
  LayoutDashboard, 
  User, 
  CalendarCheck, 
  Receipt, 
  History, 
  Award, 
  CalendarDays, 
  Bell, 
  Settings, 
  LogOut, 
  Users, 
  ChevronDown, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Building2, 
  Phone, 
  Mail, 
  ArrowRight, 
  ShieldCheck, 
  Loader2,
  PlusCircle,
  X,
  CreditCard,
  FileText
} from 'lucide-react';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../../config/firebase';

export const GuardianPortal: React.FC = () => {
  const { currentUser, userProfile, logout } = useAuth();
  const { settings } = useSettings();

  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'profile' | 'attendance' | 'fees' | 'payment_history' | 'exams' | 'routine' | 'notices' | 'settings'
  >('dashboard');

  // Guardian profile state
  const [guardianData, setGuardianData] = useState<GuardianProfile | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  
  // Real ERP data for selected student
  const [portalData, setPortalData] = useState<{
    student: Student | null;
    attendanceRecords: { date: string; status: string; remarks?: string }[];
    feePayments: FeePayment[];
    examMarks: ExamMark[];
    routines: ClassRoutine[];
    notices: Notice[];
  }>({
    student: null,
    attendanceRecords: [],
    feePayments: [],
    examMarks: [],
    routines: [],
    notices: [],
  });

  const [loadingData, setLoadingData] = useState<boolean>(true);

  // Link another child modal state
  const [showAddChildModal, setShowAddChildModal] = useState<boolean>(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentId, setNewStudentId] = useState('');
  const [newRelationship, setNewRelationship] = useState<GuardianRelationship>('father');
  const [addChildLoading, setAddChildLoading] = useState(false);
  const [addChildMsg, setAddChildMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Mobile sidebar open
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // 1. Listen to Guardian profile in 'users'
  useEffect(() => {
    if (!currentUser) return;
    const userRef = doc(db, 'users', currentUser.uid);
    const unsub = onSnapshot(userRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const profile: GuardianProfile = {
          uid: currentUser.uid,
          fullName: data.displayName || 'সম্মানিত অভিভাবক',
          phoneNumber: data.phoneNumber || '',
          email: data.email || undefined,
          status: data.status || 'pending',
          approvedStudentIds: data.approvedStudentIds || [],
          children: data.children || [],
          createdAt: data.createdAt || '',
        };
        setGuardianData(profile);

        // Auto-select first approved child or first child
        if (!selectedStudentId && profile.children.length > 0) {
          const firstApproved = profile.children.find((c) => c.status === 'approved');
          if (firstApproved) {
            setSelectedStudentId(firstApproved.studentId);
          } else {
            setSelectedStudentId(profile.children[0].studentId);
          }
        }
      }
    });

    return () => unsub();
  }, [currentUser]);

  // 2. Fetch ERP data whenever selectedStudentId changes
  useEffect(() => {
    if (!selectedStudentId) {
      setLoadingData(false);
      return;
    }

    let isMounted = true;
    setLoadingData(true);

    fetchStudentPortalData(selectedStudentId)
      .then((res) => {
        if (isMounted) {
          setPortalData(res);
          setLoadingData(false);
        }
      })
      .catch((err) => {
        console.error("Error loading portal data:", err);
        if (isMounted) setLoadingData(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedStudentId]);

  // Selected child status
  const currentChildLink = guardianData?.children.find((c) => c.studentId === selectedStudentId);
  const isSelectedChildApproved = currentChildLink?.status === 'approved';

  // Fee metrics calculation
  const totalPaidAmount = portalData.feePayments.reduce((sum, p) => sum + (p.paidAmount || 0), 0);
  const studentMonthlyFee = portalData.student?.monthlyFee || 0;
  // Recent 6 months estimated due calculation
  const totalDueAmount = portalData.feePayments.length > 0
    ? portalData.feePayments[0].dueAmount || 0
    : 0;

  // Attendance metrics
  const totalAttendanceDays = portalData.attendanceRecords.length;
  const presentDays = portalData.attendanceRecords.filter((r) => r.status === 'present').length;
  const absentDays = portalData.attendanceRecords.filter((r) => r.status === 'absent').length;
  const lateDays = portalData.attendanceRecords.filter((r) => r.status === 'late').length;
  const attendanceRate = totalAttendanceDays > 0 ? Math.round((presentDays / totalAttendanceDays) * 100) : 100;

  // Handle submit link another child
  const handleLinkAnotherChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !guardianData) return;
    setAddChildMsg(null);

    if (!newStudentName.trim() || !newStudentId.trim()) {
      setAddChildMsg({ type: 'error', text: 'অনুগ্রহ করে শিক্ষার্থীর নাম ও আইডি প্রদান করুন।' });
      return;
    }

    setAddChildLoading(true);
    try {
      await requestLinkAnotherChild({
        guardianUid: currentUser.uid,
        guardianName: guardianData.fullName,
        guardianPhone: guardianData.phoneNumber,
        studentName: newStudentName.trim(),
        studentId: newStudentId.trim(),
        relationship: newRelationship,
      });

      setAddChildMsg({
        type: 'success',
        text: 'আবেদনটি সফলভাবে জমা হয়েছে। অ্যাডমিন অনুমোদনের পর তথ্য প্রদর্শিত হবে।',
      });
      setNewStudentName('');
      setNewStudentId('');
      setTimeout(() => {
        setShowAddChildModal(false);
        setAddChildMsg(null);
      }, 2500);
    } catch (err: any) {
      setAddChildMsg({ type: 'error', text: err?.message || 'আবেদন জমা দিতে সমস্যা হয়েছে।' });
    } finally {
      setAddChildLoading(false);
    }
  };

  const navMenuItems = [
    { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
    { id: 'profile', label: 'শিক্ষার্থীর প্রোফাইল', icon: User },
    { id: 'attendance', label: 'উপস্থিতি ও হাজিরা', icon: CalendarCheck },
    { id: 'fees', label: 'ফি ও বকেয়া বিবরণী', icon: Receipt },
    { id: 'payment_history', label: 'পেমেন্ট রশিদ ও হিস্ট্রি', icon: History },
    { id: 'exams', label: 'পরীক্ষার ফলাফল', icon: Award },
    { id: 'routine', label: 'ক্লাস রুটিন', icon: CalendarDays },
    { id: 'notices', label: 'নোটিশ বোর্ড', icon: Bell },
    { id: 'settings', label: 'অ্যাকাউন্ট সেটিংস', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-bengali text-slate-800 antialiased">
      {/* Top Navbar */}
      <header className="bg-emerald-900 text-white sticky top-0 z-30 shadow-md border-b border-emerald-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Portal title */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-lg bg-emerald-800 text-white"
            >
              <Users className="w-5 h-5" />
            </button>
            <div className="w-9 h-9 rounded-full bg-white p-0.5 shadow-sm">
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
              <h1 className="text-sm sm:text-base font-bold leading-tight">
                {settings?.institutionName || 'জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা'}
              </h1>
              <p className="text-[10px] text-amber-300 font-semibold tracking-wide">
                অভিভাবক ও শিক্ষার্থী পোর্টাল (Parent Portal)
              </p>
            </div>
          </div>

          {/* Student Selector & Guardian Profile Menu */}
          <div className="flex items-center gap-3">
            {/* Student Switcher dropdown */}
            {guardianData && guardianData.children.length > 0 && (
              <div className="relative">
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="bg-emerald-800 text-amber-300 font-bold text-xs py-1.5 px-3 rounded-xl border border-emerald-700 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer shadow-inner"
                >
                  {guardianData.children.map((ch) => (
                    <option key={ch.id} value={ch.studentId} className="bg-slate-900 text-white">
                      {ch.studentName} ({ch.studentId}) {ch.status !== 'approved' ? `[${ch.status === 'pending' ? 'পেন্ডিং' : 'বাতিল'}]` : '✓'}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Logout Button */}
            <button
              onClick={() => logout()}
              className="flex items-center gap-1.5 bg-rose-700/80 hover:bg-rose-700 text-white text-xs font-bold py-1.5 px-3 rounded-xl transition shadow-xs"
              title="লগআউট"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">লগআউট</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex gap-6">
        {/* Sidebar Navigation (Desktop) */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white rounded-3xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between transition-transform duration-200
          ${mobileMenuOpen ? 'translate-x-0 top-16 shadow-2xl' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div className="space-y-4">
            {/* Guardian Profile Header */}
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                {guardianData?.fullName.charAt(0) || 'অ'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-xs text-slate-900 truncate">{guardianData?.fullName}</p>
                <p className="text-[11px] text-emerald-800 font-sans">{guardianData?.phoneNumber}</p>
              </div>
            </div>

            {/* Navigation Menu */}
            <nav className="space-y-1">
              {navMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id as any);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                      isActive
                        ? 'bg-emerald-700 text-white shadow-xs font-bold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-emerald-800'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-amber-300' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Quick Action: Link Another Child */}
          <div className="pt-4 border-t border-slate-100">
            <button
              onClick={() => {
                setShowAddChildModal(true);
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 p-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold transition"
            >
              <PlusCircle className="w-4 h-4 text-amber-700" />
              <span>অন্য সন্তান লিঙ্ক করুন</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0">
          {/* Status Alert if child is Pending or Rejected */}
          {!isSelectedChildApproved && currentChildLink && (
            <div className={`p-4 rounded-2xl mb-6 border shadow-sm ${
              currentChildLink.status === 'pending'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}>
              <div className="flex items-start gap-3">
                <AlertCircle className={`w-5 h-5 shrink-0 mt-0.5 ${
                  currentChildLink.status === 'pending' ? 'text-amber-600' : 'text-rose-600'
                }`} />
                <div>
                  <h4 className="font-bold text-xs sm:text-sm">
                    {currentChildLink.status === 'pending'
                      ? `শিক্ষার্থী ${currentChildLink.studentName} (ID: ${currentChildLink.studentId}) এর লিঙ্ক আবেদন অনুমোদনের অপেক্ষায় রয়েছে`
                      : `শিক্ষার্থী ${currentChildLink.studentName} এর লিঙ্ক আবেদনটি প্রত্যাখ্যান করা হয়েছে`}
                  </h4>
                  <p className="text-xs mt-1 leading-relaxed">
                    {currentChildLink.status === 'pending'
                      ? 'মাদরাসা অ্যাডমিন শিক্ষার্থীর তথ্য যাচাই করে অনুমোদন প্রদান করার পর এই সন্তানের পূর্ণাঙ্গ তথ্য, ফলাফল ও হাজিরা দেখতে পাবেন।'
                      : `কারণ: ${currentChildLink.rejectionReason || 'যাচাইকরণে অসঙ্গতি পাওয়া গেছে। বিস্তারিত জানতে মাদরাসা অফিসে যোগাযোগ করুন।'}`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Loading indicator for ERP data */}
          {loadingData ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-3 shadow-xs">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-700 mx-auto" />
              <p className="text-xs font-bold text-slate-700">শিক্ষার্থীর তথ্য লোড হচ্ছে...</p>
            </div>
          ) : (
            <>
              {/* TAB 1: DASHBOARD */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6">
                  {/* Welcome Banner */}
                  <div className="bg-gradient-to-r from-emerald-800 to-teal-800 rounded-3xl p-6 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 bg-emerald-950/60 px-2.5 py-0.5 rounded">
                        অভিভাবক ড্যাশবোর্ড
                      </span>
                      <h2 className="text-lg sm:text-xl font-bold text-white mt-1">
                        আসসালামু আলাইকুম, {guardianData?.fullName}!
                      </h2>
                      <p className="text-xs text-emerald-100/90 mt-1">
                        নির্বাচিত শিক্ষার্থী: <strong className="text-white underline underline-offset-2">{portalData.student?.fullName || currentChildLink?.studentName || 'শিক্ষার্থী'}</strong> (আইডি: {selectedStudentId})
                      </p>
                    </div>

                    <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 text-center">
                      <p className="text-[10px] text-emerald-200 uppercase">শ্রেণি ও রোল</p>
                      <p className="text-sm font-bold text-white">
                        {portalData.student?.className || 'হিফজ/কিতাব'} - রোল: {portalData.student?.roll || '০১'}
                      </p>
                    </div>
                  </div>

                  {/* Summary Metric Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                      <p className="text-[11px] text-slate-500 font-medium">উপস্থিতির হার</p>
                      <p className="text-xl font-black text-emerald-700 mt-1">{attendanceRate}%</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{presentDays} দিন উপস্থিত / মোট {totalAttendanceDays} দিন</p>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                      <p className="text-[11px] text-slate-500 font-medium">মাসিক নির্ধারিত বেতন</p>
                      <p className="text-xl font-black text-slate-900 mt-1">{settings?.currencySymbol || '৳'} {studentMonthlyFee}</p>
                      <p className="text-[10px] text-emerald-700 mt-0.5">নিয়মিত প্রদেয়</p>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                      <p className="text-[11px] text-slate-500 font-medium">সর্বমোট পরিশোধিত ফি</p>
                      <p className="text-xl font-black text-blue-700 mt-1">{settings?.currencySymbol || '৳'} {totalPaidAmount}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{portalData.feePayments.length} টি মানি রশিদ</p>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                      <p className="text-[11px] text-slate-500 font-medium">মোট বকেয়া ব্যালেন্স</p>
                      <p className={`text-xl font-black mt-1 ${totalDueAmount > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {settings?.currencySymbol || '৳'} {totalDueAmount}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {totalDueAmount > 0 ? 'দ্রুত পরিশোধ করুন' : 'কোনো বকেয়া নেই'}
                      </p>
                    </div>
                  </div>

                  {/* Two Column Layout: Recent Attendance & Recent Payments */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Attendance Highlights */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <h3 className="font-bold text-xs text-slate-900 flex items-center gap-2">
                          <CalendarCheck className="w-4 h-4 text-emerald-600" />
                          <span>সাম্প্রতিক হাজিরা রেকর্ড</span>
                        </h3>
                        <button
                          onClick={() => setActiveTab('attendance')}
                          className="text-xs text-emerald-700 font-bold hover:underline"
                        >
                          সকল দেখুন
                        </button>
                      </div>

                      {portalData.attendanceRecords.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-4">কোনো হাজিরার তথ্য রেকর্ড করা হয়নি</p>
                      ) : (
                        <div className="space-y-2">
                          {portalData.attendanceRecords.slice(0, 5).map((r, i) => (
                            <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 text-xs">
                              <span className="font-medium text-slate-700">{r.date}</span>
                              <span className={`px-2 py-0.5 rounded font-bold ${
                                r.status === 'present'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : r.status === 'absent'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}>
                                {r.status === 'present' ? 'উপস্থিত' : r.status === 'absent' ? 'অনুপস্থিত' : 'ছুটি/বিলম্ব'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Fees & Payments Highlights */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <h3 className="font-bold text-xs text-slate-900 flex items-center gap-2">
                          <Receipt className="w-4 h-4 text-blue-600" />
                          <span>সাম্প্রতিক ফি পরিশোধ ও রশিদ</span>
                        </h3>
                        <button
                          onClick={() => setActiveTab('payment_history')}
                          className="text-xs text-blue-700 font-bold hover:underline"
                        >
                          রশিদ ইতিহাস
                        </button>
                      </div>

                      {portalData.feePayments.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-4">কোনো পেমেন্ট রেকর্ড পাওয়া যায়নি</p>
                      ) : (
                        <div className="space-y-2">
                          {portalData.feePayments.slice(0, 5).map((p) => (
                            <div key={p.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 text-xs">
                              <div>
                                <p className="font-bold text-slate-800">{p.feeType || 'মাসিক ফি'} - {p.month || p.paymentDate}</p>
                                <p className="text-[10px] text-slate-400">রশিদ নং: {p.receiptNumber}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-black text-emerald-700">{settings?.currencySymbol || '৳'} {p.paidAmount}</p>
                                <span className="text-[10px] text-slate-500 font-sans">{p.paymentDate}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Notices Banner */}
                  {portalData.notices.length > 0 && (
                    <div className="bg-amber-50/70 p-5 rounded-2xl border border-amber-200 shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-xs text-amber-950 flex items-center gap-2">
                          <Bell className="w-4 h-4 text-amber-700" />
                          <span>মাদরাসার সর্বশেষ জরুরি বিজ্ঞপ্তি</span>
                        </h3>
                        <button
                          onClick={() => setActiveTab('notices')}
                          className="text-xs text-amber-800 font-bold hover:underline"
                        >
                          সকল নোটিশ
                        </button>
                      </div>
                      <div className="bg-white p-3.5 rounded-xl border border-amber-100">
                        <p className="font-bold text-slate-900 text-xs">{portalData.notices[0].title}</p>
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2">{portalData.notices[0].content}</p>
                        <p className="text-[10px] text-slate-400 mt-2 font-sans">{portalData.notices[0].publishDate}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: STUDENT PROFILE */}
              {activeTab === 'profile' && (
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <User className="w-5 h-5 text-emerald-700" />
                      <span>শিক্ষার্থীর বিস্তারিত প্রাতিষ্ঠানিক তথ্য</span>
                    </h3>
                    <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full">
                      স্ট্যাটাস: {portalData.student?.status === 'active' ? 'নিয়মিত শিক্ষার্থী' : 'অ্যাক্টিভ'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-slate-400 font-medium">শিক্ষার্থীর পুরো নাম</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">{portalData.student?.fullName || currentChildLink?.studentName}</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-slate-400 font-medium">স্টুডেন্ট আইডি (Student ID)</p>
                      <p className="text-sm font-bold text-emerald-800 mt-0.5 font-sans">{selectedStudentId}</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-slate-400 font-medium">শ্রেণি ও বিভাগ</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">
                        {portalData.student?.className || currentChildLink?.className || 'নির্ধারিত নয়'} 
                        {portalData.student?.sectionName ? ` (${portalData.student?.sectionName})` : ''}
                      </p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-slate-400 font-medium">রোল নম্বর</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">{portalData.student?.roll || '০১'}</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-slate-400 font-medium">আবাসিক ব্যবস্থা</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">
                        {portalData.student?.residentialCategory === 'residential' ? 'আবাসিক' : portalData.student?.residentialCategory === 'day_care' ? 'ডে-কেয়ার' : 'অনাবাসিক'}
                      </p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-slate-400 font-medium">অভিভাবকের নাম ও সম্পর্ক</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">
                        {guardianData?.fullName} ({currentChildLink?.relationship === 'father' ? 'পিতা' : currentChildLink?.relationship === 'mother' ? 'মাতা' : 'অভিভাবক'})
                      </p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl sm:col-span-2">
                      <p className="text-slate-400 font-medium">ঠিকানা</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">{portalData.student?.address || 'মাদরাসা ক্যাম্পাস / আবাসিক ছাত্রাবাস'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: ATTENDANCE */}
              {activeTab === 'attendance' && (
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-6">
                  <div className="flex flex-wrap items-center justify-between pb-4 border-b border-slate-100 gap-2">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                        <CalendarCheck className="w-5 h-5 text-emerald-700" />
                        <span>শিক্ষার্থীর দৈনিক উপস্থিতি বিবরণী</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">মাদরাসা সেন্ট্রাল হাজিরা খাতা থেকে সংগৃহীত</p>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-xl">
                        উপস্থিত: {presentDays} দিন
                      </span>
                      <span className="text-xs bg-rose-100 text-rose-800 font-bold px-3 py-1 rounded-xl">
                        অনুপস্থিত: {absentDays} দিন
                      </span>
                    </div>
                  </div>

                  {portalData.attendanceRecords.length === 0 ? (
                    <div className="text-center py-10 space-y-2">
                      <CalendarCheck className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="text-xs font-bold text-slate-700">কোনো হাজিরা রেকর্ড পাওয়া যায়নি</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-100 text-slate-700 uppercase font-semibold">
                          <tr>
                            <th className="py-2.5 px-3">তারিখ</th>
                            <th className="py-2.5 px-3 text-center">স্ট্যাটাস</th>
                            <th className="py-2.5 px-3">মন্তব্য / নোট</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {portalData.attendanceRecords.map((r, i) => (
                            <tr key={i} className="hover:bg-slate-50">
                              <td className="py-2.5 px-3 font-semibold text-slate-900 font-sans">{r.date}</td>
                              <td className="py-2.5 px-3 text-center">
                                <span className={`px-2.5 py-0.5 rounded font-bold text-[11px] ${
                                  r.status === 'present'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : r.status === 'absent'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {r.status === 'present' ? 'উপস্থিত (Present)' : r.status === 'absent' ? 'অনুপস্থিত (Absent)' : 'ছুটি (Leave)'}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-slate-500">{r.remarks || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: FEES & PAYMENTS */}
              {activeTab === 'fees' && (
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                        <Receipt className="w-5 h-5 text-emerald-700" />
                        <span>ফি ও বকেয়া হিসাব বিবরণী</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">মাদরাসা ক্যাশ ও একাউন্টস থেকে সমন্বয়কৃত</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                      <p className="text-xs text-slate-500">মাসিক নির্ধারিত ফি</p>
                      <p className="text-xl font-bold text-slate-900 mt-1">{settings?.currencySymbol || '৳'} {studentMonthlyFee}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                      <p className="text-xs text-emerald-800">মোট পরিশোধিত পরিমাণ</p>
                      <p className="text-xl font-bold text-emerald-700 mt-1">{settings?.currencySymbol || '৳'} {totalPaidAmount}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
                      <p className="text-xs text-rose-800">মোট বর্তমান বকেয়া</p>
                      <p className="text-xl font-bold text-rose-600 mt-1">{settings?.currencySymbol || '৳'} {totalDueAmount}</p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                    <strong>পেমেন্ট নিয়মাবলী:</strong> অভিভাবকগণ মাদরাসার অফিস কাউন্টারে সরাসরি নগদ অথবা বিকাশ/নগদের মাধ্যমে ফি পরিশোধ করতে পারেন। ফি পরিশোধের পর অফিস থেকে মানি রসিদ সংগ্রহ করুন, যা স্বয়ংক্রিয়ভাবে এই পোর্টালে সংযুক্ত হবে।
                  </div>
                </div>
              )}

              {/* TAB 5: PAYMENT HISTORY */}
              {activeTab === 'payment_history' && (
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <History className="w-5 h-5 text-emerald-700" />
                      <span>সকল পরিশোধিত মানি রশিদ ইতিহাস</span>
                    </h3>
                    <span className="text-xs bg-slate-100 text-slate-700 font-bold px-2.5 py-0.5 rounded-full">
                      মোট রশিদ: {portalData.feePayments.length} টি
                    </span>
                  </div>

                  {portalData.feePayments.length === 0 ? (
                    <div className="text-center py-10 space-y-2">
                      <Receipt className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="text-xs font-bold text-slate-700">কোনো মানি রশিদ পাওয়া যায়নি</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-100 text-slate-700 uppercase font-semibold">
                          <tr>
                            <th className="py-2.5 px-3">রশিদ নম্বর</th>
                            <th className="py-2.5 px-3">তারিখ</th>
                            <th className="py-2.5 px-3">ফি বিবরণ</th>
                            <th className="py-2.5 px-3 text-right">পরিশোধিত টাকা</th>
                            <th className="py-2.5 px-3 text-center">মাধ্যম</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {portalData.feePayments.map((p) => (
                            <tr key={p.id} className="hover:bg-slate-50">
                              <td className="py-2.5 px-3 font-bold text-emerald-800 font-sans">{p.receiptNumber}</td>
                              <td className="py-2.5 px-3 text-slate-600 font-sans">{p.paymentDate}</td>
                              <td className="py-2.5 px-3 font-medium text-slate-800">{p.feeType || 'মাসিক বেতন'} {p.month ? `(${p.month})` : ''}</td>
                              <td className="py-2.5 px-3 text-right font-black text-emerald-700">{settings?.currencySymbol || '৳'} {p.paidAmount}</td>
                              <td className="py-2.5 px-3 text-center uppercase font-sans text-slate-500 font-bold">{p.paymentMethod}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: EXAMINATION RESULTS */}
              {activeTab === 'exams' && (
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                        <Award className="w-5 h-5 text-emerald-700" />
                        <span>পরীক্ষার ফলাফল ও নম্বরপত্র</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">মাদরাসা পরীক্ষা কমিটির অনুমোদিত রেজাল্ট</p>
                    </div>
                  </div>

                  {portalData.examMarks.length === 0 ? (
                    <div className="text-center py-10 space-y-2">
                      <Award className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="text-xs font-bold text-slate-700">বর্তমানে কোনো প্রকাশিত পরীক্ষার ফলাফল নেই</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-100 text-slate-700 uppercase font-semibold">
                          <tr>
                            <th className="py-2.5 px-3">পরীক্ষার নাম</th>
                            <th className="py-2.5 px-3">বিষয়</th>
                            <th className="py-2.5 px-3 text-center">পূর্ণমান</th>
                            <th className="py-2.5 px-3 text-center">প্রাপ্ত নম্বর</th>
                            <th className="py-2.5 px-3 text-center">গ্রেড</th>
                            <th className="py-2.5 px-3">মন্তব্য</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {portalData.examMarks.map((m) => (
                            <tr key={m.id} className="hover:bg-slate-50">
                              <td className="py-2.5 px-3 font-medium text-slate-900">{m.examName || 'সাময়িক পরীক্ষা'}</td>
                              <td className="py-2.5 px-3 font-semibold text-slate-800">{m.subjectName}</td>
                              <td className="py-2.5 px-3 text-center text-slate-500">{m.maxMarks}</td>
                              <td className="py-2.5 px-3 text-center font-black text-emerald-700">{m.marksObtained}</td>
                              <td className="py-2.5 px-3 text-center">
                                <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[11px]">
                                  {m.grade || 'উত্তীর্ণ'}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-slate-500">{m.remarks || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 7: CLASS ROUTINE */}
              {activeTab === 'routine' && (
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                        <CalendarDays className="w-5 h-5 text-emerald-700" />
                        <span>ক্লাস রুটিন ও সাপ্তাহিক সময়সূচী</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        শ্রেণি: {portalData.student?.className || 'হিফজ/কিতাব'}
                      </p>
                    </div>
                  </div>

                  {portalData.routines.length === 0 ? (
                    <div className="text-center py-10 space-y-2">
                      <CalendarDays className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="text-xs font-bold text-slate-700">এই শ্রেণির জন্য কোনো রুটিন আপলোড করা হয়নি</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-100 text-slate-700 uppercase font-semibold">
                          <tr>
                            <th className="py-2.5 px-3">বার (Day)</th>
                            <th className="py-2.5 px-3 text-center">পিরিয়ড</th>
                            <th className="py-2.5 px-3">সময়</th>
                            <th className="py-2.5 px-3">বিষয়</th>
                            <th className="py-2.5 px-3">উস্তাদ / শিক্ষক</th>
                            <th className="py-2.5 px-3">রুম নং</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {portalData.routines.map((rt) => (
                            <tr key={rt.id} className="hover:bg-slate-50">
                              <td className="py-2.5 px-3 font-bold text-slate-800">{rt.day}</td>
                              <td className="py-2.5 px-3 text-center font-bold text-emerald-800">{rt.period}</td>
                              <td className="py-2.5 px-3 font-sans text-slate-600">{rt.startTime} - {rt.endTime}</td>
                              <td className="py-2.5 px-3 font-medium text-slate-900">{rt.subjectName}</td>
                              <td className="py-2.5 px-3 text-slate-600">{rt.teacherName}</td>
                              <td className="py-2.5 px-3 text-slate-500 font-sans">{rt.roomNo || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 8: NOTICES */}
              {activeTab === 'notices' && (
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Bell className="w-5 h-5 text-emerald-700" />
                      <span>মাদরাসা নোটিশ বোর্ড</span>
                    </h3>
                  </div>

                  {portalData.notices.length === 0 ? (
                    <div className="text-center py-10 space-y-2">
                      <Bell className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="text-xs font-bold text-slate-700">কোনো নোটিশ নেই</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {portalData.notices.map((n) => (
                        <div key={n.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className={`px-2 py-0.5 rounded font-bold ${
                              n.priority === 'urgent' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {n.priority === 'urgent' ? 'জরুরি বিজ্ঞপ্তি' : 'সাধারণ বিজ্ঞপ্তি'}
                            </span>
                            <span className="text-slate-400 font-sans">{n.publishDate}</span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm">{n.title}</h4>
                          <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{n.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 9: SETTINGS & LINK ANOTHER CHILD */}
              {activeTab === 'settings' && (
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Settings className="w-5 h-5 text-emerald-700" />
                      <span>অভিভাবক অ্যাকাউন্ট সেটিংস ও সন্তান ব্যবস্থাপনা</span>
                    </h3>
                  </div>

                  {/* Linked Children List */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-slate-700 uppercase tracking-wider">
                        আপনার অ্যাকাউন্টে যুক্ত সন্তানগণ ({guardianData?.children.length || 0})
                      </h4>
                      <button
                        onClick={() => setShowAddChildModal(true)}
                        className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>নতুন সন্তান লিঙ্ক আবেদন</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {guardianData?.children.map((ch) => (
                        <div key={ch.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                          <div>
                            <p className="font-bold text-xs text-slate-900">{ch.studentName}</p>
                            <p className="text-[11px] text-slate-500 font-sans">আইডি: {ch.studentId}</p>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            ch.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ch.status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {ch.status === 'approved' ? 'অনুমোদিত' : ch.status === 'pending' ? 'অপেক্ষমাণ' : 'প্রত্যাখ্যাত'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Guardian Account Info */}
                  <div className="pt-4 border-t border-slate-100 space-y-3 text-xs">
                    <h4 className="font-bold text-slate-700 uppercase tracking-wider">আপনার লগইন তথ্য</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3 bg-slate-50 rounded-xl">
                        <p className="text-slate-400">নাম</p>
                        <p className="font-bold text-slate-800 mt-0.5">{guardianData?.fullName}</p>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-xl">
                        <p className="text-slate-400">মোবাইল</p>
                        <p className="font-bold text-slate-800 mt-0.5 font-sans">{guardianData?.phoneNumber}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Modal: Link Another Child */}
      {showAddChildModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-emerald-700" />
                <span>নতুন সন্তান / শিক্ষার্থী লিঙ্ক আবেদন</span>
              </h3>
              <button
                onClick={() => setShowAddChildModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {addChildMsg && (
              <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                addChildMsg.type === 'success'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border border-rose-200 text-rose-900'
              }`}>
                {addChildMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{addChildMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleLinkAnotherChild} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">শিক্ষার্থীর পুরো নাম *</label>
                <input
                  type="text"
                  required
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  placeholder="যেমন: মুহাম্মদ আব্দুল্লাহ"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">স্টুডেন্ট আইডি / ভর্তি আইডি *</label>
                <input
                  type="text"
                  required
                  value={newStudentId}
                  onChange={(e) => setNewStudentId(e.target.value)}
                  placeholder="যেমন: S-2024-002"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-sans font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">সম্পর্ক *</label>
                <select
                  value={newRelationship}
                  onChange={(e) => setNewRelationship(e.target.value as GuardianRelationship)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="father">পিতা (Father)</option>
                  <option value="mother">মাতা (Mother)</option>
                  <option value="guardian">বৈধ অভিভাবক (Guardian)</option>
                  <option value="other">অন্যান্য (Other)</option>
                </select>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                * আবেদনটি অ্যাডমিন কর্তৃক পর্যালোচনার পর অনুমোদন পেলে আপনার অ্যাকাউন্টে স্বয়ংক্রিয়ভাবে যুক্ত হবে।
              </p>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddChildModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={addChildLoading}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {addChildLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>জমা হচ্ছে...</span>
                    </>
                  ) : (
                    <span>আবেদন পাঠান</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
