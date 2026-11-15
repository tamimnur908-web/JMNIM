import { SpecialHoliday, AutoHolidayRecord, Teacher, TeacherAttendanceEvent, TeacherLeaveApplication, InstitutionSettings } from '../types';

export const DAY_NAMES_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAY_NAMES_BN = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
export const DAY_NAMES_SHORT_BN = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
export const MONTH_NAMES_BN = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];
export const MONTH_NAMES_SHORT_BN = [
  'জানু.', 'ফেব্রু.', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টে.', 'অক্টো.', 'নভে.', 'ডিসে.'
];

/**
 * Returns day name in English e.g. "Friday"
 */
export function getDayNameEn(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return DAY_NAMES_EN[dt.getDay()];
}

/**
 * Returns day name in Bengali e.g. "শুক্রবার"
 */
export function getDayNameBn(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return DAY_NAMES_BN[dt.getDay()];
}

/**
 * Format date like screenshot 1: "রবি, 15 নভে. 26"
 */
export function formatDisplayDateHeader(dateStr: string, isBn: boolean): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const dayIdx = dt.getDay();
  const monthIdx = dt.getMonth();
  const shortYear = String(y).slice(-2);

  if (isBn) {
    const dayName = DAY_NAMES_SHORT_BN[dayIdx];
    const monthName = MONTH_NAMES_SHORT_BN[monthIdx];
    return `${dayName}, ${d} ${monthName} ${shortYear}`;
  } else {
    const dayName = DAY_NAMES_EN[dayIdx].slice(0, 3);
    const monthName = dt.toLocaleString('en-US', { month: 'short' });
    return `${dayName}, ${d} ${monthName} '${shortYear}`;
  }
}

/**
 * Check if a date string is weekly holiday
 */
export function isWeeklyHoliday(dateStr: string, weeklyHolidays: string[] = ['Friday']): boolean {
  if (!weeklyHolidays || weeklyHolidays.length === 0) return false;
  const dayName = getDayNameEn(dateStr);
  return weeklyHolidays.some(h => h.toLowerCase() === dayName.toLowerCase());
}

/**
 * Check if a date falls inside any special holiday
 */
export function getSpecialHolidayForDate(dateStr: string, specialHolidays: SpecialHoliday[] = []): SpecialHoliday | undefined {
  return specialHolidays.find(h => {
    return dateStr >= h.startDate && dateStr <= h.endDate;
  });
}

/**
 * Check if date has a confirmed Auto Holiday record
 */
export function getAutoHolidayForDate(dateStr: string, autoHolidays: AutoHolidayRecord[] = []): AutoHolidayRecord | undefined {
  return autoHolidays.find(a => a.date === dateStr && a.status === 'confirmed');
}

export interface DateClassification {
  type: 'weekly_holiday' | 'special_holiday' | 'auto_holiday' | 'working_day';
  titleBn: string;
  titleEn: string;
  reasonBn?: string;
  reasonEn?: string;
  isHoliday: boolean;
  canBeAutoHolidayCandidate?: boolean;
}

/**
 * Classify a date based on Holiday priority:
 * 1. Weekly Holiday
 * 2. Special Holiday
 * 3. Confirmed Auto Holiday
 * 4. Working day (which may dynamically evaluate to Auto Holiday if 0 teachers check in after cutoff)
 */
export function classifyDate(
  dateStr: string,
  settings?: InstitutionSettings | null,
  specialHolidays: SpecialHoliday[] = [],
  autoHolidays: AutoHolidayRecord[] = [],
  eventsOnDate: TeacherAttendanceEvent[] = []
): DateClassification {
  // 1. Weekly Holiday check
  const weeklyHolidays = settings?.weeklyHolidays && settings.weeklyHolidays.length > 0 
    ? settings.weeklyHolidays 
    : ['Friday'];
  
  if (isWeeklyHoliday(dateStr, weeklyHolidays)) {
    const dayNameBn = getDayNameBn(dateStr);
    const dayNameEn = getDayNameEn(dateStr);
    return {
      type: 'weekly_holiday',
      titleBn: `সাপ্তাহিক ছুটি (${dayNameBn})`,
      titleEn: `Weekly Holiday (${dayNameEn})`,
      reasonBn: `মাদরাসার নির্ধারিত সাপ্তাহিক ছুটি (${dayNameBn})`,
      reasonEn: `Institutional weekly holiday (${dayNameEn})`,
      isHoliday: true
    };
  }

  // 2. Special Holiday check
  const spec = getSpecialHolidayForDate(dateStr, specialHolidays);
  if (spec) {
    return {
      type: 'special_holiday',
      titleBn: spec.name,
      titleEn: spec.name,
      reasonBn: spec.reason + (spec.description ? ` - ${spec.description}` : ''),
      reasonEn: spec.reason + (spec.description ? ` - ${spec.description}` : ''),
      isHoliday: true
    };
  }

  // 3. Stored Confirmed Auto Holiday check
  const auto = getAutoHolidayForDate(dateStr, autoHolidays);
  if (auto) {
    return {
      type: 'auto_holiday',
      titleBn: 'অটো ছুটি (Auto Holiday)',
      titleEn: 'Auto Holiday',
      reasonBn: auto.reason || 'নির্ধারিত দিনে কোনো শিক্ষক হাজিরা দেননি',
      reasonEn: 'No teacher submitted attendance on this date',
      isHoliday: true
    };
  }

  // 4. Dynamic Auto Holiday evaluation for past dates or today after cutoff
  // Rule 1: At least ONE teacher checked in => Madrasa is OPEN.
  // Rule 2: ZERO teachers checked in:
  //   - If date < today => AUTO HOLIDAY.
  //   - If date == today => check if current time > cutoff. If yes => AUTO HOLIDAY.
  const todayStr = new Date().toISOString().split('T')[0];
  const checkInEvents = eventsOnDate.filter(e => e.eventType === 'check_in');

  if (checkInEvents.length === 0) {
    const cutoffTime = settings?.attendanceCutoffTime || '12:00';
    const now = new Date();
    const nowTimeString = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    if (dateStr < todayStr || (dateStr === todayStr && nowTimeString >= cutoffTime)) {
      return {
        type: 'auto_holiday',
        titleBn: 'অটো ছুটি (Auto Holiday)',
        titleEn: 'Auto Holiday',
        reasonBn: 'নির্ধারিত দিনে কোনো শিক্ষক হাজিরা দেননি (স্বয়ংক্রিয় ছুটি)',
        reasonEn: 'No teacher submitted attendance (Auto Holiday)',
        isHoliday: true,
        canBeAutoHolidayCandidate: true
      };
    }
  }

  // Otherwise it's a Normal Working Day
  return {
    type: 'working_day',
    titleBn: 'স্বাভাবিক কর্মদিবস',
    titleEn: 'Working Day',
    isHoliday: false
  };
}

