import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  arrayUnion 
} from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import { 
  GuardianProfile, 
  GuardianChildLink, 
  GuardianRegistrationRequest, 
  GuardianRelationship,
  Student,
  StudentDailyAttendance,
  FeePayment,
  ExamMark,
  ClassRoutine,
  Notice,
  NotificationItem
} from '../types';
import { phoneToInternalAuthEmail, normalizePhoneNumber } from '../context/AuthContext';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';

/**
 * Register a new Guardian account with initial child linking request.
 */
export async function registerGuardian(params: {
  fullName: string;
  phoneNumber: string;
  email?: string;
  password: string;
  studentName: string;
  studentId: string;
  relationship: GuardianRelationship;
}): Promise<{ uid: string }> {
  const normPhone = normalizePhoneNumber(params.phoneNumber);
  const authEmail = params.email && params.email.trim() !== ''
    ? params.email.trim().toLowerCase()
    : phoneToInternalAuthEmail(normPhone);

  // 1. Create Firebase Auth user
  const userCredential = await createUserWithEmailAndPassword(auth, authEmail, params.password);
  const user = userCredential.user;

  await updateProfile(user, { displayName: params.fullName });

  // 2. Look up student if exists in 'students' collection by studentId
  let studentDocId: string | undefined;
  let studentClass: string | undefined;
  try {
    const sQuery = query(collection(db, 'students'), where('studentId', '==', params.studentId.trim()));
    const sSnap = await getDocs(sQuery);
    if (!sSnap.empty) {
      studentDocId = sSnap.docs[0].id;
      const sData = sSnap.docs[0].data() as Student;
      studentClass = sData.className;
    }
  } catch (err) {
    console.warn("Could not pre-fetch student doc:", err);
  }

  const now = new Date().toISOString();
  const requestId = `${user.uid}_${Date.now()}`;

  const childLink: GuardianChildLink = {
    id: requestId,
    studentId: params.studentId.trim(),
    studentDocId: studentDocId,
    studentName: params.studentName.trim(),
    className: studentClass,
    relationship: params.relationship,
    status: 'pending',
    requestedAt: now,
  };

  // 3. Create Guardian user profile in 'users' collection
  const guardianProfile: GuardianProfile = {
    uid: user.uid,
    fullName: params.fullName.trim(),
    phoneNumber: normPhone,
    email: params.email ? params.email.trim() : undefined,
    status: 'pending',
    approvedStudentIds: [],
    children: [childLink],
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    displayName: params.fullName.trim(),
    phoneNumber: normPhone,
    email: params.email ? params.email.trim() : undefined,
    role: 'guardian',
    status: 'pending',
    approvalStatus: 'pending',
    accountStatus: 'pending_approval',
    approvedStudentIds: [],
    children: [childLink],
    registrationMethod: params.email ? 'email' : 'phone',
    createdAt: now,
    updatedAt: now,
  });

  // 4. Create formal request document in 'guardian_requests'
  const regReq: GuardianRegistrationRequest = {
    id: requestId,
    guardianUid: user.uid,
    guardianName: params.fullName.trim(),
    guardianPhone: normPhone,
    guardianEmail: params.email ? params.email.trim() : undefined,
    studentId: params.studentId.trim(),
    studentName: params.studentName.trim(),
    studentDocId: studentDocId,
    studentClass: studentClass,
    relationship: params.relationship,
    status: 'pending',
    requestedAt: now,
    createdAt: now,
  };

  await setDoc(doc(db, 'guardian_requests', requestId), regReq);

  // 5. Send Notification to Admins
  try {
    const notif: Omit<NotificationItem, 'id'> = {
      title: 'নতুন অভিভাবক রেজিস্ট্রেশন ও শিক্ষার্থী লিঙ্ক আবেদন',
      message: `${params.fullName} (${normPhone}) শিক্ষার্থী ${params.studentName} (ID: ${params.studentId}) এর জন্য অভিভাবক হিসেবে আবেদনের অনুরোধ করেছেন।`,
      type: 'user_registration',
      read: false,
      targetRole: ['admin', 'principal'],
      applicantUid: user.uid,
      applicantName: params.fullName,
      createdAt: now,
    };
    await addDoc(collection(db, 'notifications'), notif);
  } catch (err) {
    console.warn("Could not send admin notification:", err);
  }

  return { uid: user.uid };
}

