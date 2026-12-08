import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { SettingsProvider } from './context/SettingsContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MobileTopNav } from './components/MobileTopNav';
import { LoginPage } from './pages/LoginPage';
import { PendingApprovalPage } from './pages/PendingApprovalPage';
import { UserApprovalsPage } from './pages/UserApprovalsPage';
import { Loader2, ShieldAlert } from 'lucide-react';

// All Existing 16 Sidebar Modules
import { DashboardPage } from './pages/DashboardPage';
import { TeacherAttendancePage } from './pages/TeacherAttendancePage';
import { TeacherManagementPage } from './pages/TeacherManagementPage';
import { AttendanceAuditPage } from './pages/AttendanceAuditPage';
import { StudentManagementPage } from './pages/StudentManagementPage';
import { AdmissionPage } from './pages/AdmissionPage';
import { StudentAttendancePage } from './pages/StudentAttendancePage';
import { FeeManagementPage } from './pages/FeeManagementPage';
import { TeacherSalaryPage } from './pages/TeacherSalaryPage';
import { AccountsCashbookPage } from './pages/AccountsCashbookPage';
import { ClassRoutinePage } from './pages/ClassRoutinePage';
import { ExamsResultsPage } from './pages/ExamsResultsPage';
import { NoticeBoardPage } from './pages/NoticeBoardPage';
import { CentralReportsPage } from './pages/CentralReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { BackupRestorePage } from './pages/BackupRestorePage';
import { ERPModule, isPendingStatus } from './types';
import { useSettings } from './context/SettingsContext';
import { runAttendanceSentinel } from './utils/attendanceSentinel';

// New Extensions: Public Website, Teacher Application, Guardian Portal & Approvals
import { PublicWebsite } from './pages/public/PublicWebsite';
import { AdmissionInfoPage } from './pages/public/AdmissionInfoPage';
import { TeacherApplicationPage } from './pages/public/TeacherApplicationPage';
import { GuardianLoginPage } from './pages/guardian/GuardianLoginPage';
import { GuardianRegisterPage } from './pages/guardian/GuardianRegisterPage';
import { GuardianPortal } from './pages/guardian/GuardianPortal';
import { GuardianApprovalsSection } from './pages/admin/GuardianApprovalsSection';
import { TeacherApplicationsSection } from './pages/admin/TeacherApplicationsSection';
import { StudentIdCardsPage } from './pages/sikkha/StudentIdCardsPage';
import { CertificatesPage } from './pages/sikkha/CertificatesPage';
import { AcademicExtrasPage } from './pages/sikkha/AcademicExtrasPage';
import { SikkhaModuleWorkspace } from './pages/sikkha/SikkhaModuleWorkspace';

const PAGE_MODULE_MAP: Record<string, ERPModule> = {
  dashboard: 'dashboard',
  teacherAttendance: 'attendance',
  teachers: 'teachers',
  attendanceAudit: 'attendance',
  students: 'students',
  admissions: 'students',
  studentAttendance: 'attendance',
  feeManagement: 'fees',
  teacherSalary: 'payroll',
  accounts: 'accounts',
  routines: 'academic',
  exams: 'academic',
  notices: 'notices',
  reports: 'reports',
  settings: 'settings',
  websiteSettings: 'settings',
  backupRestore: 'backupRestore',
  userApprovals: 'userApprovals',
  guardianApprovals: 'userApprovals',
  teacherApplications: 'teachers',
  idCards: 'students',
  certificates: 'students',
  admitResultCards: 'academic',
  studentLeave: 'attendance',
  homework: 'academic',
  syllabus: 'academic',
  sessionUpgrade: 'academic',
  holidayCalendar: 'academic',
  events: 'academic',
  questionBank: 'academic',
  hostel: 'students',
  transport: 'students',
  library: 'academic',
  daycare: 'students',
  gatePass: 'students',
  inventory: 'accounts',
  smsCenter: 'notices',
  myTasks: 'dashboard',
  myNotes: 'dashboard',
};