/**
 * Generate range of YYYY-MM-DD dates between start and end inclusive
 */
export function getDatesInRange(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const curr = new Date(startDate);
  const end = new Date(endDate);
  while (curr <= end) {
    dates.push(curr.toISOString().split('T')[0]);
    curr.setDate(curr.getDate() + 1);
  }
  return dates;
}

export interface TeacherAttendanceStats {
  teacherId: string;
  teacherName: string;
  designation: string;
  totalPresentDays: number;
  totalAbsentDays: number;
  totalLeaveDays: number;
  lateCount: number;
  earlyLeaveCount: number;
  missedCheckoutCount: number;
  attendancePercentage: number;
  absencePercentage: number;
  dailyRecords: Array<{
    date: string;
    dayNameBn: string;
    status: 'present' | 'absent' | 'leave' | 'weekly_holiday' | 'special_holiday' | 'auto_holiday';
    checkInTime?: string;
    checkOutTime?: string;
    isLate?: boolean;
    isEarlyLeave?: boolean;
    isMissedCheckout?: boolean;
    isGpsVerified?: boolean;
    notes?: string;
  }>;
}

export interface AttendanceReportSummary {
  startDate: string;
  endDate: string;
  totalCalendarDays: number;
  totalWeeklyHolidays: number;
  totalSpecialHolidays: number;
  totalAutoHolidays: number;
  totalClosedDays: number;
  totalWorkingDays: number;
  holidayDetails: Array<{ date: string; type: string; title: string; reason: string }>;
  overallAttendancePercentage: number;
  overallAbsencePercentage: number;
  teachersStats: TeacherAttendanceStats[];
}

/**
 * Calculates complete Attendance Report for a date range with exact percentage calculations
 */