/**
 * Guardian requests to link another child to their existing account.
 */
export async function requestLinkAnotherChild(params: {
  guardianUid: string;
  guardianName: string;
  guardianPhone: string;
  studentName: string;
  studentId: string;
  relationship: GuardianRelationship;
}): Promise<void> {
  const now = new Date().toISOString();
  const requestId = `${params.guardianUid}_${Date.now()}`;

  let studentDocId: string | undefined;
  let studentClass: string | undefined;
  try {
    const sQuery = query(collection(db, 'students'), where('studentId', '==', params.studentId.trim()));
    const sSnap = await getDocs(sQuery);
    if (!sSnap.empty) {
      studentDocId = sSnap.docs[0].id;
      const sData = sSnap.docs[0].data() as Student;
      studentClass = sData.className;
    }
  } catch (err) {
    console.warn("Could not pre-fetch student doc:", err);
  }

  const childLink: GuardianChildLink = {
    id: requestId,
    studentId: params.studentId.trim(),
    studentDocId: studentDocId,
    studentName: params.studentName.trim(),
    className: studentClass,
    relationship: params.relationship,
    status: 'pending',
    requestedAt: now,
  };

  // Add to Guardian user doc's children array
  const userRef = doc(db, 'users', params.guardianUid);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists()) {
    const currentChildren: GuardianChildLink[] = userSnap.data().children || [];
    await updateDoc(userRef, {
      children: [...currentChildren, childLink],
      updatedAt: now,
    });
  }

  // Create document in 'guardian_requests'
  const regReq: GuardianRegistrationRequest = {
    id: requestId,
    guardianUid: params.guardianUid,
    guardianName: params.guardianName,
    guardianPhone: params.guardianPhone,
    studentId: params.studentId.trim(),
    studentName: params.studentName.trim(),
    studentDocId: studentDocId,
    studentClass: studentClass,
    relationship: params.relationship,
    status: 'pending',
    requestedAt: now,
    createdAt: now,
  };

  await setDoc(doc(db, 'guardian_requests', requestId), regReq);

  // Send Admin Notification
  try {
    await addDoc(collection(db, 'notifications'), {
      title: 'নতুন শিক্ষার্থী লিঙ্ক আবেদন (অভিভাবক)',
      message: `${params.guardianName} তার অ্যাকাউন্টে আরও একজন শিক্ষার্থী (${params.studentName}, ID: ${params.studentId}) লিঙ্ক করার অনুরোধ জানিয়েছেন।`,
      type: 'user_registration',
      read: false,
      targetRole: ['admin', 'principal'],
      applicantUid: params.guardianUid,
      applicantName: params.guardianName,
      createdAt: now,
    });
  } catch (err) {
    console.warn("Could not send admin notification:", err);
  }
}

/**
 * Fetch all guardian registration & child link requests for Admin
 */
export async function getGuardianRequests(): Promise<GuardianRegistrationRequest[]> {
  try {
    const snap = await getDocs(collection(db, 'guardian_requests'));
    const list: GuardianRegistrationRequest[] = [];
    snap.forEach((d) => {
      list.push({ id: d.id, ...d.data() } as GuardianRegistrationRequest);
    });
    // Sort descending by requestedAt
    list.sort((a, b) => (b.requestedAt > a.requestedAt ? 1 : -1));
    return list;
  } catch (err) {
    console.error("Error fetching guardian requests:", err);
    return [];
  }
}

/**
 * Admin approves a Guardian child link request
 */