const MainLayout: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const { currentUser, userProfile, isSuperAdmin, hasPermission } = useAuth();
  const { settings } = useSettings();

  // Background attendance sentinel timer (every 60 seconds)
  useEffect(() => {
    if (!currentUser || !settings) return;
    runAttendanceSentinel(settings);
    const interval = setInterval(() => {
      runAttendanceSentinel(settings);
    }, 60000);
    return () => clearInterval(interval);
  }, [currentUser, settings]);

  // Check if current user has permission for the module
  const targetModule = PAGE_MODULE_MAP[currentPage];
  const isAuthorized = isSuperAdmin || (targetModule ? hasPermission(targetModule, 'view') : true);

  const renderContent = () => {
    if (!isAuthorized && targetModule) {
      return (
        <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center max-w-lg mx-auto my-12 space-y-4 shadow-sm font-bengali">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-900">অ্যাক্সেস অনুমোদিত নয় (Access Restricted)</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            এই মডিউলটি দেখার জন্য আপনার অ্যাকাউন্টে পর্যাপ্ত অনুমতি (Permission) প্রদান করা হয়নি। বিস্তারিত তথ্যের জন্য মাদরাসা কর্তৃপক্ষের সাথে যোগাযোগ করুন।
          </p>
          <button
            onClick={() => setCurrentPage('dashboard')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition"
          >
            ড্যাশবোর্ডে ফিরে যান
          </button>
        </div>
      );
    }

    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage onNavigate={(p) => setCurrentPage(p)} />;
      case 'userApprovals':
        return <UserApprovalsPage />;
      case 'guardianApprovals':
        return <GuardianApprovalsSection />;
      case 'teacherApplications':
        return <TeacherApplicationsSection />;
      case 'teacherAttendance':
        return <TeacherAttendancePage />;
      case 'teachers':
        return <TeacherManagementPage />;
      case 'attendanceAudit':
        return <AttendanceAuditPage />;
      case 'students':
        return <StudentManagementPage onNavigateToAdmission={() => setCurrentPage('admissions')} />;
      case 'admissions':
        return <AdmissionPage onNavigateToStudents={() => setCurrentPage('students')} />;
      case 'studentAttendance':
        return <StudentAttendancePage />;
      case 'feeManagement':
        return <FeeManagementPage />;
      case 'teacherSalary':
        return <TeacherSalaryPage />;
      case 'accounts':
        return <AccountsCashbookPage />;
      case 'routines':
        return <ClassRoutinePage />;
      case 'exams':
        return <ExamsResultsPage />;
      case 'notices':
        return <NoticeBoardPage />;
      case 'reports':
        return <CentralReportsPage />;
      case 'settings':
        return <SettingsPage />;
      case 'websiteSettings':
        return <SettingsPage initialTab="website" />;
      case 'backupRestore':
        return <BackupRestorePage />;
      case 'idCards':
        return <StudentIdCardsPage />;
      case 'certificates':
        return <CertificatesPage initialDocType="testimonial" />;
      case 'admitResultCards':
        return <CertificatesPage initialDocType="admit" />;
      case 'studentLeave':
        return <AcademicExtrasPage mode="studentLeave" />;
      case 'homework':
        return <AcademicExtrasPage mode="homework" />;
      case 'syllabus':
        return <AcademicExtrasPage mode="syllabus" />;
      case 'sessionUpgrade':
        return <AcademicExtrasPage mode="sessionUpgrade" />;
      case 'hostel':
      case 'transport':
      case 'library':
      case 'daycare':
      case 'gatePass':
      case 'inventory':
      case 'events':
      case 'holidayCalendar':
      case 'questionBank':
      case 'smsCenter':
      case 'myTasks':
      case 'myNotes':
        return <SikkhaModuleWorkspace moduleKey={currentPage} />;
      default:
        return <DashboardPage onNavigate={(p) => setCurrentPage(p)} />;
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-slate-50 flex flex-col print:h-auto print:overflow-visible">
      <Header 
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
        onNavigate={(p) => setCurrentPage(p)}
      />
      <MobileTopNav 
        currentPage={currentPage}
        onSelectPage={(p) => setCurrentPage(p)}
      />
      <div className="flex-1 flex min-h-0 overflow-hidden relative print:overflow-visible">
        <Sidebar 
          currentPage={currentPage}
          onSelectPage={(p) => setCurrentPage(p)}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <main className="flex-1 min-w-0 h-full overflow-y-auto overflow-x-hidden p-3 sm:p-6 lg:p-8 bg-[#F4F5F9] print:overflow-visible print:p-0 print:bg-white">
          <div className="max-w-7xl mx-auto pb-16 min-w-0">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

const AppContent: React.FC = () => {
  const { currentUser, userProfile, isSuperAdmin, loading } = useAuth();

  // Helper to determine initial public view from window.location.pathname
  const getInitialPublicPage = (): string => {
    const path = window.location.pathname.toLowerCase();
    if (path === '/login' || path === '/erp/login' || path === '/erp' || path === '/app') return 'erp-login';
    if (path === '/guardian/login') return 'guardian-login';
    if (path === '/guardian/register') return 'guardian-register';
    if (path === '/teacher/application' || path === '/career') return 'teacher-application';
    if (path === '/admission' || path === '/admission-info') return 'admission-info';
    return 'website';
  };

  const [publicPage, setPublicPage] = useState<string>(getInitialPublicPage());

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setPublicPage(getInitialPublicPage());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigatePublic = (page: string) => {
    setPublicPage(page);
    let targetPath = '/';
    if (page === 'erp-login') targetPath = '/login';
    else if (page === 'guardian-login') targetPath = '/guardian/login';
    else if (page === 'guardian-register') targetPath = '/guardian/register';
    else if (page === 'teacher-application') targetPath = '/teacher/application';
    else if (page === 'admission-info') targetPath = '/admission';

    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white space-y-4 font-bengali">
        <Loader2 className="w-10 h-10 animate-spin text-amber-400" />
        <div className="text-center">
          <p className="text-base font-bold">লোড হচ্ছে...</p>
          <p className="text-xs text-slate-400 mt-1">জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা</p>
        </div>
      </div>
    );
  }

  // 1. LOGGED IN STATE
  if (currentUser) {
    // If logged in as a Guardian, route directly to Guardian Portal
    if (userProfile?.role === 'guardian') {
      return <GuardianPortal />;
    }

    // Existing Staff/Teacher/Admin pending or disabled check
    if (!isSuperAdmin && userProfile && (
      isPendingStatus(userProfile) || 
      userProfile.status === 'rejected' || 
      userProfile.approvalStatus === 'rejected' ||
      userProfile.accountStatus === 'rejected' ||
      userProfile.status === 'disabled' ||
      userProfile.accountStatus === 'disabled'
    )) {
      return <PendingApprovalPage />;
    }

    // Existing ERP Main Layout for Admin, Teacher, Staff
    return <MainLayout />;
  }

  // 2. PUBLIC / UNLOGGED-IN VISITOR STATE
  if (publicPage === 'erp-login') {
    return <LoginPage onBackToWebsite={() => navigatePublic('website')} />;
  }

  if (publicPage === 'guardian-login') {
    return (
      <GuardianLoginPage 
        onBackToWebsite={() => navigatePublic('website')}
        onGoToRegister={() => navigatePublic('guardian-register')}
        onGoToErpLogin={() => navigatePublic('erp-login')}
      />
    );
  }

  if (publicPage === 'guardian-register') {
    return (
      <GuardianRegisterPage 
        onBackToWebsite={() => navigatePublic('website')}
        onGoToLogin={() => navigatePublic('guardian-login')}
      />
    );
  }

  if (publicPage === 'teacher-application') {
    return (
      <TeacherApplicationPage 
        onBack={() => navigatePublic('website')}
      />
    );
  }

  if (publicPage === 'admission-info') {
    return (
      <AdmissionInfoPage
        onBackToWebsite={() => navigatePublic('website')}
        onNavigateToPage={(p) => navigatePublic(p)}
      />
    );
  }

  // Default: Public Homepage for visitors
  return (
    <PublicWebsite 
      onNavigateToPage={(p) => navigatePublic(p)}
    />
  );
};

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <SettingsProvider>
          <AppContent />
        </SettingsProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}