export function calculateAttendanceReport(
  startDate: string,
  endDate: string,
  teachers: Teacher[],
  allEvents: TeacherAttendanceEvent[],
  allLeaves: TeacherLeaveApplication[] = [],
  settings?: InstitutionSettings | null,
  specialHolidays: SpecialHoliday[] = [],
  autoHolidays: AutoHolidayRecord[] = [],
  sortBy: 'designation' | 'id' = 'designation'
): AttendanceReportSummary {
  const dates = getDatesInRange(startDate, endDate);
  
  // Filter eligible teachers (exclude any non-teachers or inactive)
  const eligibleTeachers = teachers.filter(t => t.employmentStatus !== 'inactive');

  // Sort teachers
  const sortedTeachers = [...eligibleTeachers].sort((a, b) => {
    if (sortBy === 'designation') {
      const cmp = (a.designation || '').localeCompare(b.designation || '', 'bn');
      if (cmp !== 0) return cmp;
      return (a.teacherId || '').localeCompare(b.teacherId || '');
    }
    return (a.teacherId || '').localeCompare(b.teacherId || '');
  });

  let totalWeeklyHolidays = 0;
  let totalSpecialHolidays = 0;
  let totalAutoHolidays = 0;
  let totalWorkingDays = 0;
  const holidayDetails: Array<{ date: string; type: string; title: string; reason: string }> = [];

  // Pre-classify dates
  const dateClassifications = new Map<string, DateClassification>();
  for (const d of dates) {
    const eventsOnD = allEvents.filter(e => e.date === d);
    const classification = classifyDate(d, settings, specialHolidays, autoHolidays, eventsOnD);
    dateClassifications.set(d, classification);

    if (classification.isHoliday) {
      if (classification.type === 'weekly_holiday') totalWeeklyHolidays++;
      else if (classification.type === 'special_holiday') totalSpecialHolidays++;
      else if (classification.type === 'auto_holiday') totalAutoHolidays++;
      
      holidayDetails.push({
        date: d,
        type: classification.type,
        title: classification.titleBn,
        reason: classification.reasonBn || ''
      });
    } else {
      totalWorkingDays++;
    }
  }

  const totalClosedDays = totalWeeklyHolidays + totalSpecialHolidays + totalAutoHolidays;

  // Process stats for each teacher
  const teachersStats: TeacherAttendanceStats[] = sortedTeachers.map(teacher => {
    let presentDays = 0;
    let absentDays = 0;
    let leaveDays = 0;
    let lateCount = 0;
    let earlyLeaveCount = 0;
    let missedCheckoutCount = 0;

    const teacherEvents = allEvents.filter(e => e.teacherId === teacher.teacherId);
    const teacherApprovedLeaves = allLeaves.filter(
      l => (l.teacherId === teacher.teacherId || l.teacherUid === teacher.userId) && l.status === 'approved'
    );

    const dailyRecords: TeacherAttendanceStats['dailyRecords'] = [];

    for (const d of dates) {
      const dayNameBn = getDayNameBn(d);
      const classif = dateClassifications.get(d)!;

      if (classif.isHoliday) {
        dailyRecords.push({
          date: d,
          dayNameBn,
          status: classif.type as 'weekly_holiday' | 'special_holiday' | 'auto_holiday',
          notes: classif.titleBn
        });
        continue;
      }

      // Check if teacher has an approved leave covering this date
      const hasLeave = teacherApprovedLeaves.some(l => d >= l.startDate && d <= l.endDate);
      if (hasLeave) {
        leaveDays++;
        dailyRecords.push({
          date: d,
          dayNameBn,
          status: 'leave',
          notes: 'অনুমোদিত ছুটি'
        });
        continue;
      }

      // Check attendance events for this teacher on this day
      const dayEvs = teacherEvents.filter(e => e.date === d);
      const checkIn = dayEvs.find(e => e.eventType === 'check_in');
      const checkOut = dayEvs.find(e => e.eventType === 'check_out');

      if (checkIn) {
        presentDays++;
        const isLate = checkIn.status === 'late';
        if (isLate) lateCount++;

        const isEarly = checkOut?.status === 'early_leave';
        if (isEarly) earlyLeaveCount++;

        const isMissed = !checkOut || checkOut.status === 'missed_checkout' || checkIn.status === 'missed_checkout';
        if (isMissed) missedCheckoutCount++;

        dailyRecords.push({
          date: d,
          dayNameBn,
          status: 'present',
          checkInTime: checkIn.time,
          checkOutTime: checkOut?.time,
          isLate,
          isEarlyLeave: isEarly,
          isMissedCheckout: isMissed,
          isGpsVerified: checkIn.isWithinGeofence
        });
      } else {
        // Teacher did not check in on a working day
        absentDays++;
        dailyRecords.push({
          date: d,
          dayNameBn,
          status: 'absent',
          notes: 'অনুপস্থিত'
        });
      }
    }

    const attendancePercentage = totalWorkingDays > 0 ? (presentDays / totalWorkingDays) * 100 : 0;
    const absencePercentage = totalWorkingDays > 0 ? (absentDays / totalWorkingDays) * 100 : 0;

    return {
      teacherId: teacher.teacherId,
      teacherName: teacher.fullName,
      designation: teacher.designation || 'শিক্ষক',
      totalPresentDays: presentDays,
      totalAbsentDays: absentDays,
      totalLeaveDays: leaveDays,
      lateCount,
      earlyLeaveCount,
      missedCheckoutCount,
      attendancePercentage: Math.round(attendancePercentage * 10) / 10,
      absencePercentage: Math.round(absencePercentage * 10) / 10,
      dailyRecords
    };
  });

  // Calculate overall institution percentages
  const grandTotalWorkingSlots = totalWorkingDays * sortedTeachers.length;
  const grandTotalPresents = teachersStats.reduce((sum, t) => sum + t.totalPresentDays, 0);
  const grandTotalAbsents = teachersStats.reduce((sum, t) => sum + t.totalAbsentDays, 0);

  const overallAttendancePercentage = grandTotalWorkingSlots > 0 
    ? Math.round((grandTotalPresents / grandTotalWorkingSlots) * 1000) / 10 
    : 0;
  const overallAbsencePercentage = grandTotalWorkingSlots > 0 
    ? Math.round((grandTotalAbsents / grandTotalWorkingSlots) * 1000) / 10 
    : 0;

  return {
    startDate,
    endDate,
    totalCalendarDays: dates.length,
    totalWeeklyHolidays,
    totalSpecialHolidays,
    totalAutoHolidays,
    totalClosedDays,
    totalWorkingDays,
    holidayDetails,
    overallAttendancePercentage,
    overallAbsencePercentage,
    teachersStats
  };
}