export async function approveGuardianRequest(params: {
  requestId: string;
  adminUid: string;
  adminName: string;
  remarks?: string;
}): Promise<void> {
  const reqRef = doc(db, 'guardian_requests', params.requestId);
  const reqSnap = await getDoc(reqRef);
  if (!reqSnap.exists()) throw new Error('আবেদনটি পাওয়া যায়নি (Request not found)');

  const reqData = reqSnap.data() as GuardianRegistrationRequest;
  const now = new Date().toISOString();

  // 1. Update guardian_requests doc
  await updateDoc(reqRef, {
    status: 'approved',
    reviewedAt: now,
    reviewedBy: params.adminUid,
    reviewedByName: params.adminName,
    reviewRemarks: params.remarks || 'অনুমোদিত (Approved)',
  });

  // 2. Update Guardian's user doc
  const userRef = doc(db, 'users', reqData.guardianUid);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists()) {
    const uData = userSnap.data();
    const children: GuardianChildLink[] = (uData.children || []).map((ch: GuardianChildLink) => {
      if (ch.id === params.requestId || ch.studentId === reqData.studentId) {
        return {
          ...ch,
          status: 'approved',
          approvedAt: now,
          approvedBy: params.adminUid,
          approvedByName: params.adminName,
        };
      }
      return ch;
    });

    const approvedStudentIds = new Set<string>(uData.approvedStudentIds || []);
    approvedStudentIds.add(reqData.studentId);

    await updateDoc(userRef, {
      status: 'active',
      approvalStatus: 'approved',
      accountStatus: 'active',
      children: children,
      approvedStudentIds: Array.from(approvedStudentIds),
      updatedAt: now,
    });
  }

  // 3. Link guardianUid to Student document if student exists
  try {
    const sQuery = query(collection(db, 'students'), where('studentId', '==', reqData.studentId));
    const sSnap = await getDocs(sQuery);
    if (!sSnap.empty) {
      const sDoc = sSnap.docs[0];
      await updateDoc(doc(db, 'students', sDoc.id), {
        guardianUids: arrayUnion(reqData.guardianUid),
      });
    }
  } catch (err) {
    console.warn("Could not update student doc with guardianUid:", err);
  }

  // 4. Send Notification to Guardian
  try {
    await addDoc(collection(db, 'notifications'), {
      title: 'অভিভাবক লিঙ্ক অনুমোদন সম্পন্ন',
      message: `আপনার শিক্ষার্থী ${reqData.studentName} (ID: ${reqData.studentId}) এর প্রোফাইল লিঙ্ক আবেদনটি অ্যাডমিন কর্তৃক অনুমোদিত হয়েছে।`,
      type: 'account_approval',
      read: false,
      targetUid: reqData.guardianUid,
      createdAt: now,
    });
  } catch (err) {
    console.warn("Could not notify guardian:", err);
  }
}

/**
 * Admin rejects a Guardian child link request
 */
export async function rejectGuardianRequest(params: {
  requestId: string;
  adminUid: string;
  adminName: string;
  reason: string;
}): Promise<void> {
  const reqRef = doc(db, 'guardian_requests', params.requestId);
  const reqSnap = await getDoc(reqRef);
  if (!reqSnap.exists()) throw new Error('আবেদনটি পাওয়া যায়নি (Request not found)');

  const reqData = reqSnap.data() as GuardianRegistrationRequest;
  const now = new Date().toISOString();

  // 1. Update guardian_requests doc
  await updateDoc(reqRef, {
    status: 'rejected',
    reviewedAt: now,
    reviewedBy: params.adminUid,
    reviewedByName: params.adminName,
    reviewRemarks: params.reason,
  });

  // 2. Update Guardian's user doc
  const userRef = doc(db, 'users', reqData.guardianUid);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists()) {
    const uData = userSnap.data();
    const children: GuardianChildLink[] = (uData.children || []).map((ch: GuardianChildLink) => {
      if (ch.id === params.requestId || ch.studentId === reqData.studentId) {
        return {
          ...ch,
          status: 'rejected',
          rejectionReason: params.reason,
        };
      }
      return ch;
    });

    const hasAnyApproved = children.some((c) => c.status === 'approved');

    await updateDoc(userRef, {
      status: hasAnyApproved ? 'active' : 'pending',
      children: children,
      updatedAt: now,
    });
  }

  // 3. Send Notification to Guardian
  try {
    await addDoc(collection(db, 'notifications'), {
      title: 'অভিভাবক লিঙ্ক আবেদন প্রত্যাখ্যান',
      message: `আপনার শিক্ষার্থী ${reqData.studentName} (ID: ${reqData.studentId}) এর লিঙ্ক আবেদনটি প্রত্যাখ্যান করা হয়েছে। কারণ: ${params.reason}`,
      type: 'approval_result',
      read: false,
      targetUid: reqData.guardianUid,
      createdAt: now,
    });
  } catch (err) {
    console.warn("Could not notify guardian:", err);
  }
}

