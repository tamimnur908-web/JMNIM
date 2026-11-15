import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  doc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { 
  MapPin, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Clock, 
  RotateCw, 
  Calendar, 
  Navigation, 
  ShieldCheck, 
  User, 
  AlertCircle, 
  Shield, 
  FileCheck, 
  CheckCircle2, 
  FileText, 
  PlusCircle, 
  Trash2, 
  Edit3, 
  Coffee, 
  LogOut, 
  CalendarDays, 
  Layers, 
  ArrowRight,
  Send,
  Eye,
  Check,
  Settings,
  Smartphone,
  Lock,
  ChevronLeft,
  ChevronRight,
  Printer,
  Download,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Bell,
  X
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { 
  SpecialHoliday, 
  AutoHolidayRecord 
} from '../types';
import { 
  formatDisplayDateHeader, 
  classifyDate, 
  calculateAttendanceReport, 
  AttendanceReportSummary,
  DateClassification,
  getDayNameBn
} from '../utils/holidayHelper';
import { calculateHaversineDistance } from '../utils/geo';
import { 
  formatNumber, 
  getTodayDateString, 
  getCurrentTimeString, 
  isLateCheckIn, 
  isEarlyCheckOut 
} from '../utils/formatters';
import { 
  TeacherAttendanceEvent, 
  AttendanceStatus, 
  Teacher, 
  AttendanceSchedule, 
  TeacherLeaveApplication, 
  LeaveType, 
  LeaveScope 
} from '../types';
import { 
  timeStringToMinutes, 
  minutesToDurationString, 
  checkScheduleOverlap, 
  getApplicableSchedulesForTeacher, 
  buildAttendanceIntervals 
} from '../utils/scheduleAndIntervalHelper';
import { runAttendanceSentinel } from '../utils/attendanceSentinel';
import { logAudit } from '../utils/auditLogger';

export const TeacherAttendancePage: React.FC = () => {
  const { t, language } = useLanguage();
  const { settings } = useSettings();
  const { currentUser, userProfile, isSuperAdmin, role } = useAuth();
  const isBn = language === 'bn';

  const [currentCoords, setCurrentCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [locating, setLocating] = useState<boolean>(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [geoErrorCode, setGeoErrorCode] = useState<'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT' | 'UNSUPPORTED' | null>(null);
  const [permissionState, setPermissionState] = useState<'granted' | 'prompt' | 'denied' | 'unsupported' | 'unknown'>('unknown');
  const [showLocationGuideModal, setShowLocationGuideModal] = useState<boolean>(false);
  const watchIdRef = useRef<number | null>(null);
  const requestSeqRef = useRef<number>(0);
  const hasCoordsRef = useRef<boolean>(false);
  const hasGeoErrorRef = useRef<boolean>(false);
  const bestAccuracyRef = useRef<number | null>(null);

  const [todayEvents, setTodayEvents] = useState<TeacherAttendanceEvent[]>([]);
  const [teachersList, setTeachersList] = useState<Teacher[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [highlightCheckout, setHighlightCheckout] = useState<boolean>(false);
  const [focusedTeacherId, setFocusedTeacherId] = useState<string | null>(null);
  const [activeNotificationPopup, setActiveNotificationPopup] = useState<{
    title: string;
    message: string;
    teacherId?: string;
    action?: string;
    type?: string;
    createdAt?: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'warning'; text: string } | null>(null);

  // Schedules State
  const [schedules, setSchedules] = useState<AttendanceSchedule[]>([]);
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);
  const [editingSchedule, setEditingSchedule] = useState<AttendanceSchedule | null>(null);
  const [scheduleOverlapWarning, setScheduleOverlapWarning] = useState<string | null>(null);
  const [scheduleForm, setScheduleForm] = useState({
    name: '',
    startTime: '08:30',
    endTime: '11:30',
    graceMinutes: 15,
    autoCheckoutWaitingMinutes: 30,
    applicableDays: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    targetType: 'all' as 'all' | 'selected',
    assignedTeacherIds: [] as string[]
  });

  // Leave Management State
  const [leaveApplications, setLeaveApplications] = useState<TeacherLeaveApplication[]>([]);
  const [showApplyLeaveModal, setShowApplyLeaveModal] = useState<boolean>(false);
  const [showGrantLeaveModal, setShowGrantLeaveModal] = useState<boolean>(false);
  const [showLeaveApprovalsModal, setShowLeaveApprovalsModal] = useState<boolean>(false);
  const [leaveFilterStatus, setLeaveFilterStatus] = useState<string>('all');
  const [rejectingApp, setRejectingApp] = useState<TeacherLeaveApplication | null>(null);
  const [rejectionRemark, setRejectionRemark] = useState<string>('');

  // Date Navigation & Management Accordion State (Screenshot 1)
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString());
  const [selectedDateEvents, setSelectedDateEvents] = useState<TeacherAttendanceEvent[]>([]);
  const [specialHolidays, setSpecialHolidays] = useState<SpecialHoliday[]>([]);
  const [autoHolidays, setAutoHolidays] = useState<AutoHolidayRecord[]>([]);
  const [managementAccordionOpen, setManagementAccordionOpen] = useState<boolean>(false);
  const [teacherSearchTerm, setTeacherSearchTerm] = useState<string>('');

  // Attendance Report Modal State (Screenshot 2)
  const [showReportModal, setShowReportModal] = useState<boolean>(false);
  const [reportStartDate, setReportStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(1); // 1st of current month
    return d.toISOString().split('T')[0];
  });
  const [reportEndDate, setReportEndDate] = useState<string>(getTodayDateString());
  const [reportSortBy, setReportSortBy] = useState<'designation' | 'id'>('designation');
  const [generatedReport, setGeneratedReport] = useState<AttendanceReportSummary | null>(null);
  const [showReportResultModal, setShowReportResultModal] = useState<boolean>(false);
  const [generatingReport, setGeneratingReport] = useState<boolean>(false);

  // Leave Application Form (Teacher)
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'illness' as LeaveType,
    startDate: getTodayDateString(),
    endDate: getTodayDateString(),
    scope: 'full_day' as LeaveScope,
    targetScheduleId: '',
    reason: '', // Mandatory
    supportingDocUrl: ''
  });

  // Direct Leave Grant Form (Admin/Principal)
  const [grantLeaveForm, setGrantLeaveForm] = useState({
    teacherId: '',
    leaveType: 'personal' as LeaveType,
    startDate: getTodayDateString(),
    endDate: getTodayDateString(),
    scope: 'full_day' as LeaveScope,
    targetScheduleId: '',
    reason: '', // Mandatory
    remarks: ''
  });

  const isAdminOrSuperAdmin = isSuperAdmin || role === 'admin' || role === 'principal';

  // Find linked teacher profile for logged-in user
  const myLinkedTeacher = teachersList.find(t => 
    (currentUser?.uid && t.userId === currentUser.uid) || 
    (userProfile?.teacherId && t.teacherId === userProfile.teacherId)
  );

  const filteredTeachers = useMemo(() => {
    let list: Teacher[] = [];
    if (!isAdminOrSuperAdmin) {
      list = myLinkedTeacher ? [myLinkedTeacher] : [];
    } else {
      list = teachersList.filter(t => t.employmentStatus !== 'inactive');
    }

    if (teacherSearchTerm.trim()) {
      const q = teacherSearchTerm.toLowerCase();
      list = list.filter(t => 
        t.fullName.toLowerCase().includes(q) || 
        t.teacherId.toLowerCase().includes(q) ||
        (t.designation || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [isAdminOrSuperAdmin, myLinkedTeacher, teachersList, teacherSearchTerm]);

  // 1. Real-time listeners for Teachers, Schedules, Events, and Leaves
  useEffect(() => {
    // Teachers Listener
    const unsubTeachers = onSnapshot(collection(db, 'teachers'), (snap) => {
      const list: Teacher[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() } as Teacher));
      list.sort((a, b) => a.teacherId.localeCompare(b.teacherId));
      setTeachersList(list);

      const pendingTarget = sessionStorage.getItem('open_attendance_teacher');
      if (pendingTarget && list.some(t => t.teacherId === pendingTarget)) {
        setSelectedTeacherId(pendingTarget);
      } else if (!isAdminOrSuperAdmin) {
        const found = list.find(t => 
          (currentUser?.uid && t.userId === currentUser.uid) || 
          (userProfile?.teacherId && t.teacherId === userProfile.teacherId)
        );
        if (found) {
          setSelectedTeacherId(found.teacherId);
        }
      } else if (list.length > 0 && !selectedTeacherId) {
        setSelectedTeacherId(list[0].teacherId);
      }
    });

    // Schedules Listener
    const unsubSchedules = onSnapshot(collection(db, 'attendance_schedules'), (snap) => {
      const sList: AttendanceSchedule[] = [];
      snap.forEach(d => sList.push({ id: d.id, ...d.data() } as AttendanceSchedule));
      setSchedules(sList);
    });

    // Today's Attendance Events Listener
    const today = getTodayDateString();
    const qEvents = query(collection(db, 'teacher_attendance_events'), where('date', '==', today));
    const unsubEvents = onSnapshot(qEvents, (snap) => {
      const eList: TeacherAttendanceEvent[] = [];
      snap.forEach(d => eList.push({ id: d.id, ...d.data() } as TeacherAttendanceEvent));
      eList.sort((a, b) => (b.time > a.time ? 1 : -1));
      setTodayEvents(eList);
    });

    // Leave Applications Listener
    const unsubLeaves = onSnapshot(collection(db, 'teacher_leave_applications'), (snap) => {
      const lList: TeacherLeaveApplication[] = [];
      snap.forEach(d => lList.push({ id: d.id, ...d.data() } as TeacherLeaveApplication));
      lList.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setLeaveApplications(lList);
    });

    return () => {
      unsubTeachers();
      unsubSchedules();
      unsubEvents();
      unsubLeaves();
    };
  }, [currentUser, userProfile, isAdminOrSuperAdmin]);

  // Deep-linking & Navigation Focus Listener from Header Notification
  useEffect(() => {
    const handleFocusAttendance = (e: any) => {
      const { teacherId, action, title, message, type, createdAt } = e.detail || {};
      if (teacherId) {
        setSelectedTeacherId(teacherId);
        setFocusedTeacherId(teacherId);
      }
      if (action === 'check_out') {
        setHighlightCheckout(true);
        setTimeout(() => setHighlightCheckout(false), 12000);
      }
      if (title || message) {
        setActiveNotificationPopup({
          title: title || (isBn ? 'বিজ্ঞপ্তি বিস্তারিত' : 'Notification Alert'),
          message: message || '',
          teacherId,
          action,
          type,
          createdAt
        });
      }
      setTimeout(() => {
        const ctrlElem = document.getElementById('attendance-entry-controls');
        if (ctrlElem) {
          ctrlElem.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    };

    window.addEventListener('focus_teacher_attendance', handleFocusAttendance);

    // Initial check from sessionStorage (when navigated from another page)
    const storedPayloadStr = sessionStorage.getItem('open_attendance_notif_payload');
    if (storedPayloadStr) {
      try {
        const payload = JSON.parse(storedPayloadStr);
        setActiveNotificationPopup(payload);
        if (payload.teacherId) {
          setSelectedTeacherId(payload.teacherId);
          setFocusedTeacherId(payload.teacherId);
        }
        if (payload.action === 'check_out') {
          setHighlightCheckout(true);
          setTimeout(() => setHighlightCheckout(false), 12000);
        }
      } catch (err) {
        console.warn("Failed to parse stored notif payload:", err);
      }
      sessionStorage.removeItem('open_attendance_notif_payload');
    }

    const storedTeacher = sessionStorage.getItem('open_attendance_teacher');
    const storedAction = sessionStorage.getItem('open_attendance_action');
    if (storedTeacher) {
      setSelectedTeacherId(storedTeacher);
      setFocusedTeacherId(storedTeacher);
      sessionStorage.removeItem('open_attendance_teacher');
    }
    if (storedAction === 'check_out') {
      setHighlightCheckout(true);
      setTimeout(() => setHighlightCheckout(false), 12000);
      sessionStorage.removeItem('open_attendance_action');
    }
    if (storedTeacher || storedAction || storedPayloadStr) {
      setTimeout(() => {
        const ctrlElem = document.getElementById('attendance-entry-controls');
        if (ctrlElem) {
          ctrlElem.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 250);
    }

    return () => {
      window.removeEventListener('focus_teacher_attendance', handleFocusAttendance);
    };
  }, [isBn]);

  // Selected Date Attendance Events Listener
  useEffect(() => {
    const qEvents = query(collection(db, 'teacher_attendance_events'), where('date', '==', selectedDate));
    const unsub = onSnapshot(qEvents, (snap) => {
      const eList: TeacherAttendanceEvent[] = [];
      snap.forEach(d => eList.push({ id: d.id, ...d.data() } as TeacherAttendanceEvent));
      eList.sort((a, b) => (b.time > a.time ? 1 : -1));
      setSelectedDateEvents(eList);
    });
    return () => unsub();
  }, [selectedDate]);

  // Special & Auto Holidays Listeners
  useEffect(() => {
    const unsubSpec = onSnapshot(collection(db, 'special_holidays'), (snap) => {
      const list: SpecialHoliday[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() } as SpecialHoliday));
      setSpecialHolidays(list);
    });
    const unsubAuto = onSnapshot(collection(db, 'auto_holidays'), (snap) => {
      const list: AutoHolidayRecord[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() } as AutoHolidayRecord));
      setAutoHolidays(list);
    });
    return () => {
      unsubSpec();
      unsubAuto();
    };
  }, []);

  const handlePrevDate = () => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() - 1);
    const prevStr = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    setSelectedDate(prevStr);
  };

  const handleNextDate = () => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + 1);
    const nextStr = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    setSelectedDate(nextStr);
  };

  const handleToday = () => {
    setSelectedDate(getTodayDateString());
  };

  const selectedDateClassification = classifyDate(
    selectedDate,
    settings,
    specialHolidays,
    autoHolidays,
    selectedDateEvents
  );

  // Generate Report Handler (Screenshot 2)
  const handleGenerateReport = async () => {
    if (!reportStartDate || !reportEndDate) {
      alert(isBn ? 'অনুগ্রহ করে শুরু ও শেষের তারিখ নির্বাচন করুন।' : 'Please select start and end date.');
      return;
    }
    if (reportStartDate > reportEndDate) {
      alert(isBn ? 'শুরুর তারিখ অবশ্যই শেষের তারিখের আগে বা সমান হতে হবে।' : 'Start date must be before or equal to end date.');
      return;
    }

    setGeneratingReport(true);
    try {
      const qRange = query(
        collection(db, 'teacher_attendance_events'),
        where('date', '>=', reportStartDate),
        where('date', '<=', reportEndDate)
      );
      const snapRange = await getDocs(qRange);
      const rangeEvents: TeacherAttendanceEvent[] = [];
      snapRange.forEach(d => rangeEvents.push({ id: d.id, ...d.data() } as TeacherAttendanceEvent));

      const eligible = isAdminOrSuperAdmin
        ? teachersList.filter(t => t.employmentStatus !== 'inactive')
        : (myLinkedTeacher ? [myLinkedTeacher] : []);

      const report = calculateAttendanceReport(
        reportStartDate,
        reportEndDate,
        eligible,
        rangeEvents,
        leaveApplications,
        settings,
        specialHolidays,
        autoHolidays,
        reportSortBy
      );

      setGeneratedReport(report);
      setShowReportModal(false);
      setShowReportResultModal(true);
    } catch (err: any) {
      alert(isBn ? 'রিপোর্ট তৈরিতে ব্যর্থ: ' + err.message : 'Failed to generate report: ' + err.message);
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleExportExcel = (report: AttendanceReportSummary) => {
    const wb = XLSX.utils.book_new();
    
    // Summary Sheet
    const summaryData = [
      ['জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা'],
      ['Jamia Madinatun Nur Islamia Madrasha'],
      ['শিক্ষক হাজিরা ও ছুটি বিবরণী প্রতিবেদন (Faculty Attendance Report)'],
      ['তারিখ পরিসীমা (Date Range):', `${report.startDate} to ${report.endDate}`],
      ['প্রতিবেদন তৈরির তারিখ (Generated At):', new Date().toLocaleString()],
      [],
      ['সূচক (Metric)', 'মান (Value)'],
      ['মোট দিন (Calendar Days)', report.totalCalendarDays],
      ['মোট কর্মদিবস (Working Days)', report.totalWorkingDays],
      ['মোট সাপ্তাহিক ছুটি (Weekly Holidays)', report.totalWeeklyHolidays],
      ['মোট বিশেষ ছুটি (Special Holidays)', report.totalSpecialHolidays],
      ['মোট অটো ছুটি (Auto Holidays)', report.totalAutoHolidays],
      ['মোট প্রতিষ্ঠান বন্ধের দিন (Total Closed Days)', report.totalClosedDays],
      ['সামগ্রিক উপস্থিতি হার (Overall Attendance %)', `${report.overallAttendancePercentage}%`],
      ['সামগ্রিক অনুপস্থিতি হার (Overall Absence %)', `${report.overallAbsencePercentage}%`],
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

    // Teachers Stats Sheet
    const teachersHeader = [
      'শিক্ষক আইডি (Teacher ID)',
      'শিক্ষকের নাম (Teacher Name)',
      'পদবী (Designation)',
      'মোট কর্মদিবস (Working Days)',
      'উপস্থিতির দিন (Present Days)',
      'অনুপস্থিতির দিন (Absent Days)',
      'অনুমোদিত ছুটি (Approved Leave Days)',
      'দেরিতে উপস্থিতি (Late Count)',
      'আগে প্রস্থান (Early Leave Count)',
      'মিসড চেক-আউট (Missed Checkout Count)',
      'হাজিরার শতকরা হার (Attendance %)',
      'অনুপস্থিতির শতকরা হার (Absence %)'
    ];
    const teachersRows = report.teachersStats.map(t => [
      t.teacherId,
      t.teacherName,
      t.designation,
      report.totalWorkingDays,
      t.totalPresentDays,
      t.totalAbsentDays,
      t.totalLeaveDays,
      t.lateCount,
      t.earlyLeaveCount,
      t.missedCheckoutCount,
      `${t.attendancePercentage}%`,
      `${t.absencePercentage}%`
    ]);
    const wsTeachers = XLSX.utils.aoa_to_sheet([teachersHeader, ...teachersRows]);
    XLSX.utils.book_append_sheet(wb, wsTeachers, 'Faculty_Attendance');

    XLSX.writeFile(wb, `Faculty_Attendance_Report_${report.startDate}_to_${report.endDate}.xlsx`);
  };

  // Helper to format time to Bangla period format e.g. "সকাল ৮:২৯"
  const formatTimeToBangla = (timeStr?: string): string => {
    if (!timeStr) return '—';
    const parts = timeStr.split(':');
    if (parts.length < 2) return timeStr;
    const hours = parseInt(parts[0], 10);
    const minutes = parts[1];
    let period = isBn ? 'সকাল' : 'AM';
    if (hours >= 12 && hours < 15) {
      period = isBn ? 'দুপুর' : 'PM';
    } else if (hours >= 15 && hours < 18) {
      period = isBn ? 'বিকেল' : 'PM';
    } else if (hours >= 18 && hours < 20) {
      period = isBn ? 'সন্ধ্যা' : 'PM';
    } else if (hours >= 20 || hours < 5) {
      period = isBn ? 'রাত' : 'AM';
    }
    const displayHours = hours > 12 ? hours - 12 : (hours === 0 ? 12 : hours);
    return `${period} ${displayHours}:${minutes}`;
  };

  // Run Sentinel periodically
  useEffect(() => {
    if (settings) {
      runAttendanceSentinel(settings);
    }
  }, [settings]);

  // Clear any active watchPosition helper
  const stopLocationWatch = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  // Request GPS Location with High-Accuracy Priority, Accuracy Guard & Network Fallback
  const requestLocation = useCallback((clearPreviousError: boolean = true, highAccuracyOnly: boolean = false) => {
    const seq = ++requestSeqRef.current;
    bestAccuracyRef.current = null;
    setLocating(true);
    if (clearPreviousError) {
      setGeoError(null);
      setGeoErrorCode(null);
      hasGeoErrorRef.current = false;
    }
    setMessage(null);

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoError(isBn ? "আপনার ব্রাউজারে Geolocation সমর্থিত নয়।" : "Geolocation not supported in your browser.");
      setGeoErrorCode('UNSUPPORTED');
      hasGeoErrorRef.current = true;
      setPermissionState('unsupported');
      setLocating(false);
      return;
    }

    const applySuccess = (pos: GeolocationPosition) => {
      if (seq !== requestSeqRef.current) return;
      const newAcc = Math.round(pos.coords.accuracy);

      // Guard: Never overwrite an accurate satellite GPS lock with a coarse cell-tower reading
      if (
        bestAccuracyRef.current !== null &&
        bestAccuracyRef.current <= 150 &&
        newAcc > bestAccuracyRef.current * 2
      ) {
        setLocating(false);
        return;
      }

      bestAccuracyRef.current =
        bestAccuracyRef.current === null ? newAcc : Math.min(bestAccuracyRef.current, newAcc);

      hasCoordsRef.current = true;
      hasGeoErrorRef.current = false;
      setCurrentCoords({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude
      });
      setAccuracy(newAcc);
      setGeoError(null);
      setGeoErrorCode(null);
      setPermissionState('granted');
      setShowLocationGuideModal(false);
      setLocating(false);
    };

    const applyFailure = (err: GeolocationPositionError) => {
      if (seq !== requestSeqRef.current) return;
      // If background watch already locked coordinates during this request, don't clobber with timeout error
      if (hasCoordsRef.current && bestAccuracyRef.current !== null && err.code !== err.PERMISSION_DENIED) {
        setLocating(false);
        return;
      }

      hasGeoErrorRef.current = true;
      let msg = isBn
        ? "লোকেশন পাওয়া যায়নি। দয়া করে ফোনের Location (GPS) চালু করে আবার চেষ্টা করুন।"
        : "Unable to get location. Please turn ON device Location (GPS) and try again.";

      if (err.code === err.PERMISSION_DENIED) {
        setGeoErrorCode('PERMISSION_DENIED');
        setPermissionState('denied');
        msg = isBn
          ? "লোকেশন পারমিশন বন্ধ করা আছে। ব্রাউজার বা মোবাইলের Settings থেকে Location Allow করুন।"
          : "Location permission is blocked. Enable Location access in browser or phone settings.";
      } else if (err.code === err.POSITION_UNAVAILABLE) {
        setGeoErrorCode('POSITION_UNAVAILABLE');
        msg = isBn
          ? "ডিভাইসের GPS / Location সার্ভিস পাওয়া যাচ্ছে না। ফোনের Location ও Google Location Accuracy চালু আছে কি না দেখুন।"
          : "GPS / Location signal unavailable. Check that device Location & Location Accuracy are turned ON.";
      } else if (err.code === err.TIMEOUT) {
        setGeoErrorCode('TIMEOUT');
        msg = highAccuracyOnly
          ? (isBn
              ? "উচ্চ-নির্ভুল স্যাটেলাইট GPS সিগন্যাল পাওয়া যায়নি (সময় শেষ)। ফোনে Precise Location চালু করে খোলা জায়গায় বা জানালার পাশে চেষ্টা করুন।"
              : "High-accuracy GPS signal timed out. Ensure Precise Location is ON and retry near an open area/window.")
          : (isBn
              ? "নির্ধারিত সময়ের মধ্যে লোকেশন পাওয়া যায়নি। জানালার পাশে বা নেটওয়ার্ক সংযোগসহ আবার চেষ্টা করুন।"
              : "Location request timed out. Move near a window or check network/GPS and retry.");
      }
      setGeoError(msg);
      setLocating(false);
    };

    // Start/restart background high-accuracy watch (maximumAge: 0) so coarse fixes refine to exact GPS
    stopLocationWatch();
    try {
      watchIdRef.current = navigator.geolocation.watchPosition(
        applySuccess,
        () => {
          // Single-shot flow handles fallback and errors
        },
        {
          enableHighAccuracy: true,
          timeout: 30000,
          maximumAge: 0
        }
      );
    } catch {
      // Ignore watch setup errors and rely on getCurrentPosition below
    }

    // Step 1: Give hardware GPS 18s to acquire an accurate satellite fix before falling back
    navigator.geolocation.getCurrentPosition(
      applySuccess,
      (err) => {
        if (seq !== requestSeqRef.current) return;
        if (err.code === err.PERMISSION_DENIED || highAccuracyOnly) {
          applyFailure(err);
          return;
        }
        // Step 2: Fallback to Network / Wi-Fi only if watch hasn't locked a fix yet
        if (bestAccuracyRef.current !== null && bestAccuracyRef.current <= 150) {
          setLocating(false);
          return;
        }
        navigator.geolocation.getCurrentPosition(
          applySuccess,
          applyFailure,
          {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 30000
          }
        );
      },
      {
        enableHighAccuracy: true,
        timeout: highAccuracyOnly ? 20000 : 18000,
        maximumAge: highAccuracyOnly ? 0 : 5000
      }
    );
  }, [isBn, stopLocationWatch]);

  useEffect(() => {
    requestLocation();

    let permStatus: PermissionStatus | null = null;
    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' as PermissionName })
        .then((status) => {
          permStatus = status;
          setPermissionState(status.state);
          status.onchange = () => {
            setPermissionState(status.state);
            if (status.state === 'granted') {
              requestLocation(true);
            }
          };
        })
        .catch(() => {
          // Permissions API not available on some mobile browsers (e.g. older iOS Safari)
        });
    }

    // Auto-retry when returning from mobile Phone Settings or Browser Site Settings
    const handleReturnToApp = () => {
      if (document.visibilityState === 'visible' && (!hasCoordsRef.current || hasGeoErrorRef.current)) {
        requestLocation(true);
      }
    };

    document.addEventListener('visibilitychange', handleReturnToApp);
    window.addEventListener('focus', handleReturnToApp);

    return () => {
      stopLocationWatch();
      if (permStatus) permStatus.onchange = null;
      document.removeEventListener('visibilitychange', handleReturnToApp);
      window.removeEventListener('focus', handleReturnToApp);
    };
  }, [requestLocation, stopLocationWatch]);

  const distance = currentCoords ? calculateHaversineDistance(
    currentCoords,
    { lat: settings.gpsLat, lng: settings.gpsLng }
  ) : null;

  const isWithinRadius = distance !== null ? distance <= settings.allowedRadiusMeters : false;

  // Target teacher identification
  const effectiveTeacher = !isAdminOrSuperAdmin ? myLinkedTeacher : teachersList.find(t => t.teacherId === selectedTeacherId);
  const targetTeacherId = effectiveTeacher?.teacherId || '';

  // Today's events for target teacher
  const todayTargetEvents = todayEvents.filter(e => e.teacherId === targetTeacherId);

  // Applicable schedules for target teacher today
  const todayStr = getTodayDateString();
  const applicableSchedules = getApplicableSchedulesForTeacher(
    targetTeacherId,
    todayStr,
    schedules,
    settings
  );

  // Build daily intervals timeline
  const { 
    intervals, 
    activeOpenInterval, 
    totalDurationMinutes, 
    totalOutsideMinutes 
  } = buildAttendanceIntervals(todayTargetEvents);

  const hasActiveInterval = Boolean(activeOpenInterval);

  // Check today's approved leave for target teacher
  const todayApprovedLeave = leaveApplications.find(l => 
    l.teacherId === targetTeacherId &&
    l.status === 'approved' &&
    l.startDate <= todayStr &&
    l.endDate >= todayStr
  );

  // Determine current active/next schedule session based on current time
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const currentOrNextSchedule = applicableSchedules.find(s => {
    const endM = timeStringToMinutes(s.endTime);
    return currentMinutes <= endM + (s.autoCheckoutWaitingMinutes || 30);
  }) || applicableSchedules[applicableSchedules.length - 1];

  // =========================================================================
  // ATTENDANCE SUBMISSION HANDLER (Check-in & Check-out)
  // =========================================================================
  const handleAttendance = async (eventType: 'check_in' | 'check_out', customExitType?: 'temporary' | 'final') => {
    setMessage(null);

    if (!effectiveTeacher) {
      setMessage({
        type: 'error',
        text: isBn 
          ? 'অননুমোদিত: আপনার অ্যাকাউন্টে শিক্ষক প্রোফাইল লিঙ্ক নেই।' 
          : 'Unauthorized: No teacher profile linked to your account.'
      });
      return;
    }

    // Geofence check for self-attendance
    if (!isAdminOrSuperAdmin) {
      if (!currentCoords || distance === null) {
        setMessage({ type: 'error', text: isBn ? 'প্রথমে জিপিএস লোকেশন লোড করুন।' : 'Please detect GPS location first.' });
        return;
      }
      if (!isWithinRadius) {
        setMessage({
          type: 'error',
          text: isBn
            ? `আপনি মাদরাসা থেকে ${formatNumber(distance, isBn)} মিটার দূরে আছেন। অনুমোদিত ব্যাসার্ধ সর্বোচ্চ ${formatNumber(settings.allowedRadiusMeters, isBn)} মিটার।`
            : `You are ${distance} meters away. Maximum allowed radius is ${settings.allowedRadiusMeters} meters.`
        });
        return;
      }
    }

    const timeNow = getCurrentTimeString();

    // Attendance Rules (Requirement 1, 5, 6)
    if (eventType === 'check_in') {
      if (hasActiveInterval) {
        setMessage({
          type: 'warning',
          text: isBn
            ? `আপনার পূর্ববর্তী চেক-ইন সেশনটি এখনও খোলা রয়েছে (${activeOpenInterval?.checkIn.time})। অনুগ্রহ করে প্রথমে চেক-আউট সম্পন্ন করুন।`
            : `You already have an active open Check-in at ${activeOpenInterval?.checkIn.time}. Please Check-out first.`
        });
        return;
      }
    }

    if (eventType === 'check_out') {
      if (!hasActiveInterval) {
        setMessage({
          type: 'error',
          text: isBn
            ? 'কোনো সক্রিয় চেক-ইন রেকর্ড পাওয়া যায়নি! চেক-আউট করার পূর্বে অবশ্যই চেক-ইন সম্পন্ন করতে হবে।'
            : 'No active Check-in found. You must Check-in before checking out.'
        });
        return;
      }
    }

    // Determine target schedule session for this interval
    const assignedSched = currentOrNextSchedule || applicableSchedules[0];
    const schedName = assignedSched ? assignedSched.name : 'দৈনিক সেশন';
    const schedId = assignedSched ? assignedSched.id : 'default-general-schedule';

    // Calculate Late / Early Leave status
    let status: AttendanceStatus = 'present';
    if (eventType === 'check_in') {
      const late = isLateCheckIn(timeNow, assignedSched?.startTime || settings.dailyCheckInTime, assignedSched?.graceMinutes || settings.lateGraceMinutes);
      status = late ? 'late' : 'present';
    } else {
      const early = isEarlyCheckOut(timeNow, assignedSched?.endTime || settings.dailyCheckOutTime);
      status = early ? 'early_leave' : 'present';
    }

    setSubmitting(true);
    try {
      const isManualEntry = isAdminOrSuperAdmin && effectiveTeacher.userId !== currentUser?.uid;
      const intervalIdx = eventType === 'check_in' ? intervals.length + 1 : (activeOpenInterval?.checkIn.intervalIndex || 1);

      const newEvent: Omit<TeacherAttendanceEvent, 'id'> = {
        teacherId: effectiveTeacher.teacherId,
        teacherName: effectiveTeacher.fullName,
        teacherDocId: effectiveTeacher.id,
        teacherUid: effectiveTeacher.userId || undefined,
        date: todayStr,
        eventType,
        scheduleId: schedId,
        scheduleName: schedName,
        intervalIndex: intervalIdx,
        time: timeNow,
        timestamp: new Date().toISOString(),
        lat: currentCoords?.lat || 0,
        lng: currentCoords?.lng || 0,
        accuracy: accuracy || 0,
        distanceMeters: distance || 0,
        status,
        isWithinGeofence: distance !== null ? isWithinRadius : false,
        isManualEntry,
        recordedBy: isManualEntry ? (currentUser?.displayName || 'Admin') : undefined,
        recordedByUid: isManualEntry ? currentUser?.uid : undefined,
        recordedByRole: isManualEntry ? (role || 'admin') : undefined,
        notes: customExitType === 'temporary' 
          ? 'সাময়িক প্রস্থান (Temporary Departure)' 
          : isManualEntry 
          ? 'Admin Recorded / Manual Attendance' 
          : undefined
      };

      const docRef = await addDoc(collection(db, 'teacher_attendance_events'), newEvent);

      if (isManualEntry) {
        await logAudit({
          action: 'Admin Recorded Teacher Attendance',
          module: 'Teacher GPS Attendance',
          recordId: docRef.id,
          recordType: 'TeacherAttendanceEvent',
          performedBy: currentUser?.displayName || 'Admin',
          performedByRole: role || 'admin',
          performedByUid: currentUser?.uid,
          details: `অ্যাডমিন কর্তৃক শিক্ষক ${effectiveTeacher.fullName} (${effectiveTeacher.teacherId})-এর ${eventType === 'check_in' ? 'চেক-ইন' : 'চেক-আউট'} [${schedName}] এন্ট্রি করা হয়েছে।`
        });
      }

      setMessage({
        type: 'success',
        text: isBn
          ? `${effectiveTeacher.fullName} এর ${eventType === 'check_in' ? 'চেক-ইন' : 'চেক-আউট'} সফল হয়েছে! [${schedName}] (${status === 'late' ? 'বিলম্ব' : status === 'early_leave' ? 'আগে প্রস্থান' : 'অন-টাইম'})`
          : `${eventType === 'check_in' ? 'Check-in' : 'Check-out'} recorded for ${effectiveTeacher.fullName}! [${schedName}] Status: ${status}`
      });
    } catch (err: any) {
      setMessage({ type: 'error', text: (isBn ? 'হাজিরা সংরক্ষণে ত্রুটি: ' : 'Attendance recording error: ') + err.message });
    } finally {
      setSubmitting(false);
    }
  };

  // =========================================================================
  // LEAVE APPLICATION HANDLER (Requirement 6)
  // =========================================================================
  const handleSubmitLeaveApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveTeacher) return;

    // MANDATORY REASON VALIDATION (Requirement 6)
    if (!leaveForm.reason.trim() || leaveForm.reason.trim().length < 5) {
      alert(isBn ? 'ছুটির কারণ বিস্তারিতভাবে লেখা বাধ্যতামূলক! অনুগ্রহ করে উপযুক্ত কারণ লিখুন।' : 'Leave reason is mandatory! Please explain in detail.');
      return;
    }

    setSubmitting(true);
    try {
      const nowIso = new Date().toISOString();
      const leaveTypeNames: Record<string, string> = {
        illness: 'অসুস্থতা / Illness',
        personal: 'ব্যক্তিগত ছুটি / Personal',
        family_emergency: 'পারিবারিক জরুরি প্রয়োজন / Emergency',
        medical: 'চিকিৎসাজনিত ছুটি / Medical',
        other: 'অন্যান্য / Other'
      };

      const newApp: Omit<TeacherLeaveApplication, 'id'> = {
        teacherId: effectiveTeacher.teacherId,
        teacherName: effectiveTeacher.fullName,
        teacherDocId: effectiveTeacher.id,
        teacherUid: currentUser?.uid || '',
        leaveType: leaveForm.leaveType,
        leaveTypeName: leaveTypeNames[leaveForm.leaveType] || leaveForm.leaveType,
        startDate: leaveForm.startDate,
        endDate: leaveForm.endDate,
        scope: leaveForm.scope,
        targetScheduleId: leaveForm.targetScheduleId || undefined,
        reason: leaveForm.reason.trim(),
        supportingDocUrl: leaveForm.supportingDocUrl.trim() || undefined,
        status: 'pending',
        appliedAt: nowIso,
        createdAt: nowIso
      };

      const docRef = await addDoc(collection(db, 'teacher_leave_applications'), newApp);

      // Notify Admins
      await addDoc(collection(db, 'notifications'), {
        title: `নতুন ছুটির আবেদন: ${effectiveTeacher.fullName}`,
        message: `${effectiveTeacher.fullName} (${effectiveTeacher.teacherId}) ${leaveForm.startDate} থেকে ${leaveForm.endDate} পর্যন্ত ছুটির আবেদন করেছেন। কারণ: ${leaveForm.reason.trim().slice(0, 50)}...`,
        type: 'approval_request',
        linkPage: 'teacherAttendance',
        targetRole: ['admin', 'principal'],
        read: false,
        createdAt: nowIso
      });

      // Audit Log
      await logAudit({
        action: 'Leave Application Submitted',
        module: 'Teacher GPS Attendance',
        recordId: docRef.id,
        recordType: 'TeacherLeaveApplication',
        performedBy: effectiveTeacher.fullName,
        performedByRole: 'teacher',
        performedByUid: currentUser?.uid,
        details: `শিক্ষক ${effectiveTeacher.fullName} (${effectiveTeacher.teacherId}) ছুটির আবেদন দাখিল করেছেন। কারণ: ${leaveForm.reason.trim()}`
      });

      setShowApplyLeaveModal(false);
      setLeaveForm({
        leaveType: 'illness',
        startDate: getTodayDateString(),
        endDate: getTodayDateString(),
        scope: 'full_day',
        targetScheduleId: '',
        reason: '',
        supportingDocUrl: ''
      });
      setMessage({
        type: 'success',
        text: isBn ? 'আপনার ছুটির আবেদনটি সফলভাবে দাখিল হয়েছে। কর্তৃপক্ষের সিদ্ধান্তের জন্য অপেক্ষা করুন।' : 'Leave application submitted successfully.'
      });
    } catch (err: any) {
      alert((isBn ? 'আবেদন দাখিলে সমস্যা: ' : 'Failed to submit leave: ') + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // =========================================================================
  // DIRECT LEAVE GRANT BY ADMIN (Requirement 7)
  // =========================================================================
  const handleDirectGrantLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminOrSuperAdmin) return;

    if (!grantLeaveForm.teacherId) {
      alert(isBn ? 'শিক্ষক নির্বাচন করুন।' : 'Please select a teacher.');
      return;
    }

    // MANDATORY REASON VALIDATION FOR ADMIN DIRECT GRANT
    if (!grantLeaveForm.reason.trim() || grantLeaveForm.reason.trim().length < 5) {
      alert(isBn ? 'ছুটি প্রদানের কারণ বিস্তারিতভাবে লেখা বাধ্যতামূলক!' : 'Reason for granting leave is mandatory!');
      return;
    }

    const tObj = teachersList.find(t => t.teacherId === grantLeaveForm.teacherId);
    if (!tObj) return;

    setSubmitting(true);
    try {
      const nowIso = new Date().toISOString();
      const leaveTypeNames: Record<string, string> = {
        illness: 'অসুস্থতা / Illness',
        personal: 'ব্যক্তিগত ছুটি / Personal',
        family_emergency: 'পারিবারিক জরুরি প্রয়োজন / Emergency',
        medical: 'চিকিৎসাজনিত ছুটি / Medical',
        other: 'অন্যান্য / Other'
      };

      const grantedApp: Omit<TeacherLeaveApplication, 'id'> = {
        teacherId: tObj.teacherId,
        teacherName: tObj.fullName,
        teacherDocId: tObj.id,
        teacherUid: tObj.userId || '',
        leaveType: grantLeaveForm.leaveType,
        leaveTypeName: leaveTypeNames[grantLeaveForm.leaveType] || grantLeaveForm.leaveType,
        startDate: grantLeaveForm.startDate,
        endDate: grantLeaveForm.endDate,
        scope: grantLeaveForm.scope,
        targetScheduleId: grantLeaveForm.targetScheduleId || undefined,
        reason: grantLeaveForm.reason.trim(), // Full Mandatory Reason Preserved
        status: 'approved', // Directly granted
        isDirectGrant: true,
        grantedBy: currentUser?.displayName || 'Admin',
        grantedByName: currentUser?.displayName || 'Authorized Approver',
        grantedAt: nowIso,
        reviewedBy: currentUser?.uid,
        reviewedByName: currentUser?.displayName || 'Admin',
        reviewedAt: nowIso,
        reviewRemarks: grantLeaveForm.remarks.trim() || 'কর্তৃপক্ষ কর্তৃক সরাসরি ছুটি মঞ্জুর করা হয়েছে।',
        appliedAt: nowIso,
        createdAt: nowIso
      };

      const docRef = await addDoc(collection(db, 'teacher_leave_applications'), grantedApp);

      // Notify Teacher
      if (tObj.userId) {
        await addDoc(collection(db, 'notifications'), {
          title: 'আপনাকে ছুটি মঞ্জুর করা হয়েছে',
          message: `সম্মানিত ${tObj.fullName}, কর্তৃপক্ষ আপনাকে ${grantLeaveForm.startDate} থেকে ${grantLeaveForm.endDate} পর্যন্ত ছুটি মঞ্জুর করেছেন। কারণ: ${grantLeaveForm.reason.trim()}`,
          type: 'approval_result',
          linkPage: 'teacherAttendance',
          targetUid: tObj.userId,
          read: false,
          createdAt: nowIso
        });
      }

      // Audit Log
      await logAudit({
        action: 'Teacher Leave Granted Directly by Admin',
        module: 'Teacher GPS Attendance',
        recordId: docRef.id,
        recordType: 'TeacherLeaveApplication',
        performedBy: currentUser?.displayName || 'Admin',
        performedByRole: role || 'admin',
        performedByUid: currentUser?.uid,
        details: `অ্যাডমিন কর্তৃক শিক্ষক ${tObj.fullName} (${tObj.teacherId})-কে ${grantLeaveForm.startDate} থেকে ${grantLeaveForm.endDate} ছুটি প্রদান। কারণ: ${grantLeaveForm.reason.trim()}`
      });

      setShowGrantLeaveModal(false);
      setGrantLeaveForm({
        teacherId: '',
        leaveType: 'personal',
        startDate: getTodayDateString(),
        endDate: getTodayDateString(),
        scope: 'full_day',
        targetScheduleId: '',
        reason: '',
        remarks: ''
      });
      setMessage({
        type: 'success',
        text: isBn ? `${tObj.fullName}-কে সফলভাবে ছুটি প্রদান করা হয়েছে।` : `Leave granted to ${tObj.fullName} successfully.`
      });
    } catch (err: any) {
      alert((isBn ? 'ছুটি প্রদানে সমস্যা: ' : 'Failed to grant leave: ') + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // =========================================================================
  // LEAVE APPROVAL / REJECTION WORKFLOW (Requirement 8)
  // =========================================================================
  const handleApproveLeave = async (app: TeacherLeaveApplication) => {
    if (!isAdminOrSuperAdmin) return;
    setSubmitting(true);
    try {
      const nowIso = new Date().toISOString();
      await updateDoc(doc(db, 'teacher_leave_applications', app.id), {
        status: 'approved',
        reviewedBy: currentUser?.uid,
        reviewedByName: currentUser?.displayName || 'Authorized Approver',
        reviewedAt: nowIso,
        reviewRemarks: 'মাদরাসা কর্তৃপক্ষ কর্তৃক অনুমোদিত'
      });

      // Notify Teacher
      if (app.teacherUid) {
        await addDoc(collection(db, 'notifications'), {
          title: 'আপনার ছুটির আবেদন অনুমোদিত হয়েছে',
          message: `মুবারকবাদ! ${app.startDate} থেকে ${app.endDate} তারিখের আপনার ছুটির আবেদনটি অনুমোদিত হয়েছে।`,
          type: 'approval_result',
          linkPage: 'teacherAttendance',
          targetUid: app.teacherUid,
          read: false,
          createdAt: nowIso
        });
      }

      // Audit Log
      await logAudit({
        action: 'Leave Application Approved',
        module: 'Teacher GPS Attendance',
        recordId: app.id,
        recordType: 'TeacherLeaveApplication',
        performedBy: currentUser?.displayName || 'Admin',
        performedByRole: role || 'admin',
        performedByUid: currentUser?.uid,
        details: `শিক্ষক ${app.teacherName} (${app.teacherId})-এর ছুটির আবেদন অনুমোদন করা হয়েছে। মূল কারণ: ${app.reason}`
      });

      alert(isBn ? 'আবেদনটি সফলভাবে অনুমোদিত হয়েছে।' : 'Leave application approved.');
    } catch (err: any) {
      alert((isBn ? 'অনুমোদনে সমস্যা: ' : 'Approval error: ') + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmRejectLeave = async () => {
    if (!rejectingApp || !isAdminOrSuperAdmin) return;
    setSubmitting(true);
    try {
      const nowIso = new Date().toISOString();
      await updateDoc(doc(db, 'teacher_leave_applications', rejectingApp.id), {
        status: 'rejected',
        reviewedBy: currentUser?.uid,
        reviewedByName: currentUser?.displayName || 'Authorized Approver',
        reviewedAt: nowIso,
        reviewRemarks: rejectionRemark.trim() || 'কর্তৃপক্ষের সিদ্ধান্ত অনুযায়ী গৃহীত হয়নি'
      });

      // Notify Teacher
      if (rejectingApp.teacherUid) {
        await addDoc(collection(db, 'notifications'), {
          title: 'ছুটির আবেদন সংক্রান্ত সিদ্ধান্ত',
          message: `${rejectingApp.startDate} তারিখের ছুটির আবেদনটি কর্তৃপক্ষ কর্তৃক গৃহীত হয়নি। কারণ: ${rejectionRemark.trim() || 'কর্তৃপক্ষের সিদ্ধান্ত'}`,
          type: 'approval_result',
          linkPage: 'teacherAttendance',
          targetUid: rejectingApp.teacherUid,
          read: false,
          createdAt: nowIso
        });
      }

      // Audit Log
      await logAudit({
        action: 'Leave Application Rejected',
        module: 'Teacher GPS Attendance',
        recordId: rejectingApp.id,
        recordType: 'TeacherLeaveApplication',
        performedBy: currentUser?.displayName || 'Admin',
        performedByRole: role || 'admin',
        performedByUid: currentUser?.uid,
        reason: rejectionRemark.trim(),
        details: `শিক্ষক ${rejectingApp.teacherName} (${rejectingApp.teacherId})-এর ছুটির আবেদন বাতিল। মূল কারণ ছিল: ${rejectingApp.reason}`
      });

      setRejectingApp(null);
      setRejectionRemark('');
      alert(isBn ? 'আবেদনটি প্রত্যাখ্যান করা হয়েছে।' : 'Leave application rejected.');
    } catch (err: any) {
      alert((isBn ? 'প্রত্যাখ্যানে সমস্যা: ' : 'Rejection error: ') + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // =========================================================================
  // SCHEDULE MANAGEMENT HANDLER (Requirement 2 & 3)
  // =========================================================================
  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminOrSuperAdmin) return;

    if (!scheduleForm.name.trim()) {
      alert(isBn ? 'শিডিউলের নাম প্রদান করুন।' : 'Please enter schedule name.');
      return;
    }

    // Check overlap
    const conflict = checkScheduleOverlap(
      scheduleForm,
      schedules,
      editingSchedule ? editingSchedule.id : undefined
    );

    if (conflict.hasConflict) {
      setScheduleOverlapWarning(
        isBn 
          ? `সতর্কতা: এই সময়সূচিটি '${conflict.conflictingName}' এর সাথে ওভারল্যাপ করছে! নিশ্চিত করুন যে উভয় সেশনের মধ্যে দ্বন্দ্ব নেই।`
          : `Warning: This schedule overlaps with '${conflict.conflictingName}'.`
      );
    } else {
      setScheduleOverlapWarning(null);
    }

    setSubmitting(true);
    try {
      const nowIso = new Date().toISOString();
      const schedData: Omit<AttendanceSchedule, 'id'> = {
        name: scheduleForm.name.trim(),
        startTime: scheduleForm.startTime,
        endTime: scheduleForm.endTime,
        graceMinutes: Number(scheduleForm.graceMinutes) || 15,
        autoCheckoutWaitingMinutes: Number(scheduleForm.autoCheckoutWaitingMinutes) || 30,
        applicableDays: scheduleForm.applicableDays,
        targetType: scheduleForm.targetType,
        assignedTeacherIds: scheduleForm.targetType === 'selected' ? scheduleForm.assignedTeacherIds : [],
        assignedTeacherNames: scheduleForm.targetType === 'selected' 
          ? teachersList.filter(t => scheduleForm.assignedTeacherIds.includes(t.teacherId)).map(t => t.fullName)
          : [],
        isActive: true,
        createdAt: editingSchedule ? editingSchedule.createdAt : nowIso,
        updatedAt: nowIso
      };

      if (editingSchedule) {
        await updateDoc(doc(db, 'attendance_schedules', editingSchedule.id), schedData);
      } else {
        await addDoc(collection(db, 'attendance_schedules'), schedData);
      }

      await logAudit({
        action: editingSchedule ? 'Attendance Schedule Updated' : 'Attendance Schedule Created',
        module: 'Teacher GPS Attendance',
        recordId: editingSchedule ? editingSchedule.id : 'NewSchedule',
        recordType: 'AttendanceSchedule',
        performedBy: currentUser?.displayName || 'Admin',
        performedByRole: role || 'admin',
        performedByUid: currentUser?.uid,
        details: `শিডিউল '${schedData.name}' (${schedData.startTime}-${schedData.endTime}) [${schedData.targetType}] সেভ করা হয়েছে।`
      });

      setShowScheduleModal(false);
      setEditingSchedule(null);
      setScheduleForm({
        name: '',
        startTime: '08:30',
        endTime: '11:30',
        graceMinutes: 15,
        autoCheckoutWaitingMinutes: 30,
        applicableDays: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        targetType: 'all',
        assignedTeacherIds: []
      });
      setScheduleOverlapWarning(null);
    } catch (err: any) {
      alert((isBn ? 'শিডিউল সংরক্ষণে ত্রুটি: ' : 'Error saving schedule: ') + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleScheduleActive = async (sched: AttendanceSchedule) => {
    try {
      await updateDoc(doc(db, 'attendance_schedules', sched.id), {
        isActive: !sched.isActive,
        updatedAt: new Date().toISOString()
      });
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  const handleDeleteSchedule = async (sched: AttendanceSchedule) => {
    if (!window.confirm(isBn ? `'${sched.name}' শিডিউলটি মুছে ফেলতে চান? পূর্ববর্তী হাজিরার ইতিহাস বহাল থাকবে।` : `Delete schedule '${sched.name}'? Historical records will be preserved.`)) {
      return;
    }
    try {
      await deleteDoc(doc(db, 'attendance_schedules', sched.id));
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  return (
    <div className="space-y-6 font-bengali">
      {/* Header with Title & Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center space-x-2">
            <CalendarDays className="w-5 h-5 text-blue-600" />
            <span>{isBn ? "শিক্ষক হাজিরার তালিকা" : "Teacher Attendance List"}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isBn 
              ? "জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা • জিপিএস ও সময়ভিত্তিক হাজিরা পর্যবেক্ষণ" 
              : "Jamia Madinatun Nur Islamia Madrasha • GPS Attendance & Time Tracking"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Attendance Report Button (Screenshot 2 Trigger) */}
          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-sm"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>{isBn ? "শিক্ষকের হাজিরার রিপোর্ট" : "Attendance Reports"}</span>
          </button>

          {/* Toggle Management Accordion */}
          <button
            type="button"
            onClick={() => setManagementAccordionOpen(!managementAccordionOpen)}
            className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 rounded-xl text-xs font-bold transition flex items-center space-x-1 shadow-xs"
          >
            <Settings className="w-3.5 h-3.5 text-slate-600" />
            <span>{isBn ? "ব্যবস্থাপনা" : "Management"}</span>
            {managementAccordionOpen ? (
              <ChevronUp className="w-3.5 h-3.5 text-slate-500 ml-0.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 ml-0.5" />
            )}
          </button>
        </div>
      </div>

      {/* DATE NAVIGATION BAR (Screenshot 1) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-2 sm:p-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handlePrevDate}
          className="p-2 sm:px-3 sm:py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold transition flex items-center space-x-1 active:scale-95"
          title={isBn ? "পূর্ববর্তী দিন" : "Previous Day"}
        >
          <ChevronLeft className="w-5 h-5 text-slate-800" />
        </button>

        <div className="relative flex items-center justify-center">
          <label className="cursor-pointer flex items-center space-x-2 px-3 sm:px-5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-900 font-bold text-xs sm:text-sm transition shadow-xs">
            <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
            <span>{formatDisplayDateHeader(selectedDate, isBn)}</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
            />
          </label>
        </div>

        <div className="flex items-center space-x-1.5">
          {selectedDate !== getTodayDateString() && (
            <button
              type="button"
              onClick={handleToday}
              className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-bold transition border border-blue-200"
            >
              {isBn ? "আজ" : "Today"}
            </button>
          )}
          <button
            type="button"
            onClick={handleNextDate}
            className="p-2 sm:px-3 sm:py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold transition flex items-center space-x-1 active:scale-95"
            title={isBn ? "পরবর্তী দিন" : "Next Day"}
          >
            <ChevronRight className="w-5 h-5 text-slate-800" />
          </button>
        </div>
      </div>

      {/* HOLIDAY NOTIFICATION BANNER */}
      {selectedDateClassification.isHoliday && (
        <div className={`p-4 rounded-2xl border shadow-xs flex items-center space-x-3 animate-fadeIn ${
          selectedDateClassification.type === 'weekly_holiday'
            ? 'bg-blue-50/80 border-blue-200 text-blue-950'
            : selectedDateClassification.type === 'special_holiday'
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
              : 'bg-purple-50/80 border-purple-200 text-purple-950'
        }`}>
          <div className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-xs sm:text-sm">{selectedDateClassification.titleBn}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/80 border">
                {isBn ? "মাদরাসা বন্ধ" : "Madrasa Closed"}
              </span>
            </div>
            {selectedDateClassification.reasonBn && (
              <p className="text-[11px] opacity-80 mt-0.5">{selectedDateClassification.reasonBn}</p>
            )}
          </div>
        </div>
      )}

      {/* COLLAPSIBLE MANAGEMENT SECTION (GPS Controls, Shift, Manual Entry, Timeline) */}
      {managementAccordionOpen && (
        <div className="space-y-5 bg-slate-50/80 p-4 sm:p-5 rounded-3xl border border-slate-200 animate-fadeIn">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <h3 className="font-bold text-xs sm:text-sm text-slate-800 flex items-center space-x-2">
              <Settings className="w-4 h-4 text-blue-600" />
              <span>{isBn ? "জিপিএস হাজিরা ও সেশন কন্ট্রোল" : "GPS Attendance Controls"}</span>
            </h3>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowApplyLeaveModal(true)}
                className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition flex items-center space-x-1 shadow-xs"
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>{isBn ? "ছুটির আবেদন" : "Leave Form"}</span>
              </button>

              {isAdminOrSuperAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowGrantLeaveModal(true)}
                    className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold transition flex items-center space-x-1 shadow-xs"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>{isBn ? "ছুটি প্রদান" : "Grant Leave"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLeaveApprovalsModal(true)}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition flex items-center space-x-1 shadow-xs"
                  >
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>{isBn ? "ছুটির আবেদনসমূহ" : "Requests"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingSchedule(null);
                      setShowScheduleModal(true);
                    }}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition flex items-center space-x-1 shadow-xs"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>{isBn ? "শিডিউল" : "Schedules"}</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => requestLocation(true)}
                disabled={locating}
                className="p-1 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg border border-slate-300 transition"
                title={isBn ? "জিপিএস রিফ্রেশ" : "Refresh GPS"}
              >
                <RotateCw className={`w-3.5 h-3.5 ${locating ? 'animate-spin text-blue-600' : ''}`} />
              </button>
            </div>
          </div>

      {/* APPROVED LEAVE BANNER FOR TODAY (If teacher is on approved leave today) */}
      {todayApprovedLeave && (
        <div className="p-4 bg-gradient-to-r from-emerald-50 via-teal-50 to-green-50 rounded-2xl border border-emerald-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fadeIn">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0 shadow-sm">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs sm:text-sm font-bold text-emerald-950">
                  {isBn ? "আজকের দিনে আপনার অনুমোদিত ছুটি রয়েছে" : "You have approved leave today"}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 text-emerald-900">
                  {isBn ? "ছুটি (LEAVE)" : "APPROVED LEAVE"}
                </span>
              </div>
              <p className="text-xs text-emerald-800 mt-0.5">
                <b>{isBn ? "ছুটির ধরন:" : "Type:"}</b> {todayApprovedLeave.leaveTypeName || todayApprovedLeave.leaveType} • <b>{isBn ? "মেয়াদ:" : "Duration:"}</b> {todayApprovedLeave.startDate} থেকে {todayApprovedLeave.endDate} ({todayApprovedLeave.scope})
              </p>
              <p className="text-xs text-slate-700 bg-white/80 p-2 rounded-lg border border-emerald-200 mt-1">
                <span className="font-bold text-emerald-900">{isBn ? "ছুটির কারণ: " : "Reason: "}</span>
                {todayApprovedLeave.reason}
              </p>
            </div>
          </div>
          <div className="text-[11px] text-emerald-800 shrink-0 font-medium sm:text-right">
            <div>{isBn ? "অনুমোদনকারী:" : "Approved by:"} {todayApprovedLeave.grantedByName || todayApprovedLeave.reviewedByName || "Admin"}</div>
            <div className="text-[10px] text-emerald-600">{todayApprovedLeave.grantedAt || todayApprovedLeave.reviewedAt ? new Date(todayApprovedLeave.grantedAt || todayApprovedLeave.reviewedAt || '').toLocaleDateString() : ''}</div>
          </div>
        </div>
      )}

      {/* Geofence & Shift Schedule Overview Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Live GPS Coordinates and Geofence */}
        <div
          className={`p-4 rounded-2xl border md:col-span-2 ${
            distance === null
              ? geoError
                ? 'bg-rose-50/70 border-rose-200'
                : 'bg-blue-50/60 border-blue-200'
              : isWithinRadius
                ? 'bg-emerald-50/60 border-emerald-200'
                : 'bg-rose-50/60 border-rose-200'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                {distance === null ? (
                  geoError ? (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  ) : (
                    <Navigation className="w-5 h-5 text-blue-600 shrink-0 animate-pulse" />
                  )
                ) : isWithinRadius ? (
                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                <h3 className="font-bold text-sm text-slate-900 break-words">
                  {distance === null
                    ? geoError
                      ? (isBn ? "লোকেশন পাওয়া যায়নি / অ্যাক্সেস প্রয়োজন" : "Location Unavailable / Access Needed")
                      : (isBn ? "আপনার অবস্থান শনাক্ত করা হচ্ছে..." : "Detecting Your Location...")
                    : isWithinRadius
                      ? (isBn ? "মাদরাসা ক্যাম্পাসের ভেতরে অবস্থিত" : "Inside Madrasa Geofence")
                      : (isBn ? "মাদরাসা ক্যাম্পাসের বাইরে অবস্থিত" : "Outside Madrasa Geofence")}
                </h3>
              </div>
              <p className="text-xs text-slate-600 mt-1 break-words">
                {distance !== null ? (
                  <>
                    {t.distanceFromMadrasa} <strong className="font-mono text-slate-900">{formatNumber(distance, isBn)} {t.metersUnit}</strong> ({t.allowedRadiusLabel} {formatNumber(settings.allowedRadiusMeters, isBn)} {t.metersUnit})
                  </>
                ) : geoError ? (
                  isBn ? 'হাজিরা দেওয়ার জন্য ব্রাউজার ও ফোনের লোকেশন অ্যাক্সেস চালু থাকা প্রয়োজন।' : 'Location access is required for GPS attendance.'
                ) : (
                  isBn ? 'GPS ও নেটওয়ার্ক সিগন্যাল থেকে লোকেশন লোড হচ্ছে...' : 'Acquiring GPS & network location...'
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 self-start shrink-0">
              {accuracy !== null && (
                <span className={`text-[11px] px-2 py-1 rounded-md font-medium border ${accuracy <= 50 ? 'bg-white text-emerald-700 border-emerald-200' : 'bg-white text-amber-700 border-amber-200'}`}>
                  {t.gpsAccuracy}: ±{formatNumber(accuracy, isBn)} {t.accuracyUnit}
                </span>
              )}
              <button
                type="button"
                onClick={() => requestLocation(true)}
                disabled={locating}
                className="text-[11px] px-2 py-1 rounded-md font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center space-x-1 transition disabled:opacity-50"
                title={isBn ? 'লোকেশন রিফ্রেশ করুন' : 'Refresh GPS'}
              >
                <RotateCw className={`w-3 h-3 ${locating ? 'animate-spin text-blue-600' : ''}`} />
                <span>{locating ? (isBn ? 'খুঁজছে...' : 'Locating...') : (isBn ? 'রিফ্রেশ' : 'Retry')}</span>
              </button>
            </div>
          </div>

          {geoError && (
            <div className="mt-3 p-3 bg-rose-100/80 text-rose-900 rounded-xl border border-rose-200 text-xs space-y-2.5">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                <span className="leading-relaxed break-words">{geoError}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => requestLocation(true)}
                  disabled={locating}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold flex items-center space-x-1.5 shadow-xs transition disabled:opacity-50"
                >
                  <Navigation className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
                  <span>
                    {permissionState === 'prompt'
                      ? (isBn ? 'লোকেশন পারমিশন দিন' : 'Allow Location Access')
                      : (isBn ? 'লোকেশন অ্যাক্সেস / পুনরায় চেষ্টা করুন' : 'Retry Location Access')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowLocationGuideModal(true)}
                  className="px-3 py-1.5 bg-white hover:bg-rose-50 text-rose-800 border border-rose-300 rounded-lg text-[11px] font-bold flex items-center space-x-1.5 transition"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>{isBn ? 'সেটিংস থেকে চালু করার নিয়ম' : 'Open Settings Guide'}</span>
                </button>
              </div>
            </div>
          )}

          {currentCoords && (
            <div className="mt-3 text-[11px] text-slate-500 font-mono flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>{t.latitudeLabel}: {currentCoords.lat.toFixed(6)}</span>
              <span>{t.longitudeLabel}: {currentCoords.lng.toFixed(6)}</span>
            </div>
          )}

          {/* Coarse / Approximate GPS Warning (e.g. ±658m to ±2000m cell-tower or non-precise Android permission) */}
          {accuracy !== null && accuracy > 150 && !isWithinRadius && (
            <div className="mt-3 p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-950 space-y-2">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">
                    {isBn
                      ? `সতর্কতা: আপনার ফোন থেকে সুনির্দিষ্ট GPS পাওয়া যায়নি (ত্রুটি ±${formatNumber(accuracy, true)} মি.)`
                      : `Low GPS Precision Detected (±${accuracy}m inaccuracy)`}
                  </p>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    {isBn
                      ? 'এখন মোবাইল টাওয়ার বা আনুমানিক (Approximate) লোকেশন দেখাচ্ছে — তাই সঠিক জায়গায় বসেও দূরত্ব বেশি দেখাতে পারে। ফোনের ব্রাউজার পারমিশনে "Precise / সুনির্দিষ্ট লোকেশন" চালু করুন অথবা জানালার পাশে গিয়ে পুনরায় খুঁজুন। (অ্যাডমিন সেটিংসে মাদরাসার ম্যাপ পিনও সঠিকভাবে বসানো আছে কি না যাচাই করুন।)'
                      : 'Device is reporting coarse cell-tower/approximate coordinates instead of satellite GPS. Enable "Precise location" in browser/phone permissions or move near an open window and retry.'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => requestLocation(true, true)}
                  disabled={locating}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[11px] font-bold flex items-center space-x-1.5 transition disabled:opacity-50"
                >
                  <Navigation className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
                  <span>{locating ? (isBn ? 'উচ্চ-নির্ভুল GPS খুঁজছে...' : 'Scanning Satellite GPS...') : (isBn ? 'উচ্চ-নির্ভুল GPS আবার খুঁজুন' : 'Force High-Accuracy GPS')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowLocationGuideModal(true)}
                  className="px-3 py-1.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-[11px] font-bold flex items-center space-x-1.5 transition"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>{isBn ? 'Precise Location চালুর নিয়ম' : 'How to Enable Precise Location'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Assigned Shift Timings for Today */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm text-xs space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
            <h4 className="font-bold text-slate-800 flex items-center space-x-1.5">
              <Clock className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{isBn ? "আজকের নির্ধারিত সেশনসমূহ" : "Assigned Sessions"}</span>
            </h4>
            <span className="font-mono text-[10px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded font-bold shrink-0">
              {applicableSchedules.length} {isBn ? "টি সেশন" : "Sessions"}
            </span>
          </div>

          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {applicableSchedules.map((s, idx) => {
              const isCurrent = currentOrNextSchedule?.id === s.id;
              return (
                <div 
                  key={s.id} 
                  className={`p-2 rounded-xl border flex items-center justify-between transition ${
                    isCurrent ? 'bg-blue-50/70 border-blue-300' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div>
                    <div className="font-bold text-slate-900 flex items-center space-x-1">
                      <span>{s.name}</span>
                      {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping"></span>}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {s.startTime} – {s.endTime} (+{s.graceMinutes}m grace)
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    isCurrent ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {idx + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Attendance Interaction Card */}
      <div id="attendance-entry-controls" className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <FileCheck className="w-4 h-4 text-blue-600 shrink-0" />
            <span>{isBn ? "উপস্থিতি চেক-ইন / চেক-আউট কন্ট্রোল" : "Attendance Entry Controls"}</span>
          </h3>
          {isAdminOrSuperAdmin && (
            <span className="self-start sm:self-center shrink-0 text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full">
              {isBn ? "প্রশাসনিক মোড (Admin Manual Mode)" : "Admin Manual Mode"}
            </span>
          )}
        </div>

        {focusedTeacherId && (
          <div className="p-3.5 bg-gradient-to-r from-blue-50 via-indigo-50/60 to-blue-50 border-2 border-blue-500 rounded-2xl flex items-center justify-between gap-3 text-xs text-blue-950 font-bold animate-fadeIn shadow-xs">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Bell className="w-4 h-4 text-amber-300 animate-bounce" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-blue-700 font-extrabold block">
                  {isBn ? "বিজ্ঞপ্তি নির্দেশিত বিষয়:" : "Notification Target:"}
                </span>
                <span className="text-xs font-bold text-slate-900">
                  {effectiveTeacher ? `${effectiveTeacher.fullName} (${effectiveTeacher.teacherId})` : focusedTeacherId}
                  {highlightCheckout ? (isBn ? " • চেক-আউট সম্পন্ন করার নির্দেশনা" : " • Check-Out Action Required") : ""}
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-2 shrink-0">
              {hasActiveInterval && (
                <span className="text-[10px] bg-amber-500 text-slate-950 font-black px-2 py-1 rounded-lg uppercase tracking-wider animate-pulse shadow-xs">
                  {isBn ? "চেক-আউট বাকি" : "Check-Out Due"}
                </span>
              )}
              <button
                onClick={() => {
                  setFocusedTeacherId(null);
                  setHighlightCheckout(false);
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md transition"
                title={isBn ? "মার্কিং সরান" : "Clear marking"}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {message && (
          <div className={`p-3 rounded-xl text-xs font-medium flex items-center space-x-2 animate-fadeIn ${
            message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
            message.type === 'warning' ? 'bg-amber-50 text-amber-800 border border-amber-200' :
            'bg-rose-50 text-rose-800 border border-rose-200'
          }`}>
            {message.type === 'success' && <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />}
            {message.type === 'warning' && <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />}
            {message.type === 'error' && <XCircle className="w-4 h-4 shrink-0 text-rose-600" />}
            <span>{message.text}</span>
          </div>
        )}

        {/* 1. TEACHER STRICT SELF-IDENTIFICATION OR ADMIN SELECTOR */}
        {!isAdminOrSuperAdmin ? (
          <div>
            {myLinkedTeacher ? (
              <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50/40 rounded-2xl border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center space-x-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-bold flex items-center justify-center text-base shadow-sm">
                    {myLinkedTeacher.fullName.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-bold text-sm text-slate-900">{myLinkedTeacher.fullName}</h4>
                      <span className="font-mono text-xs font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-md border border-blue-300">
                        {myLinkedTeacher.teacherId}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {myLinkedTeacher.designation} {myLinkedTeacher.department ? `• ${myLinkedTeacher.department}` : ''}
                    </p>
                    <div className="flex items-center space-x-1.5 text-[11px] text-emerald-700 font-semibold mt-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{isBn ? "স্বীকৃত ও লিঙ্কড শিক্ষক অ্যাকাউন্ট" : "Authenticated & Linked Teacher"}</span>
                    </div>
                  </div>
                </div>

                {/* Status Capsule */}
                <div className="bg-white/90 p-3 rounded-xl border border-blue-100 text-xs space-y-1 sm:text-right">
                  <div className="text-slate-500 font-medium">{isBn ? "বর্তমান হাজিরা অবস্থা:" : "Current Status:"}</div>
                  <div className="font-bold">
                    {hasActiveInterval ? (
                      <span className="text-amber-700 font-bold flex items-center sm:justify-end space-x-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                        <span>{isBn ? `সেশন সক্রিয় (চেক-ইন: ${activeOpenInterval?.checkIn.time})` : `Checked In (${activeOpenInterval?.checkIn.time})`}</span>
                      </span>
                    ) : intervals.length > 0 ? (
                      <span className="text-blue-700 font-bold flex items-center sm:justify-end space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>{isBn ? `${intervals.length}টি ইন্টারভাল সম্পন্ন (পুনরায় চেক-ইন সম্ভব)` : `${intervals.length} interval(s) closed`}</span>
                      </span>
                    ) : (
                      <span className="text-slate-500">{isBn ? "আজ এখনও চেক-ইন করেননি" : "Not Checked-In Yet"}</span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 space-y-2">
                <div className="flex items-center space-x-2 font-bold text-sm text-rose-900">
                  <AlertCircle className="w-5 h-5 text-rose-600" />
                  <span>{isBn ? "শিক্ষক প্রোফাইল লিংকিং প্রয়োজন" : "Teacher Profile Linking Required"}</span>
                </div>
                <p className="text-xs leading-relaxed text-rose-700">
                  {isBn
                    ? "আপনার অ্যাকাউন্টটি অনুমোদিত হলেও কোনো শিক্ষক প্রোফাইলের সাথে লিঙ্ক করা নেই। জিপিএস হাজিরা দিতে হলে মাদরাসা অ্যাডমিনের মাধ্যমে শিক্ষক প্রোফাইল লিঙ্ক সম্পন্ন করুন।"
                    : "No teacher profile linked. Please contact admin to link your teacher profile."}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-purple-950 uppercase tracking-wider flex items-center space-x-1.5">
                <Shield className="w-4 h-4 text-purple-600" />
                <span>{isBn ? "শিক্ষক নির্বাচন করুন (Admin Manual Entry)" : "Select Teacher"}</span>
              </label>
              <span className="text-[10px] text-purple-700 font-mono">
                {isBn ? `মোট শিক্ষক: ${teachersList.length} জন` : `Total: ${teachersList.length}`}
              </span>
            </div>

            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="w-full text-xs px-3 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 font-medium"
            >
              {teachersList.map(item => (
                <option key={item.id} value={item.teacherId}>
                  {item.fullName} ({item.teacherId}) - {item.designation} {item.userId ? '✓' : '⚠'}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Dynamic Action Buttons: Multiple Check-in & Check-out intervals */}
        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          {/* Check-In Button: Enabled when NO open interval exists */}
          <button
            onClick={() => handleAttendance('check_in')}
            disabled={submitting || hasActiveInterval || (!isAdminOrSuperAdmin && (!effectiveTeacher || !isWithinRadius))}
            className="w-full sm:flex-1 flex items-center justify-center space-x-2 py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold rounded-xl shadow-sm hover:shadow transition disabled:cursor-not-allowed"
          >
            <Navigation className="w-4 h-4" />
            <span>
              {hasActiveInterval
                ? (isBn ? "ইতিমধ্যে চেক-ইন সক্রিয় রয়েছে" : "Already Checked In")
                : intervals.length > 0
                ? (isBn ? "পুনরায় চেক-ইন করুন (Return Check-In)" : "Return / Next Session Check-In")
                : (isBn ? "হাজিরা চেক-ইন করুন (Check-In)" : "Check-In")}
            </span>
          </button>

          {/* Check-Out Button: Enabled only when an open interval exists */}
          <button
            onClick={() => handleAttendance('check_out', 'final')}
            disabled={submitting || !hasActiveInterval || (!isAdminOrSuperAdmin && (!effectiveTeacher || !isWithinRadius))}
            className={`w-full sm:flex-1 flex items-center justify-center space-x-2 py-3.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold rounded-xl shadow-sm hover:shadow transition disabled:cursor-not-allowed ${
              highlightCheckout ? 'ring-4 ring-blue-500 ring-offset-2 animate-pulse scale-[1.02] shadow-xl shadow-blue-500/40 bg-blue-700' : ''
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            <span>{isBn ? "চেক-আউট সম্পন্ন করুন (Check-Out)" : "Check-Out"}</span>
          </button>

          {/* Quick Temporary Exit Check-Out Button (Requirement 5) */}
          {hasActiveInterval && (
            <button
              onClick={() => handleAttendance('check_out', 'temporary')}
              disabled={submitting}
              className="w-full sm:w-auto px-4 py-3.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5"
              title={isBn ? "জরুরি কাজ বা বিরতিতে সাময়িক প্রস্থান" : "Temporary exit"}
            >
              <Coffee className="w-4 h-4 text-amber-600" />
              <span>{isBn ? "সাময়িক প্রস্থান" : "Temporary Exit"}</span>
            </button>
          )}
        </div>
      </div>

      {/* TODAY'S ATTENDANCE TIMELINE & INTERVALS (Requirement 1, 4, 5) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
          <div>
            <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
              <CalendarDays className="w-4 h-4 text-blue-600" />
              <span>{isBn ? "আজকের উপস্থিতির টাইমলাইন ও ইন্টারভাল (Daily Attendance Timeline)" : "Today's Attendance Timeline"}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn 
                ? "একাধিক সেশনের চেক-ইন ও চেক-আউট ইন্টারভাল, ক্যাম্পাসে উপস্থিতির সময় এবং বাইরে কাটানো সময়ের সঠিক হিসাব"
                : "Continuous intervals of attendance sessions, duration inside, and time outside."}
            </p>
          </div>

          <div className="flex items-center space-x-3 text-xs font-bold">
            <span className="text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              {isBn ? "মোট উপস্থিতি:" : "Total Time Inside:"} {minutesToDurationString(totalDurationMinutes, isBn)}
            </span>
            {totalOutsideMinutes > 0 && (
              <span className="text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                {isBn ? "বাইরে কাটানো:" : "Time Outside:"} {minutesToDurationString(totalOutsideMinutes, isBn)}
              </span>
            )}
          </div>
        </div>

        {intervals.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            {isBn ? "আজকের দিনে এখনও কোনো চেক-ইন রেকর্ড নেই।" : "No attendance intervals recorded today."}
          </div>
        ) : (
          <div className="space-y-3">
            {intervals.map((inv, idx) => (
              <div 
                key={idx} 
                className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                  inv.isOpen ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                    inv.isOpen ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-xs text-slate-900 flex items-center space-x-2">
                      <span>{inv.checkIn.scheduleName || (isBn ? 'সেশন' : 'Session')}</span>
                      <span className="font-mono text-[10px] text-slate-500 font-semibold">
                        (ইন্টারভাল #{inv.checkIn.intervalIndex || (idx + 1)})
                      </span>
                      {inv.isOpen && (
                        <span className="px-1.5 py-0.2 bg-amber-200 text-amber-900 rounded text-[9px] font-bold animate-pulse">
                          {isBn ? "চলমান" : "ACTIVE"}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>
                        <b>{isBn ? "চেক-ইন:" : "Check-in:"}</b> {inv.checkIn.time}
                      </span>
                      <span>
                        <b>{isBn ? "চেক-আউট:" : "Check-out:"}</b> {inv.checkOut ? inv.checkOut.time : (isBn ? 'চলমান...' : 'In progress...')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-auto text-xs">
                  {inv.checkOut ? (
                    <span className="font-mono font-bold text-emerald-700 bg-white px-2.5 py-1 rounded-lg border border-emerald-200 text-[11px]">
                      ⏱ {minutesToDurationString(inv.durationMinutes || 0, isBn)}
                    </span>
                  ) : (
                    <span className="font-bold text-amber-800 bg-white px-2.5 py-1 rounded-lg border border-amber-300 text-[11px]">
                      {isBn ? "সেশন খোলা আছে" : "Active Open Interval"}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* TODAY'S RAW ATTENDANCE EVENTS LOG */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2 min-w-0">
            <Clock className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="break-words">{isBn ? "আজকের সকল ইভেন্ট লগ" : "Today's Attendance Events"} ({formatNumber(getTodayDateString(), isBn)})</span>
          </h3>
          <span className="text-xs font-semibold text-slate-500 shrink-0">
            {isBn ? `মোট ইভেন্ট: ${todayTargetEvents.length}` : `Events: ${todayTargetEvents.length}`}
          </span>
        </div>

        {todayTargetEvents.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            {t.emptyStateMsg}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">#</th>
                  <th className="py-2.5 px-4">{isBn ? "সেশন" : "Session"}</th>
                  <th className="py-2.5 px-4">{t.event}</th>
                  <th className="py-2.5 px-4">{t.time}</th>
                  <th className="py-2.5 px-4">{t.measuredDistance}</th>
                  <th className="py-2.5 px-4">{t.status}</th>
                  <th className="py-2.5 px-4">{isBn ? "রেকর্ড পদ্ধতি ও মন্তব্য" : "Method & Notes"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {todayTargetEvents.map((ev, idx) => (
                  <tr key={ev.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-2.5 px-4 text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-4 font-bold text-slate-800">
                      <div>{ev.scheduleName || 'দৈনিক সেশন'}</div>
                      <div className="text-[10px] text-slate-400 font-mono">ইন্টারভাল #{ev.intervalIndex || 1}</div>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ev.eventType === 'check_in' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}`}>
                        {ev.eventType === 'check_in' ? (isBn ? 'চেক-ইন' : 'Check In') : (isBn ? 'চেক-আউট' : 'Check Out')}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-700">{formatNumber(ev.time, isBn)}</td>
                    <td className="py-2.5 px-4 font-mono">
                      {ev.isAutoCheckout ? (
                        <span className="text-slate-400 text-[10px] italic">{isBn ? "জিপিএস প্রযোজ্য নয়" : "GPS N/A"}</span>
                      ) : (
                        <span>{formatNumber(ev.distanceMeters, isBn)} মি.</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        ev.status === 'late' ? 'bg-amber-100 text-amber-800' :
                        ev.status === 'early_leave' ? 'bg-orange-100 text-orange-800' :
                        ev.status === 'auto_checkout' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                        ev.status === 'missed_checkout' ? 'bg-red-100 text-red-800 border border-red-200' :
                        'bg-emerald-100 text-emerald-800'
                      }`}>
                        {ev.status === 'late' ? t.late :
                         ev.status === 'early_leave' ? t.earlyLeave :
                         ev.status === 'auto_checkout' ? (isBn ? 'অটো চেক-আউট' : 'Auto Check-Out') :
                         ev.status === 'missed_checkout' ? (isBn ? 'মিসড চেক-আউট' : 'Missed Check-Out') :
                         t.onTime}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-500 text-[11px] max-w-xs truncate" title={ev.notes || ev.autoCheckoutReason || ''}>
                      {ev.isAutoCheckout ? (
                        <span className="font-bold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200 text-[10px]">
                          {isBn ? "সিস্টেম অটো" : "Auto System"}
                        </span>
                      ) : ev.isManualEntry ? (
                        <span className="font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 text-[10px]">
                          {isBn ? `অ্যাডমিন: ${ev.recordedBy || 'Admin'}` : `Admin: ${ev.recordedBy}`}
                        </span>
                      ) : (
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 text-[10px]">
                          {isBn ? "সেলফ জিপিএস" : "Self GPS"}
                        </span>
                      )}
                      {ev.notes && <span className="ml-1.5 text-slate-600">{ev.notes}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
        </div>
      )}

      {/* TEACHER ATTENDANCE CARDS LIST (Screenshot 1) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
          <div className="flex items-center space-x-2">
            <h3 className="font-bold text-sm sm:text-base text-slate-900 flex items-center space-x-2">
              <CalendarDays className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{isBn ? "শিক্ষক হাজিরার তালিকা" : "Teacher Attendance Records"}</span>
            </h3>
            <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-2 py-0.5 rounded-full">
              {filteredTeachers.length} {isBn ? "জন" : "teachers"}
            </span>
          </div>

          {isAdminOrSuperAdmin && (
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder={isBn ? "শিক্ষকের নাম বা আইডি দিয়ে খুঁজুন..." : "Search teacher name or ID..."}
                value={teacherSearchTerm}
                onChange={(e) => setTeacherSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>
          )}
        </div>

        {filteredTeachers.length === 0 ? (
          <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center text-xs text-slate-400 space-y-2">
            <CalendarDays className="w-8 h-8 text-slate-300 mx-auto" />
            <p>{isBn ? "প্রদর্শনের জন্য কোনো শিক্ষক পাওয়া যায়নি।" : "No teachers found to display."}</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredTeachers.map((teacher) => {
              // Teacher Attendance Events for selectedDate
              const teacherDayEvents = selectedDateEvents.filter(e => e.teacherId === teacher.teacherId);
              const checkIn = teacherDayEvents.find(e => e.eventType === 'check_in');
              const checkOut = teacherDayEvents.find(e => e.eventType === 'check_out');

              // Check approved leave covering this date
              const approvedLeave = leaveApplications.find(
                l => (l.teacherId === teacher.teacherId || l.teacherUid === teacher.userId) &&
                     l.status === 'approved' &&
                     selectedDate >= l.startDate && selectedDate <= l.endDate
              );

              // Calculate late minutes badge (Screenshot 1: "২ মিনিট দেরিতে এসেছেন")
              let lateMinutesBadge = '';
              if (checkIn && checkIn.status === 'late') {
                const sched = schedules.find(s => s.id === checkIn.scheduleId);
                if (sched && checkIn.time) {
                  const schedMins = timeStringToMinutes(sched.startTime);
                  const checkInMins = timeStringToMinutes(checkIn.time);
                  const diff = checkInMins - schedMins;
                  if (diff > 0) {
                    lateMinutesBadge = isBn ? `${diff} মিনিট দেরিতে এসেছেন` : `${diff} min late`;
                  }
                }
                if (!lateMinutesBadge) {
                  lateMinutesBadge = isBn ? 'দেরিতে এসেছেন' : 'Late Arrival';
                }
              }

              const isHoliday = selectedDateClassification.isHoliday;
              const isMissedCheckout = checkIn && !checkOut;
              const isFocusedByNotif = focusedTeacherId === teacher.teacherId;

              return (
                <div
                  key={teacher.id}
                  id={`teacher-card-${teacher.teacherId}`}
                  className={`bg-white rounded-2xl p-4 shadow-xs transition space-y-2 scroll-mt-24 ${
                    isFocusedByNotif
                      ? 'border-2 border-blue-500 ring-4 ring-blue-300/60 bg-blue-50/20 shadow-xl'
                      : 'border border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Notification Focus Badge */}
                  {isFocusedByNotif && (
                    <div className="flex items-center justify-between pb-2 border-b border-blue-200/80 animate-fadeIn">
                      <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-amber-500 text-slate-950 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-xs animate-bounce">
                        <Bell className="w-3.5 h-3.5 fill-current" />
                        <span>{isBn ? "বিজ্ঞপ্তি নির্দেশিত রেকর্ড" : "Targeted by Notification"}</span>
                      </span>
                      <button
                        onClick={() => setFocusedTeacherId(null)}
                        className="text-[10px] text-blue-700 hover:text-blue-900 font-bold bg-blue-100 hover:bg-blue-200 px-2 py-0.5 rounded-md transition"
                      >
                        {isBn ? "মার্কিং সরান ✕" : "Clear Mark ✕"}
                      </button>
                    </div>
                  )}

                  {/* Top row: Name & Time interval (Screenshot 1) */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm sm:text-base text-slate-900 leading-snug break-words">
                        {teacher.fullName}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium">
                        {teacher.teacherId} • {teacher.designation || (isBn ? 'শিক্ষক' : 'Teacher')}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      {isHoliday ? (
                        <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200">
                          {selectedDateClassification.titleBn}
                        </span>
                      ) : approvedLeave ? (
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                          {isBn ? 'অনুমোদিত ছুটি' : 'Approved Leave'}
                        </span>
                      ) : checkIn ? (
                        <div className="text-xs sm:text-sm font-bold font-mono text-slate-900 flex items-center space-x-1.5 justify-end">
                          <span>{formatTimeToBangla(checkIn.time)}</span>
                          <span className="text-slate-400">➔</span>
                          <span>{checkOut ? formatTimeToBangla(checkOut.time) : '—'}</span>
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                          {isBn ? 'অনুপস্থিত' : 'Absent'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Badges row (Screenshot 1) */}
                  {!isHoliday && !approvedLeave && checkIn && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                      {/* Verification badge (Screenshot 1: "ফোনে যাচাই নেই" / "জিপিএস যাচাইকৃত") */}
                      {checkIn.isWithinGeofence ? (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium text-[10px]">
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                          <span>{isBn ? "জিপিএস যাচাইকৃত" : "GPS Verified"}</span>
                        </span>
                      ) : checkIn.isManualEntry ? (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-medium text-[10px]">
                          <Shield className="w-3 h-3 text-amber-600" />
                          <span>{isBn ? "অ্যাডমিন এন্ট্রি" : "Manual Entry"}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-medium text-[10px]">
                          <AlertCircle className="w-3 h-3 text-slate-500" />
                          <span>{isBn ? "ফোনে যাচাই নেই" : "GPS Unverified"}</span>
                        </span>
                      )}

                      {/* Checkout verification badge if checked out */}
                      {checkOut && (
                        checkOut.isAutoCheckout ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 border border-purple-200 font-medium text-[10px]">
                            <RotateCw className="w-3 h-3 text-purple-600" />
                            <span>{isBn ? "সিস্টেম অটো চেক-আউট" : "Auto Check-Out"}</span>
                          </span>
                        ) : checkOut.isWithinGeofence ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium text-[10px]">
                            <CheckCircle className="w-3 h-3 text-emerald-600" />
                            <span>{isBn ? "প্রস্থান জিপিএস যাচাইকৃত" : "Exit GPS Verified"}</span>
                          </span>
                        ) : null
                      )}

                      {/* Missed check-out / Still Open badge (Screenshot 1: "প্রস্থান দেননি") */}
                      {isMissedCheckout && (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-300 font-bold text-[10px]">
                          <Clock className="w-3 h-3 text-amber-600" />
                          <span>{isBn ? "প্রস্থান দেননি" : "Missed Check-Out"}</span>
                        </span>
                      )}

                      {/* Late badge (Screenshot 1: "২ মিনিট দেরিতে এসেছেন") */}
                      {lateMinutesBadge && (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 font-medium text-[10px]">
                          <Clock className="w-3 h-3 text-amber-700" />
                          <span>{lateMinutesBadge}</span>
                        </span>
                      )}

                      {/* Early leave badge */}
                      {checkOut?.status === 'early_leave' && (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-orange-100 text-orange-900 border border-orange-300 font-medium text-[10px]">
                          <LogOut className="w-3 h-3 text-orange-700" />
                          <span>{isBn ? "আগে প্রস্থান" : "Early Leave"}</span>
                        </span>
                      )}

                      {/* On time present */}
                      {checkIn.status === 'present' && !isMissedCheckout && checkOut?.status !== 'early_leave' && (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300 font-medium text-[10px]">
                          <CheckCircle className="w-3 h-3 text-emerald-700" />
                          <span>{isBn ? "সময়মতো উপস্থিতি" : "On Time"}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: TEACHER LEAVE APPLICATION MODAL (Requirement 6)                  */}
      {/* ========================================================================= */}
      {showApplyLeaveModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-scaleUp">
            <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-600 to-orange-700 text-white flex items-center justify-between gap-3">
              <div className="flex items-center space-x-2.5 min-w-0">
                <CalendarDays className="w-5 h-5 text-amber-200 shrink-0" />
                <h3 className="font-bold text-sm sm:text-base break-words">
                  {isBn ? "ছুটির আবেদন ফরম (Leave Application)" : "Apply for Leave"}
                </h3>
              </div>
              <button 
                onClick={() => setShowApplyLeaveModal(false)}
                className="text-white/80 hover:text-white text-lg font-bold shrink-0 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitLeaveApplication} className="p-4 sm:p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {isBn ? "ছুটির ধরন (Leave Type) *" : "Leave Type *"}
                </label>
                <select
                  value={leaveForm.leaveType}
                  onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value as LeaveType })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl bg-white font-medium"
                  required
                >
                  <option value="illness">{isBn ? "অসুস্থতা (Illness)" : "Illness"}</option>
                  <option value="personal">{isBn ? "ব্যক্তিগত ছুটি (Personal)" : "Personal"}</option>
                  <option value="family_emergency">{isBn ? "পারিবারিক জরুরি প্রয়োজন (Family Emergency)" : "Family Emergency"}</option>
                  <option value="medical">{isBn ? "চিকিৎসাজনিত ছুটি (Medical Treatment)" : "Medical"}</option>
                  <option value="other">{isBn ? "অন্যান্য (Other - বিস্তারিত কারণ আবশ্যক)" : "Other"}</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isBn ? "আরম্ভের তারিখ (Start Date) *" : "Start Date *"}
                  </label>
                  <input
                    type="date"
                    value={leaveForm.startDate}
                    onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-xl text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isBn ? "সমাপ্তির তারিখ (End Date) *" : "End Date *"}
                  </label>
                  <input
                    type="date"
                    value={leaveForm.endDate}
                    onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-xl text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {isBn ? "ছুটির পরিধি (Leave Scope) *" : "Scope *"}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'full_day', labelBn: 'সম্পূর্ণ দিন', labelEn: 'Full Day' },
                    { id: 'partial_day', labelBn: 'অর্ধ দিন', labelEn: 'Partial Day' },
                    { id: 'session', labelBn: 'নির্দিষ্ট সেশন', labelEn: 'Specific Session' }
                  ].map(sc => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setLeaveForm({ ...leaveForm, scope: sc.id as LeaveScope })}
                      className={`p-2 rounded-xl border text-center transition font-bold ${
                        leaveForm.scope === sc.id ? 'bg-amber-600 text-white border-amber-600' : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {isBn ? sc.labelBn : sc.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              {leaveForm.scope === 'session' && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isBn ? "নির্দিষ্ট সেশন নির্বাচন করুন:" : "Target Session:"}
                  </label>
                  <select
                    value={leaveForm.targetScheduleId}
                    onChange={(e) => setLeaveForm({ ...leaveForm, targetScheduleId: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white font-medium"
                    required
                  >
                    <option value="">{isBn ? "-- সেশন বেছে নিন --" : "-- Select Session --"}</option>
                    {applicableSchedules.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.startTime} - {s.endTime})</option>
                    ))}
                  </select>
                </div>
              )}

              {/* MANDATORY LEAVE REASON (Requirement 6) */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{isBn ? "ছুটির কারণ বিস্তারিত লিখুন (Mandatory Reason) *" : "Explain the Reason for Leave *"}</span>
                  <span className="text-[10px] text-red-600 font-bold">{isBn ? "বাধ্যতামূলক" : "Required"}</span>
                </label>
                <textarea
                  value={leaveForm.reason}
                  onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                  placeholder={isBn ? "ছুটি প্রয়োজন হওয়ার সুস্পষ্ট ও বিস্তারিত কারণ উল্লেখ করুন..." : "Explain detailed reason for leave..."}
                  rows={4}
                  className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {isBn ? "সহায়ক ডকুমেন্ট / লিঙ্ক / নোট (ঐচ্ছিক)" : "Supporting Document Link / Notes (Optional)"}
                </label>
                <input
                  type="text"
                  value={leaveForm.supportingDocUrl}
                  onChange={(e) => setLeaveForm({ ...leaveForm, supportingDocUrl: e.target.value })}
                  placeholder={isBn ? "যেমন: প্রেসক্রিপশন লিঙ্ক বা বিশেষ নোট..." : "E.g. Document drive link or note..."}
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowApplyLeaveModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
                >
                  {isBn ? "বাতিল" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? (isBn ? "দাখিল হচ্ছে..." : "Submitting...") : (isBn ? "আবেদন দাখিল করুন" : "Submit Application")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: ADMIN DIRECT LEAVE GRANT MODAL (Requirement 7)                   */}
      {/* ========================================================================= */}
      {showGrantLeaveModal && isAdminOrSuperAdmin && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-scaleUp">
            <div className="p-4 sm:p-5 bg-gradient-to-r from-purple-700 to-indigo-800 text-white flex items-center justify-between gap-3">
              <div className="flex items-center space-x-2.5 min-w-0">
                <PlusCircle className="w-5 h-5 text-purple-200 shrink-0" />
                <h3 className="font-bold text-sm sm:text-base break-words">
                  {isBn ? "শিক্ষককে সরাসরি ছুটি প্রদান (Grant Leave to Teacher)" : "Grant Leave Directly"}
                </h3>
              </div>
              <button 
                onClick={() => setShowGrantLeaveModal(false)}
                className="text-white/80 hover:text-white text-lg font-bold shrink-0 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleDirectGrantLeave} className="p-4 sm:p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {isBn ? "শিক্ষক নির্বাচন করুন (Select Teacher) *" : "Select Teacher *"}
                </label>
                <select
                  value={grantLeaveForm.teacherId}
                  onChange={(e) => setGrantLeaveForm({ ...grantLeaveForm, teacherId: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl bg-white font-medium"
                  required
                >
                  <option value="">{isBn ? "-- শিক্ষক নির্বাচন করুন --" : "-- Select Teacher --"}</option>
                  {teachersList.map(t => (
                    <option key={t.id} value={t.teacherId}>
                      {t.fullName} ({t.teacherId}) - {t.designation}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {isBn ? "ছুটির ধরন (Leave Type) *" : "Leave Type *"}
                </label>
                <select
                  value={grantLeaveForm.leaveType}
                  onChange={(e) => setGrantLeaveForm({ ...grantLeaveForm, leaveType: e.target.value as LeaveType })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl bg-white font-medium"
                  required
                >
                  <option value="personal">{isBn ? "ব্যক্তিগত ছুটি (Personal)" : "Personal"}</option>
                  <option value="illness">{isBn ? "অসুস্থতা (Illness)" : "Illness"}</option>
                  <option value="family_emergency">{isBn ? "পারিবারিক জরুরি প্রয়োজন" : "Family Emergency"}</option>
                  <option value="medical">{isBn ? "চিকিৎসাজনিত ছুটি" : "Medical Treatment"}</option>
                  <option value="other">{isBn ? "অন্যান্য (Other)" : "Other"}</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isBn ? "আরম্ভের তারিখ *" : "Start Date *"}
                  </label>
                  <input
                    type="date"
                    value={grantLeaveForm.startDate}
                    onChange={(e) => setGrantLeaveForm({ ...grantLeaveForm, startDate: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-xl text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isBn ? "সমাপ্তির তারিখ *" : "End Date *"}
                  </label>
                  <input
                    type="date"
                    value={grantLeaveForm.endDate}
                    onChange={(e) => setGrantLeaveForm({ ...grantLeaveForm, endDate: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-xl text-xs"
                    required
                  />
                </div>
              </div>

              {/* MANDATORY REASON FOR ADMIN DIRECT GRANT (Requirement 7) */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{isBn ? "ছুটি প্রদানের কারণ বিস্তারিত লিখুন (Mandatory Reason) *" : "Reason for Granting Leave *"}</span>
                  <span className="text-[10px] text-red-600 font-bold">{isBn ? "বাধ্যতামূলক" : "Required"}</span>
                </label>
                <textarea
                  value={grantLeaveForm.reason}
                  onChange={(e) => setGrantLeaveForm({ ...grantLeaveForm, reason: e.target.value })}
                  placeholder={isBn ? "শিক্ষককে ছুটি মঞ্জুর করার কারণ স্পষ্ট করে লিখুন..." : "Explain mandatory reason for granting leave..."}
                  rows={3}
                  className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {isBn ? "প্রশাসনিক মন্তব্য (ঐচ্ছিক)" : "Administrative Remarks (Optional)"}
                </label>
                <input
                  type="text"
                  value={grantLeaveForm.remarks}
                  onChange={(e) => setGrantLeaveForm({ ...grantLeaveForm, remarks: e.target.value })}
                  placeholder={isBn ? "অতিরিক্ত কোনো নির্দেশনা থাকলে লিখুন..." : "Optional approval remark..."}
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowGrantLeaveModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
                >
                  {isBn ? "বাতিল" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{submitting ? (isBn ? "সংরক্ষণ হচ্ছে..." : "Saving...") : (isBn ? "ছুটি মঞ্জুর করুন" : "Grant Leave")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: LEAVE APPROVALS REVIEW WORKFLOW (Requirement 8)                  */}
      {/* ========================================================================= */}
      {showLeaveApprovalsModal && isAdminOrSuperAdmin && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-scaleUp">
            <div className="p-5 bg-gradient-to-r from-blue-700 to-indigo-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <FileCheck className="w-5 h-5 text-blue-200" />
                <h3 className="font-bold text-base">
                  {isBn ? "শিক্ষকদের ছুটির আবেদন ও অনুমোদন পর্যালোচনা" : "Review Leave Applications"}
                </h3>
              </div>
              <button 
                onClick={() => setShowLeaveApprovalsModal(false)}
                className="text-white/80 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              {/* Filter tabs */}
              <div className="flex items-center space-x-2 border-b pb-2">
                {['all', 'pending', 'approved', 'rejected'].map(st => (
                  <button
                    key={st}
                    onClick={() => setLeaveFilterStatus(st)}
                    className={`px-3 py-1.5 rounded-lg font-bold capitalize transition ${
                      leaveFilterStatus === st ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {st} ({leaveApplications.filter(l => st === 'all' || l.status === st).length})
                  </button>
                ))}
              </div>

              {leaveApplications.filter(l => leaveFilterStatus === 'all' || l.status === leaveFilterStatus).length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  {isBn ? "কোনো ছুটির আবেদন পাওয়া যায়নি।" : "No leave applications found."}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {leaveApplications
                    .filter(l => leaveFilterStatus === 'all' || l.status === leaveFilterStatus)
                    .map(app => (
                      <div key={app.id} className="py-3.5 space-y-2 hover:bg-slate-50/50 p-2 rounded-xl transition">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center space-x-2">
                              <h4 className="font-bold text-sm text-slate-900">{app.teacherName}</h4>
                              <span className="font-mono text-[10px] text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded font-bold">
                                {app.teacherId}
                              </span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                app.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                                app.status === 'rejected' ? 'bg-rose-100 text-rose-800' :
                                'bg-amber-100 text-amber-800 animate-pulse'
                              }`}>
                                {app.status.toUpperCase()}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              <b>{app.leaveTypeName || app.leaveType}</b> • {app.startDate} থেকে {app.endDate} ({app.scope})
                            </div>
                          </div>

                          {/* Approval Actions for Pending */}
                          {app.status === 'pending' && (
                            <div className="flex items-center space-x-2">
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => handleApproveLeave(app)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs shadow-xs"
                              >
                                {isBn ? "অনুমোদন করুন" : "Approve"}
                              </button>
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => {
                                  setRejectingApp(app);
                                  setRejectionRemark('');
                                }}
                                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-lg font-bold text-xs"
                              >
                                {isBn ? "প্রত্যাখ্যান" : "Reject"}
                              </button>
                            </div>
                          )}
                        </div>

                        {/* FULL MANDATORY LEAVE REASON PRESERVED (Requirement 6, 8) */}
                        <div className="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200/80 text-[11px] text-slate-800">
                          <span className="font-bold text-amber-950 block mb-0.5">{isBn ? "ছুটির মূল কারণ:" : "Original Reason:"}</span>
                          <p className="whitespace-pre-line text-slate-700">{app.reason}</p>
                        </div>

                        {app.reviewRemarks && (
                          <div className="text-[10px] text-slate-500">
                            <b>{isBn ? "সিদ্ধান্ত মন্তব্য:" : "Review Remarks:"}</b> {app.reviewRemarks} (দ্বারা: {app.reviewedByName || app.grantedByName || 'Admin'})
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* REJECTION REMARK DIALOG */}
      {rejectingApp && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-3 animate-scaleUp">
            <h4 className="font-bold text-slate-900 text-sm">{isBn ? "প্রত্যাখ্যানের কারণ লিখুন" : "Enter Rejection Reason"}</h4>
            <p className="text-xs text-slate-500">
              {rejectingApp.teacherName}-এর আবেদন প্রত্যাখ্যানের কারণ লিখুন। শিক্ষক নোটিফিকেশনে এটি দেখতে পাবেন।
            </p>
            <textarea
              value={rejectionRemark}
              onChange={(e) => setRejectionRemark(e.target.value)}
              placeholder={isBn ? "যেমন: পরীক্ষা চলাকালীন ছুটি গ্রহণযোগ্য নয়..." : "Reason..."}
              rows={3}
              className="w-full p-2 border rounded-xl text-xs"
            />
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectingApp(null)}
                className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-bold"
              >
                {isBn ? "বাতিল" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={handleConfirmRejectLeave}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold"
              >
                {isBn ? "প্রত্যাখ্যান নিশ্চিত করুন" : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: ATTENDANCE SCHEDULES MANAGEMENT (Requirement 2 & 3)              */}
      {/* ========================================================================= */}
      {showScheduleModal && isAdminOrSuperAdmin && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-scaleUp">
            <div className="p-5 bg-gradient-to-r from-slate-900 to-blue-950 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <Layers className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base">
                  {editingSchedule 
                    ? (isBn ? "শিডিউল সম্পাদনা (Edit Schedule)" : "Edit Schedule")
                    : (isBn ? "নতুন শিডিউল ও সেশন তৈরি (Create Schedule)" : "Create Schedule")}
                </h3>
              </div>
              <button 
                onClick={() => setShowScheduleModal(false)}
                className="text-white/80 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="p-5 sm:p-6 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
              {scheduleOverlapWarning && (
                <div className="p-3 bg-amber-50 text-amber-900 border border-amber-300 rounded-xl text-xs flex items-center space-x-2 animate-fadeIn">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{scheduleOverlapWarning}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {isBn ? "শিডিউল বা সেশনের নাম (Schedule Name) *" : "Schedule Name *"}
                </label>
                <input
                  type="text"
                  value={scheduleForm.name}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, name: e.target.value })}
                  placeholder={isBn ? "যেমন: সকাল সেশন / হিফজ বিভাগ বিকেল সেশন / সান্ধ্য সেশন..." : "E.g. Morning Session / Evening Session"}
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isBn ? "সেশন শুরু (Start Time) *" : "Start Time *"}
                  </label>
                  <input
                    type="time"
                    value={scheduleForm.startTime}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-xl font-mono text-xs font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isBn ? "সেশন সমাপ্ত (End Time) *" : "End Time *"}
                  </label>
                  <input
                    type="time"
                    value={scheduleForm.endTime}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, endTime: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-xl font-mono text-xs font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isBn ? "বিলম্ব বিবেচনা গ্রেস পিরিয়ড (মিনিট)" : "Late Grace Period (Mins)"}
                  </label>
                  <input
                    type="number"
                    value={scheduleForm.graceMinutes}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, graceMinutes: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-300 rounded-xl text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isBn ? "অটো চেক-আউট অতিরিক্ত অপেক্ষা (মিনিট)" : "Auto Check-Out Waiting (Mins)"}
                  </label>
                  <input
                    type="number"
                    value={scheduleForm.autoCheckoutWaitingMinutes}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, autoCheckoutWaitingMinutes: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-300 rounded-xl text-xs"
                    required
                  />
                </div>
              </div>

              {/* Applicable Days of the Week */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  {isBn ? "সপ্তাহের কার্যদিবস নির্বাচন করুন (Applicable Days) *" : "Applicable Days *"}
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'Saturday', bn: 'শনিবার' },
                    { id: 'Sunday', bn: 'রবিবার' },
                    { id: 'Monday', bn: 'সোমবার' },
                    { id: 'Tuesday', bn: 'মঙ্গলবার' },
                    { id: 'Wednesday', bn: 'বুধবার' },
                    { id: 'Thursday', bn: 'বৃহস্পতিবার' },
                    { id: 'Friday', bn: 'শুক্রবার' },
                  ].map(day => {
                    const isChecked = scheduleForm.applicableDays.includes(day.id);
                    return (
                      <button
                        key={day.id}
                        type="button"
                        onClick={() => {
                          const updated = isChecked 
                            ? scheduleForm.applicableDays.filter(d => d !== day.id)
                            : [...scheduleForm.applicableDays, day.id];
                          setScheduleForm({ ...scheduleForm, applicableDays: updated });
                        }}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition select-none ${
                          isChecked ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {isBn ? day.bn : day.id.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* TARGET TYPE: ALL TEACHERS vs SELECTED TEACHERS (Requirement 3) */}
              <div className="space-y-2 pt-2 border-t">
                <label className="block text-xs font-bold text-slate-800">
                  {isBn ? "কাদের ওপর এই শিডিউল প্রযোজ্য হবে? (Schedule Assignment) *" : "Apply Schedule To: *"}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setScheduleForm({ ...scheduleForm, targetType: 'all' })}
                    className={`p-3 rounded-xl border text-left transition ${
                      scheduleForm.targetType === 'all' ? 'bg-blue-50 border-blue-400 font-bold text-blue-900' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{isBn ? "অপশন ক: সকল শিক্ষক" : "Option A: All Teachers"}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{isBn ? "প্রতিষ্ঠানের সকল শিক্ষককে এই সেশন প্রদান" : "Applies to all teachers"}</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScheduleForm({ ...scheduleForm, targetType: 'selected' })}
                    className={`p-3 rounded-xl border text-left transition ${
                      scheduleForm.targetType === 'selected' ? 'bg-blue-50 border-blue-400 font-bold text-blue-900' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{isBn ? "অপশন খ: নির্দিষ্ট শিক্ষক" : "Option B: Selected Teachers"}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{isBn ? "কেবলমাত্র নির্বাচিত শিক্ষকদের এই সেশন বরাদ্দ" : "Applies only to selected teachers"}</div>
                  </button>
                </div>

                {scheduleForm.targetType === 'selected' && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <span className="text-[11px] font-bold text-slate-700 block">
                      {isBn ? "যে যে শিক্ষক এই শিডিউল পাবেন তাদের সিলেক্ট করুন:" : "Select Teachers for this Schedule:"}
                    </span>
                    <div className="max-h-36 overflow-y-auto space-y-1">
                      {teachersList.map(t => {
                        const isSel = scheduleForm.assignedTeacherIds.includes(t.teacherId);
                        return (
                          <label key={t.id} className="flex items-center space-x-2 text-xs p-1 hover:bg-white rounded cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isSel}
                              onChange={() => {
                                const updated = isSel 
                                  ? scheduleForm.assignedTeacherIds.filter(id => id !== t.teacherId)
                                  : [...scheduleForm.assignedTeacherIds, t.teacherId];
                                setScheduleForm({ ...scheduleForm, assignedTeacherIds: updated });
                              }}
                              className="rounded text-blue-600"
                            />
                            <span className="font-medium text-slate-900">{t.fullName}</span>
                            <span className="font-mono text-[10px] text-slate-400">({t.teacherId})</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
                >
                  {isBn ? "বাতিল" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm disabled:opacity-50"
                >
                  {isBn ? "শিডিউল সংরক্ষণ করুন" : "Save Schedule"}
                </button>
              </div>

              {/* Existing Schedules Management List inside modal */}
              {schedules.length > 0 && (
                <div className="pt-4 border-t space-y-2">
                  <h4 className="font-bold text-slate-800 text-xs">{isBn ? "বিদ্যমান সক্রিয় শিডিউলসমূহ" : "Existing Schedules"}</h4>
                  <div className="space-y-2">
                    {schedules.map(sc => (
                      <div key={sc.id} className="p-2.5 bg-slate-50 border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 flex flex-wrap items-center gap-1.5">
                            <span className="break-words">{sc.name}</span>
                            <span className="text-[10px] bg-slate-200 px-1.5 py-0.2 rounded font-mono shrink-0">
                              {sc.startTime} - {sc.endTime}
                            </span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded shrink-0 ${
                              sc.targetType === 'all' ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'
                            }`}>
                              {sc.targetType === 'all' ? (isBn ? 'সকল শিক্ষক' : 'All') : `${sc.assignedTeacherIds?.length || 0} শিক্ষক`}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            {sc.applicableDays.join(', ')}
                          </div>
                        </div>

                        <div className="flex items-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleScheduleActive(sc)}
                            className={`px-2 py-1 text-[10px] font-bold rounded ${
                              sc.isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-300' : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {sc.isActive ? (isBn ? 'সক্রিয়' : 'Active') : (isBn ? 'নিষ্ক্রিয়' : 'Inactive')}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSchedule(sc);
                              setScheduleForm({
                                name: sc.name,
                                startTime: sc.startTime,
                                endTime: sc.endTime,
                                graceMinutes: sc.graceMinutes,
                                autoCheckoutWaitingMinutes: sc.autoCheckoutWaitingMinutes,
                                applicableDays: sc.applicableDays,
                                targetType: sc.targetType,
                                assignedTeacherIds: sc.assignedTeacherIds || []
                              });
                            }}
                            className="p-1 hover:bg-blue-50 text-blue-600 rounded"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSchedule(sc)}
                            className="p-1 hover:bg-rose-50 text-rose-600 rounded"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 5: LOCATION ACCESS & MOBILE SETTINGS GUIDE MODAL                    */}
      {/* ========================================================================= */}
      {showLocationGuideModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 my-auto animate-scaleUp">
            <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-700 to-indigo-900 text-white flex items-center justify-between gap-3">
              <div className="flex items-center space-x-2.5 min-w-0">
                <Smartphone className="w-5 h-5 text-blue-200 shrink-0" />
                <h3 className="font-bold text-sm sm:text-base break-words">
                  {isBn ? "মোবাইল ও ব্রাউজার লোকেশন সেটিংস নির্দেশিকা" : "Mobile & Browser Location Settings"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLocationGuideModal(false)}
                className="text-white/80 hover:text-white text-lg font-bold shrink-0 p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4 text-xs text-slate-700">
              {geoErrorCode === 'PERMISSION_DENIED' || permissionState === 'denied' ? (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 font-semibold">
                  {isBn
                    ? "আপনার ব্রাউজার এই ওয়েবসাইটের লোকেশন অনুমতি ব্লক করে রেখেছে। নিচের ১ ও ২ নম্বর ধাপ অনুসরণ করে চালু করুন:"
                    : "Location permission for this website is blocked. Follow Steps 1 & 2 below to allow it:"}
                </div>
              ) : (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 font-semibold">
                  {isBn
                    ? "লোকেশন চালু থাকা সত্ত্বেও সিগন্যাল না পেলে নিচের ব্রাউজার ও ফোনের সেটিংস দুটি যাচাই করুন:"
                    : "If GPS is ON but location is still not received, verify both browser and phone settings below:"}
                </div>
              )}

              {/* Step 1: Browser Site Permission */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="font-bold text-slate-900 flex items-center space-x-2 text-xs sm:text-sm">
                  <Lock className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{isBn ? "ধাপ ১: ব্রাউজারের সাইট পারমিশন (Browser)" : "Step 1: Browser Site Permission"}</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-600 leading-relaxed">
                  <li>{isBn ? "ব্রাউজারের একদম উপরে URL বারের বাম পাশে তালা (🔒) বা সেটিংস আইকনে ট্যাপ করুন।" : "Tap the Lock (🔒) or Site Settings icon on the left side of the address bar."}</li>
                  <li>{isBn ? "\"Permissions\" বা \"Site Settings\"-এ প্রবেশ করে \"Location\" চালু (Allow) করুন।" : "Open \"Permissions\" or \"Site Settings\" and set \"Location\" to Allow."}</li>
                  <li>{isBn ? "যদি \"Use precise location\" অপশন থাকে, সেটিও চালু রাখুন।" : "Enable \"Use precise location\" if available."}</li>
                </ol>
              </div>

              {/* Step 2: Mobile Phone System Settings */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="font-bold text-slate-900 flex items-center space-x-2 text-xs sm:text-sm">
                  <Settings className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{isBn ? "ধাপ ২: ফোনের সেটিংস (Mobile Settings)" : "Step 2: Mobile Phone Settings"}</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-600 leading-relaxed">
                  <li>{isBn ? "ফোনের Settings → Location চালু করুন এবং Location Accuracy / Google Location Accuracy অন করুন।" : "Open Phone Settings → Location (ON) and enable Location Accuracy."}</li>
                  <li>{isBn ? "ফোনের Settings → Apps → আপনার ব্রাউজার (যেমন Chrome / Samsung Browser) → Permissions → Location → \"Allow only while using\" এবং \"Use precise location\" চালু করুন।" : "Go to Settings → Apps → your Browser → Permissions → Location → \"Allow only while using\" & Precise."}</li>
                  <li>{isBn ? "ফোনে Battery Saver চালু থাকলে সাময়িকভাবে বন্ধ রাখুন এবং জানালার পাশে এসে চেষ্টা করুন।" : "Turn off Battery Saver if active and retry near a window if indoors."}</li>
                </ol>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-[11px] flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  {isBn
                    ? "মোবাইলের Settings থেকে অনুমতি দিয়ে এই ব্রাউজার পেজে ফিরে এলেই স্বয়ংক্রিয়ভাবে লোকেশন যুক্ত হয়ে যাবে। চাইলে নিচের বাটনেও চাপ দিতে পারেন।"
                    : "Once you return to this tab from phone Settings, location will be detected automatically—or tap the verify button below."}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowLocationGuideModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50"
                >
                  {isBn ? "বন্ধ করুন" : "Close"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    requestLocation(true);
                    setShowLocationGuideModal(false);
                  }}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center space-x-1.5 shadow-sm"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{isBn ? "সেটিংস চালু করেছি — এখন যাচাই করুন" : "Settings Enabled — Verify Now"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 6: ATTENDANCE REPORT FILTER MODAL (Screenshot 2)                    */}
      {/* ========================================================================= */}
      {showReportModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-sm sm:max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-scaleUp">
            <div className="p-5 sm:p-6 space-y-5">
              <h3 className="font-bold text-base sm:text-lg text-slate-900 text-center">
                {isBn ? "শিক্ষকের হাজিরার রিপোর্ট" : "Teacher Attendance Report"}
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBn ? "শুরু" : "Start Date"}
                  </label>
                  <input
                    type="date"
                    value={reportStartDate}
                    onChange={(e) => setReportStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 bg-slate-50 focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBn ? "শেষ" : "End Date"}
                  </label>
                  <input
                    type="date"
                    value={reportEndDate}
                    onChange={(e) => setReportEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 bg-slate-50 focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isBn ? "তালিকা সাজান" : "Sort List By"}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setReportSortBy('designation')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition border ${
                      reportSortBy === 'designation'
                        ? 'border-yellow-400 bg-yellow-50/60 text-slate-900 ring-1 ring-yellow-400'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {reportSortBy === 'designation' && '✓ '}
                    {isBn ? "পদবী অনুযায়ী" : "By Designation"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setReportSortBy('id')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition border ${
                      reportSortBy === 'id'
                        ? 'border-yellow-400 bg-yellow-50/60 text-slate-900 ring-1 ring-yellow-400'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {reportSortBy === 'id' && '✓ '}
                    {isBn ? "আইডি নম্বর অনুযায়ী" : "By Teacher ID"}
                  </button>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleGenerateReport}
                  disabled={generatingReport}
                  className="w-full py-3 bg-slate-950 hover:bg-black text-white rounded-2xl text-xs sm:text-sm font-bold shadow-md transition disabled:opacity-50 flex items-center justify-center space-x-1.5"
                >
                  {generatingReport ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin text-amber-400" />
                      <span>{isBn ? "রিপোর্ট তৈরি হচ্ছে..." : "Generating Report..."}</span>
                    </>
                  ) : (
                    <span>{isBn ? "রিপোর্ট দেখুন" : "View Report"}</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="w-full py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-2xl text-xs font-bold transition"
                >
                  {isBn ? "বন্ধ করুন" : "Close"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 7: GENERATED ATTENDANCE REPORT VIEW & PRINT MODAL                   */}
      {/* ========================================================================= */}
      {showReportResultModal && generatedReport && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 my-auto animate-scaleUp print:m-0 print:p-0 print:border-none print:shadow-none print:max-h-none print:overflow-visible">
            
            {/* Modal Header & Actions (hidden during print) */}
            <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between gap-3 sticky top-0 z-10 print:hidden">
              <div className="flex items-center space-x-2 min-w-0">
                <Printer className="w-5 h-5 text-amber-400 shrink-0" />
                <h3 className="font-bold text-sm sm:text-base break-words">
                  {isBn ? "শিক্ষক হাজিরা ও ছুটি বিবরণী প্রতিবেদন" : "Faculty Attendance & Leave Report"}
                </h3>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => handleExportExcel(generatedReport)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1 shadow-sm transition"
                  title="Excel Export"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isBn ? "এক্সেল ডাউনলোড" : "Export Excel"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold flex items-center space-x-1 shadow-sm transition"
                  title="Print A4"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{isBn ? "প্রিন্ট করুন" : "Print A4"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowReportResultModal(false)}
                  className="text-white/80 hover:text-white text-lg font-bold p-1 ml-2"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Printable Content Area */}
            <div className="p-4 sm:p-8 space-y-6 text-slate-800 print:p-4 print:space-y-4">
              
              {/* Institution Header (Official letterhead) */}
              <div className="text-center border-b-2 border-slate-900 pb-4 space-y-1">
                <h1 className="text-lg sm:text-2xl font-black text-slate-950">
                  জামিয়া মাদীনাতুন নূর ইসলামিয়া মাদরাসা
                </h1>
                <h2 className="text-xs sm:text-sm font-bold text-slate-600 uppercase tracking-wider">
                  Jamia Madinatun Nur Islamia Madrasha
                </h2>
                <p className="text-xs text-slate-500">
                  {settings.address || "মাদরাসা ক্যাম্পাস"} • ফোন: {settings.phone || "০১৭১..."}
                </p>
                <div className="pt-2">
                  <span className="inline-block px-4 py-1 rounded-full bg-slate-100 text-slate-900 font-bold text-xs sm:text-sm border border-slate-300">
                    {isBn ? "শিক্ষক হাজিরা ও প্রাতিষ্ঠানিক ছুটি প্রতিবেদন" : "Teacher Attendance & Holiday Report"}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 pt-1 flex flex-wrap items-center justify-center gap-x-4">
                  <span>
                    <b>{isBn ? "তারিখ পরিসীমা:" : "Period:"}</b> {generatedReport.startDate} {isBn ? "থেকে" : "to"} {generatedReport.endDate}
                  </span>
                  <span>
                    <b>{isBn ? "প্রতিবেদন তৈরির সময়:" : "Generated At:"}</b> {new Date().toLocaleString(isBn ? 'bn-BD' : 'en-US')}
                  </span>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 print:grid-cols-4">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <span className="block text-[11px] text-slate-500 font-bold">
                    {isBn ? "মোট কর্মদিবস" : "Working Days"}
                  </span>
                  <span className="text-base sm:text-xl font-black text-slate-900">
                    {generatedReport.totalWorkingDays} {isBn ? "দিন" : "days"}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-center">
                  <span className="block text-[11px] text-amber-800 font-bold">
                    {isBn ? "মাদরাসা বন্ধ (ছুটি)" : "Madrasa Closed"}
                  </span>
                  <span className="text-base sm:text-xl font-black text-amber-900">
                    {generatedReport.totalClosedDays} {isBn ? "দিন" : "days"}
                  </span>
                  <span className="block text-[9px] text-amber-700 mt-0.5">
                    (সাপ্তাহিক: {generatedReport.totalWeeklyHolidays}, বিশেষ: {generatedReport.totalSpecialHolidays}, অটো: {generatedReport.totalAutoHolidays})
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-center">
                  <span className="block text-[11px] text-emerald-800 font-bold">
                    {isBn ? "সামগ্রিক উপস্থিতি হার" : "Attendance Rate"}
                  </span>
                  <span className="text-base sm:text-xl font-black text-emerald-900">
                    {generatedReport.overallAttendancePercentage}%
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-200 text-center">
                  <span className="block text-[11px] text-rose-800 font-bold">
                    {isBn ? "সামগ্রিক অনুপস্থিতি হার" : "Absence Rate"}
                  </span>
                  <span className="text-base sm:text-xl font-black text-rose-900">
                    {generatedReport.overallAbsencePercentage}%
                  </span>
                </div>
              </div>

              {/* Holiday Details Breakdown Banner */}
              {generatedReport.holidayDetails.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                  <span className="font-bold text-slate-900 block">
                    {isBn ? "মাদরাসা বন্ধের কারণ ও তারিখসমূহ:" : "Holiday Reasons & Dates Breakdown:"}
                  </span>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {generatedReport.holidayDetails.slice(0, 15).map((h, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-800">
                        <b>{h.date}:</b> {h.title}
                      </span>
                    ))}
                    {generatedReport.holidayDetails.length > 15 && (
                      <span className="text-slate-400 italic">+{generatedReport.holidayDetails.length - 15} more</span>
                    )}
                  </div>
                </div>
              )}

              {/* Teachers Attendance Summary Table */}
              <div className="overflow-x-auto print:overflow-visible">
                <table className="w-full text-left text-xs border border-slate-300">
                  <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-300">
                    <tr>
                      <th className="py-2 px-2 border-r border-slate-300 text-center w-8">#</th>
                      <th className="py-2 px-2.5 border-r border-slate-300">{isBn ? "শিক্ষকের নাম" : "Teacher Name"}</th>
                      <th className="py-2 px-2 border-r border-slate-300">{isBn ? "আইডি" : "ID"}</th>
                      <th className="py-2 px-2.5 border-r border-slate-300">{isBn ? "পদবী" : "Designation"}</th>
                      <th className="py-2 px-2 text-center border-r border-slate-300">{isBn ? "উপস্থিত" : "Present"}</th>
                      <th className="py-2 px-2 text-center border-r border-slate-300 text-amber-800">{isBn ? "দেরি" : "Late"}</th>
                      <th className="py-2 px-2 text-center border-r border-slate-300 text-orange-800">{isBn ? "আগে প্রস্থান" : "Early"}</th>
                      <th className="py-2 px-2 text-center border-r border-slate-300 text-purple-800">{isBn ? "মিসড আউট" : "Missed"}</th>
                      <th className="py-2 px-2 text-center border-r border-slate-300 text-rose-800">{isBn ? "অনুপস্থিত" : "Absent"}</th>
                      <th className="py-2 px-2 text-center border-r border-slate-300 text-blue-800">{isBn ? "ছুটি" : "Leave"}</th>
                      <th className="py-2 px-2 text-center border-r border-slate-300 bg-emerald-50 text-emerald-900 font-black">{isBn ? "হাজিরা %" : "Att %"}</th>
                      <th className="py-2 px-2 text-center bg-rose-50 text-rose-900 font-black">{isBn ? "অনুপস্থিতি %" : "Abs %"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {generatedReport.teachersStats.map((ts, idx) => (
                      <tr key={ts.teacherId} className="hover:bg-slate-50/70 transition">
                        <td className="py-2 px-2 text-center border-r border-slate-200 text-slate-400 font-mono">{idx + 1}</td>
                        <td className="py-2 px-2.5 border-r border-slate-200 font-bold text-slate-900">{ts.teacherName}</td>
                        <td className="py-2 px-2 border-r border-slate-200 font-mono text-slate-700">{ts.teacherId}</td>
                        <td className="py-2 px-2.5 border-r border-slate-200 text-slate-600">{ts.designation}</td>
                        <td className="py-2 px-2 text-center border-r border-slate-200 font-bold text-emerald-700">{ts.totalPresentDays}</td>
                        <td className="py-2 px-2 text-center border-r border-slate-200 text-amber-700">{ts.lateCount}</td>
                        <td className="py-2 px-2 text-center border-r border-slate-200 text-orange-700">{ts.earlyLeaveCount}</td>
                        <td className="py-2 px-2 text-center border-r border-slate-200 text-purple-700">{ts.missedCheckoutCount}</td>
                        <td className="py-2 px-2 text-center border-r border-slate-200 font-bold text-rose-700">{ts.totalAbsentDays}</td>
                        <td className="py-2 px-2 text-center border-r border-slate-200 text-blue-700">{ts.totalLeaveDays}</td>
                        <td className="py-2 px-2 text-center border-r border-slate-200 font-bold font-mono bg-emerald-50/50 text-emerald-800">
                          {ts.attendancePercentage}%
                        </td>
                        <td className="py-2 px-2 text-center font-bold font-mono bg-rose-50/50 text-rose-800">
                          {ts.absencePercentage}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Official Signature Area (for print and records) */}
              <div className="pt-12 grid grid-cols-2 gap-8 text-center text-xs">
                <div>
                  <div className="border-t border-slate-800 pt-1 w-48 mx-auto font-bold text-slate-900">
                    {isBn ? "প্রস্তুতকারীর স্বাক্ষর" : "Prepared By"}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">{isBn ? "অফিস সহকারী / হিসাবরক্ষক" : "Office Assistant"}</p>
                </div>

                <div>
                  <div className="border-t border-slate-800 pt-1 w-48 mx-auto font-bold text-slate-900">
                    {settings.authorizedSignatoryName || (isBn ? "মুহতামিম / প্রধান শিক্ষক" : "Principal")}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {settings.authorizedSignatoryTitle || (isBn ? "মুহতামিম / অনুমোদিত অ্যাডমিন" : "Principal / Admin")}
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATION QUICK-ACTION POPUP / MODAL */}
      {activeNotificationPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-scaleUp">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5 text-amber-300 animate-bounce" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-400 text-slate-900 px-2 py-0.5 rounded-full shadow-xs">
                      {isBn ? "বিজ্ঞপ্তির মূল বিষয়বস্তু" : "Notification Notice"}
                    </span>
                    {activeNotificationPopup.createdAt && (
                      <span className="text-[11px] text-blue-100">
                        {new Date(activeNotificationPopup.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold mt-1 leading-snug">
                    {activeNotificationPopup.title}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setActiveNotificationPopup(null)}
                className="text-white/80 hover:text-white p-1 rounded-xl hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4">
              {/* Message Banner */}
              <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-2xl space-y-1.5">
                <div className="text-[11px] font-bold text-blue-900 uppercase tracking-wider flex items-center space-x-1.5">
                  <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{isBn ? "বিজ্ঞপ্তির বিবরণ:" : "Notice Details:"}</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {activeNotificationPopup.message}
                </p>
              </div>

              {/* Matched Teacher Information */}
              {effectiveTeacher && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                      {effectiveTeacher.fullName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">
                        {effectiveTeacher.fullName}
                      </h4>
                      <p className="text-xs text-slate-500">
                        <span className="font-mono font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 mr-1.5">
                          {effectiveTeacher.teacherId}
                        </span>
                        {effectiveTeacher.designation || (isBn ? 'শিক্ষক' : 'Teacher')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
                      hasActiveInterval 
                        ? 'bg-amber-100 text-amber-800 border-amber-300' 
                        : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    }`}>
                      {hasActiveInterval 
                        ? (isBn ? `সেশন খোলা (${activeOpenInterval?.checkIn.time})` : `Open (${activeOpenInterval?.checkIn.time})`)
                        : (isBn ? 'চেক-আউট সম্পন্ন' : 'Checked Out')}
                    </span>
                  </div>
                </div>
              )}

              {/* Guidance text */}
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {isBn
                  ? "সরাসরি নিচে থেকে এই শিক্ষকের জন্য চেক-আউট সম্পন্ন করতে পারেন অথবা পেজে মার্ক করা কার্ড দেখতে পারেন।"
                  : "You can complete checkout for this teacher directly below or dismiss to see the highlighted card on page."}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-2 pt-2 border-t border-slate-100">
                {activeNotificationPopup.action === 'check_out' && (
                  <button
                    onClick={async () => {
                      if (hasActiveInterval) {
                        await handleAttendance('check_out', 'final');
                        setActiveNotificationPopup(null);
                      } else {
                        setActiveNotificationPopup(null);
                        const ctrl = document.getElementById('attendance-entry-controls');
                        ctrl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }
                    }}
                    disabled={submitting || (!isAdminOrSuperAdmin && (!effectiveTeacher || !isWithinRadius))}
                    className="w-full sm:flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition flex items-center justify-center space-x-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>
                      {hasActiveInterval 
                        ? (isBn ? "এখনই চেক-আউট সম্পন্ন করুন" : "Complete Check-Out Now")
                        : (isBn ? "চেক-আউট কন্ট্রোলে যান" : "Go to Check-Out Control")}
                    </span>
                  </button>
                )}

                <button
                  onClick={() => {
                    const tid = activeNotificationPopup.teacherId;
                    setActiveNotificationPopup(null);
                    setTimeout(() => {
                      const targetCard = (tid && document.getElementById(`teacher-card-${tid}`)) || document.getElementById('attendance-entry-controls');
                      targetCard?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }, 100);
                  }}
                  className="w-full sm:w-auto py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5"
                >
                  <Eye className="w-4 h-4 text-slate-500" />
                  <span>{isBn ? "পেজে চিহ্নিত রেকর্ড দেখুন" : "View Marked Record"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
