import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import {
  LayoutDashboard,
  Users,
  MapPin,
  ClipboardCheck,
  GraduationCap,
  UserPlus,
  CalendarCheck,
  Receipt,
  Wallet,
  BookOpen,
  CalendarDays,
  Award,
  Bell,
  FileSpreadsheet,
  Settings,
  Database,
  ShieldCheck,
  UserCheck,
  Briefcase,
  Globe,
  X,
  Search,
  ChevronDown,
  ChevronRight,
  CreditCard,
  FileBadge,
  CalendarOff,
  NotebookPen,
  BookMarked,
  PartyPopper,
  FileCheck2,
  HelpCircle,
  Building,
  Bus,
  Library,
  Baby,
  DoorOpen,
  Package,
  MessageSquare,
  CheckSquare,
  StickyNote,
  ArrowUpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  ExternalLink
} from 'lucide-react';
import { ERPModule } from '../types';

interface SidebarProps {
  currentPage: string;
  onSelectPage: (page: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  id: string;
  module: ERPModule;
  labelBn: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: string[];
}

interface NavGroup {
  id: string;
  titleBn: string;
  titleEn: string;
  defaultOpen?: boolean;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, onSelectPage, isOpen, onClose }) => {
  const { language } = useLanguage();
  const { isSuperAdmin, hasPermission, canApproveRegistrations, role, userProfile, currentUser, logout } = useAuth();
  const { settings } = useSettings();
  const isBn = language === 'bn';
  const currentRole = role || 'staff';

  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    main: true,
    attendance: true,
    students: true,
    academic: false,
    exams: false,
    accounts: true,
    services: false,
    communication: false,
    notebook: false,
    admin: false,
  });

  // Keyboard shortcut `/` to focus sidebar search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        if (collapsed) setCollapsed(false);
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [collapsed]);

  const navGroups: NavGroup[] = [
    {
      id: 'main',
      titleBn: 'প্রধান মেনু',
      titleEn: 'Main Menu',
      defaultOpen: true,
      items: [
        { id: 'dashboard', module: 'dashboard', labelBn: 'হোম (ড্যাশবোর্ড)', labelEn: 'Home Dashboard', icon: LayoutDashboard, roles: ['admin', 'principal', 'teacher', 'accountant', 'staff'] },
        { id: 'reports', module: 'reports', labelBn: 'রিপোর্ট', labelEn: 'Reports', icon: FileSpreadsheet, roles: ['admin', 'principal', 'accountant'] },
      ],
    },
    {
      id: 'attendance',
      titleBn: 'হাজিরা',
      titleEn: 'Attendance',
      defaultOpen: true,
      items: [
        { id: 'studentAttendance', module: 'attendance', labelBn: 'শিক্ষার্থী হাজিরা', labelEn: 'Student Attendance', icon: CalendarCheck, roles: ['admin', 'principal', 'teacher'] },
        { id: 'studentLeave', module: 'attendance', labelBn: 'শিক্ষার্থীর ছুটি', labelEn: 'Student Leave', icon: CalendarOff, roles: ['admin', 'principal', 'teacher'] },
        { id: 'teacherAttendance', module: 'attendance', labelBn: 'শিক্ষক হাজিরা (GPS)', labelEn: 'Teacher Attendance', icon: MapPin, roles: ['admin', 'principal', 'teacher'] },
        { id: 'attendanceAudit', module: 'attendance', labelBn: 'হাজিরা অডিট', labelEn: 'Attendance Audit', icon: ClipboardCheck, roles: ['admin', 'principal'] },
      ],
    },
    {
      id: 'students',
      titleBn: 'শিক্ষার্থী',
      titleEn: 'Students',
      defaultOpen: true,
      items: [
        { id: 'students', module: 'students', labelBn: 'সব শিক্ষার্থী', labelEn: 'All Students', icon: GraduationCap, roles: ['admin', 'principal', 'teacher', 'accountant', 'staff'] },
        { id: 'guardianApprovals', module: 'userApprovals', labelBn: 'অভিভাবক আবেদন', labelEn: 'Guardians', icon: UserCheck, roles: ['admin', 'principal'] },
        { id: 'admissions', module: 'students', labelBn: 'ভর্তির আবেদন ও ভর্তি', labelEn: 'Admissions', icon: UserPlus, roles: ['admin', 'principal', 'teacher', 'accountant', 'staff'] },
        { id: 'idCards', module: 'students', labelBn: 'আইডি কার্ড', labelEn: 'ID Cards', icon: CreditCard, roles: ['admin', 'principal', 'teacher', 'staff'] },
        { id: 'certificates', module: 'students', labelBn: 'সনদপত্র ও ছাড়পত্র', labelEn: 'Certificates', icon: FileBadge, roles: ['admin', 'principal', 'staff'] },
      ],
    },
    {
      id: 'academic',
      titleBn: 'শ্রেণি ও রুটিন',
      titleEn: 'Classes & Routine',
      items: [
        { id: 'routines', module: 'academic', labelBn: 'ক্লাস রুটিন', labelEn: 'Class Routine', icon: CalendarDays, roles: ['admin', 'principal', 'teacher'] },
        { id: 'homework', module: 'academic', labelBn: 'বাড়ির কাজ ও ডায়েরি', labelEn: 'Homework & Diary', icon: NotebookPen, roles: ['admin', 'principal', 'teacher'] },
        { id: 'syllabus', module: 'academic', labelBn: 'সিলেবাস', labelEn: 'Syllabus', icon: BookMarked, roles: ['admin', 'principal', 'teacher'] },
        { id: 'holidayCalendar', module: 'academic', labelBn: 'ছুটি ও ক্যালেন্ডার', labelEn: 'Holidays & Calendar', icon: CalendarOff, roles: ['admin', 'principal', 'teacher', 'staff'] },
        { id: 'events', module: 'academic', labelBn: 'অনুষ্ঠান', labelEn: 'Events', icon: PartyPopper, roles: ['admin', 'principal', 'teacher', 'staff'] },
      ],
    },
    {
      id: 'exams',
      titleBn: 'পরীক্ষা',
      titleEn: 'Exams',
      items: [
        { id: 'exams', module: 'academic', labelBn: 'পরীক্ষা ও ফলাফল', labelEn: 'Exams & Results', icon: Award, roles: ['admin', 'principal', 'teacher'] },
        { id: 'admitResultCards', module: 'academic', labelBn: 'প্রবেশপত্র ও কাগজপত্র', labelEn: 'Admit & Result Cards', icon: FileCheck2, roles: ['admin', 'principal', 'teacher'] },
        { id: 'questionBank', module: 'academic', labelBn: 'প্রশ্ন ব্যাংক ও MCQ', labelEn: 'Question Bank', icon: HelpCircle, roles: ['admin', 'principal', 'teacher'] },
      ],
    },
    {
      id: 'accounts',
      titleBn: 'হিসাব',
      titleEn: 'Accounts',
      defaultOpen: true,
      items: [
        { id: 'feeManagement', module: 'fees', labelBn: 'বেতন আদায়', labelEn: 'Fee Collection', icon: Receipt, roles: ['admin', 'principal', 'accountant'] },
        { id: 'accounts', module: 'accounts', labelBn: 'আয়-ব্যয় (ক্যাশবুক)', labelEn: 'Income & Expense', icon: BookOpen, roles: ['admin', 'accountant'] },
        { id: 'teacherSalary', module: 'payroll', labelBn: 'স্টাফের বেতন', labelEn: 'Staff Payroll', icon: Wallet, roles: ['admin', 'principal', 'accountant', 'teacher'] },
      ],
    },
    {
      id: 'services',
      titleBn: 'সেবা ও সুবিধা',
      titleEn: 'Services',
      items: [
        { id: 'hostel', module: 'students', labelBn: 'হোস্টেল (আবাসিক)', labelEn: 'Hostel', icon: Building, roles: ['admin', 'principal', 'staff'] },
        { id: 'transport', module: 'students', labelBn: 'পরিবহন', labelEn: 'Transport', icon: Bus, roles: ['admin', 'principal', 'staff'] },
        { id: 'library', module: 'academic', labelBn: 'লাইব্রেরি (কিতাবখানা)', labelEn: 'Library', icon: Library, roles: ['admin', 'principal', 'teacher', 'staff'] },
        { id: 'daycare', module: 'students', labelBn: 'ডে-কেয়ার', labelEn: 'Daycare', icon: Baby, roles: ['admin', 'principal', 'staff'] },
        { id: 'gatePass', module: 'students', labelBn: 'গেট পাস ও দর্শনার্থী', labelEn: 'Gate Pass & Visitors', icon: DoorOpen, roles: ['admin', 'principal', 'staff'] },
        { id: 'inventory', module: 'accounts', labelBn: 'মালামাল ও সম্পদ', labelEn: 'Assets & Inventory', icon: Package, roles: ['admin', 'principal', 'accountant', 'staff'] },
      ],
    },
    {
      id: 'communication',
      titleBn: 'যোগাযোগ',
      titleEn: 'Communication',
      items: [
        { id: 'smsCenter', module: 'notices', labelBn: 'SMS পাঠান', labelEn: 'Send SMS', icon: MessageSquare, roles: ['admin', 'principal', 'accountant'] },
        { id: 'notices', module: 'notices', labelBn: 'নোটিস বোর্ড', labelEn: 'Notice Board', icon: Bell, roles: ['admin', 'principal', 'teacher', 'accountant', 'staff'] },
        { id: 'websiteSettings', module: 'settings', labelBn: 'ওয়েবসাইট সেটিংস', labelEn: 'Public Website', icon: Globe, roles: ['admin'] },
      ],
    },
    {
      id: 'notebook',
      titleBn: 'আমার খাতা',
      titleEn: 'My Notebook',
      items: [
        { id: 'myTasks', module: 'dashboard', labelBn: 'আমার কাজ', labelEn: 'My Tasks', icon: CheckSquare, roles: ['admin', 'principal', 'teacher', 'accountant', 'staff'] },
        { id: 'myNotes', module: 'dashboard', labelBn: 'নোট ও ফাইল', labelEn: 'Notes & Files', icon: StickyNote, roles: ['admin', 'principal', 'teacher', 'accountant', 'staff'] },
      ],
    },
    {
      id: 'admin',
      titleBn: 'প্রশাসন',
      titleEn: 'Administration',
      items: [
        { id: 'teachers', module: 'teachers', labelBn: 'শিক্ষক ও স্টাফ', labelEn: 'Teachers & Staff', icon: Users, roles: ['admin', 'principal'] },
        { id: 'teacherApplications', module: 'teachers', labelBn: 'শিক্ষক নিয়োগ আবেদন', labelEn: 'Teacher Applications', icon: Briefcase, roles: ['admin', 'principal'] },
        { id: 'userApprovals', module: 'userApprovals', labelBn: 'রোল ও অনুমতি', labelEn: 'Roles & Approvals', icon: ShieldCheck, roles: ['admin', 'principal'] },
        { id: 'sessionUpgrade', module: 'academic', labelBn: 'নতুন শিক্ষাবর্ষ', labelEn: 'Session Upgrade', icon: ArrowUpCircle, roles: ['admin', 'principal'] },
        { id: 'backupRestore', module: 'backupRestore', labelBn: 'ব্যাকআপ ও রিস্টোর', labelEn: 'Backup & Restore', icon: Database, roles: ['admin'] },
        { id: 'settings', module: 'settings', labelBn: 'সেটিংস', labelEn: 'Settings', icon: Settings, roles: ['admin'] },
      ],
    },
  ];

  const canSeeItem = (item: NavItem) => {
    if (isSuperAdmin) return true;
    if (item.id === 'userApprovals') {
      return canApproveRegistrations || hasPermission('userApprovals', 'view');
    }
    return item.roles.includes(currentRole) && hasPermission(item.module, 'view');
  };

  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const handleSelect = (id: string) => {
    onSelectPage(id);
    onClose();
  };

  const q = searchQuery.trim().toLowerCase();

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-[#130D26]/60 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed top-0 bottom-0 left-0 bg-[#130D26] text-slate-100 z-50 flex flex-col transition-all duration-300 ease-in-out no-print border-r border-white/10
          lg:static lg:translate-x-0 lg:h-full lg:shrink-0 lg:z-20
          ${collapsed ? 'lg:w-20' : 'lg:w-64'}
          w-72
          ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
        `}
      >
        {/* Top Institution Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6C3FF5] to-[#7C4DFF] p-1 flex items-center justify-center shrink-0 shadow-lg shadow-[#6C3FF5]/30">
              <img src={settings.logoUrl || '/logo.png'} alt="Logo" className="w-full h-full object-contain rounded-lg bg-white p-0.5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">
                  {settings.institutionName || 'জামিয়া মাদীনাতুন নূর'}
                </p>
                <p className="text-[10px] text-purple-300/80 font-medium truncate">
                  {isBn ? 'মাদরাসা ম্যানেজমেন্ট' : 'Madrasa ERP'}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? 'মেনু বড় করুন' : 'মেনু ছোট করুন'}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>

          <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Box (`মেনুতে খুঁজুন /`) */}
        {!collapsed && (
          <div className="px-3 pt-3 pb-2 shrink-0">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isBn ? 'মেনুতে খুঁজুন...' : 'Search menu...'}
                className="w-full bg-[#1B1336] border border-white/10 rounded-xl pl-8 pr-7 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-[#7C4DFF]"
              />
              {searchQuery ? (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 text-slate-400 hover:text-white text-[10px]"
                >
                  ✕
                </button>
              ) : (
                <span className="absolute right-2.5 text-[10px] text-slate-400 bg-white/5 px-1.5 py-0.5 rounded border border-white/10">
                  /
                </span>
              )}
            </div>
          </div>
        )}

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-2 space-y-1.5 scrollbar-thin">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter((item) => {
              if (!canSeeItem(item)) return false;
              if (!q) return true;
              return (
                item.labelBn.toLowerCase().includes(q) ||
                item.labelEn.toLowerCase().includes(q) ||
                group.titleBn.toLowerCase().includes(q)
              );
            });

            if (visibleItems.length === 0) return null;

            const hasActiveChild = visibleItems.some((i) => i.id === currentPage);
            const isGroupOpen = q ? true : hasActiveChild || openGroups[group.id];

            return (
              <div key={group.id} className="space-y-0.5">
                {!collapsed && group.id !== 'main' && (
                  <button
                    onClick={() => toggleGroup(group.id)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 text-[11px] font-semibold text-purple-200/70 hover:text-white transition"
                  >
                    <span>{isBn ? group.titleBn : group.titleEn}</span>
                    {isGroupOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                    )}
                  </button>
                )}

                {(collapsed || group.id === 'main' || isGroupOpen) && (
                  <div className="space-y-0.5">
                    {visibleItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = currentPage === item.id;
                      const label = isBn ? item.labelBn : item.labelEn;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleSelect(item.id)}
                          title={collapsed ? label : undefined}
                          className={`
                            w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150
                            ${collapsed ? 'justify-center px-2' : ''}
                            ${
                              isActive
                                ? 'bg-gradient-to-r from-[#6C3FF5] to-[#7C4DFF] text-white shadow-lg shadow-[#6C3FF5]/30 font-semibold'
                                : 'text-slate-300 hover:bg-[#1B1336] hover:text-white'
                            }
                          `}
                        >
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-purple-300/70'}`} />
                          {!collapsed && <span className="truncate text-left">{label}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Sticky Bottom Footer (Sikkha Style) */}
        <div className="p-3 border-t border-white/10 bg-[#0F0A1E] space-y-2 shrink-0">
          {!collapsed && (
            <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300 font-medium">
              <span>✓ {isBn ? 'ক্লাউড সিস্টেম সচল' : 'Cloud ERP Active'}</span>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-purple-300 hover:text-white"
                title={isBn ? 'পাবলিক ওয়েবসাইট দেখুন' : 'View Public Website'}
              >
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} gap-2 bg-[#1B1336] p-2 rounded-xl border border-white/10`}>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6C3FF5] to-indigo-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                {(userProfile?.displayName || currentUser?.email || 'U').charAt(0).toUpperCase()}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">
                    {userProfile?.displayName || 'অ্যাডমিন'}
                  </p>
                  <p className="text-[10px] text-purple-300/70 uppercase truncate">
                    {isSuperAdmin ? (isBn ? 'মুহতামিম / মালিক' : 'Super Admin') : (role || 'Staff')}
                  </p>
                </div>
              )}
            </div>
            {!collapsed && (
              <button
                onClick={logout}
                title={isBn ? 'লগ আউট' : 'Logout'}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