/**
 * Fetch Real ERP Student Data for Guardian Dashboard
 */
export async function fetchStudentPortalData(studentId: string): Promise<{
  student: Student | null;
  attendanceRecords: { date: string; status: string; remarks?: string }[];
  feePayments: FeePayment[];
  examMarks: ExamMark[];
  routines: ClassRoutine[];
  notices: Notice[];
}> {
  // 1. Fetch Student profile
  let student: Student | null = null;
  try {
    const sQuery = query(collection(db, 'students'), where('studentId', '==', studentId));
    const sSnap = await getDocs(sQuery);
    if (!sSnap.empty) {
      student = { id: sSnap.docs[0].id, ...sSnap.docs[0].data() } as Student;
    }
  } catch (err) {
    console.error("Error fetching student profile:", err);
  }

  // 2. Fetch Student Attendance records from student_attendance
  const attendanceRecords: { date: string; status: string; remarks?: string }[] = [];
  try {
    const attSnap = await getDocs(collection(db, 'student_attendance'));
    attSnap.forEach((d) => {
      const att = d.data() as StudentDailyAttendance;
      if (att.records && Array.isArray(att.records)) {
        const found = att.records.find((r) => r.studentId === studentId);
        if (found) {
          attendanceRecords.push({
            date: att.date,
            status: found.status,
            remarks: found.remarks,
          });
        }
      }
    });
    attendanceRecords.sort((a, b) => (b.date > a.date ? 1 : -1));
  } catch (err) {
    console.error("Error fetching student attendance:", err);
  }

  // 3. Fetch Fee Payments
  const feePayments: FeePayment[] = [];
  try {
    const feeQuery = query(collection(db, 'fee_payments'), where('studentId', '==', studentId));
    const feeSnap = await getDocs(feeQuery);
    feeSnap.forEach((d) => {
      feePayments.push({ id: d.id, ...d.data() } as FeePayment);
    });
    feePayments.sort((a, b) => (b.paymentDate > a.paymentDate ? 1 : -1));
  } catch (err) {
    console.error("Error fetching fee payments:", err);
  }

  // 4. Fetch Exam Marks
  const examMarks: ExamMark[] = [];
  try {
    const examQuery = query(collection(db, 'exam_marks'), where('studentId', '==', studentId));
    const examSnap = await getDocs(examQuery);
    examSnap.forEach((d) => {
      examMarks.push({ id: d.id, ...d.data() } as ExamMark);
    });
  } catch (err) {
    console.error("Error fetching exam marks:", err);
  }

  // 5. Fetch Class Routines (if classId is known)
  const routines: ClassRoutine[] = [];
  try {
    if (student?.classId) {
      const rQuery = query(collection(db, 'class_routines'), where('classId', '==', student.classId));
      const rSnap = await getDocs(rQuery);
      rSnap.forEach((d) => {
        routines.push({ id: d.id, ...d.data() } as ClassRoutine);
      });
    }
  } catch (err) {
    console.error("Error fetching routines:", err);
  }

  // 6. Fetch Notices (targetRole 'all' or 'students')
  const notices: Notice[] = [];
  try {
    const nSnap = await getDocs(collection(db, 'notices'));
    nSnap.forEach((d) => {
      const n = { id: d.id, ...d.data() } as Notice;
      if (n.targetRole === 'all' || n.targetRole === 'students') {
        notices.push(n);
      }
    });
    notices.sort((a, b) => (b.publishDate > a.publishDate ? 1 : -1));
  } catch (err) {
    console.error("Error fetching notices:", err);
  }

  return {
    student,
    attendanceRecords,
    feePayments,
    examMarks,
    routines,
    notices,
  };
}
