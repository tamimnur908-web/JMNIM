import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  addDoc, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { TeacherApplication, NotificationItem } from '../types';

/**
 * Submit a new teacher application from the public website
 */
export async function submitTeacherApplication(data: Omit<TeacherApplication, 'id' | 'status' | 'submittedAt' | 'createdAt'>): Promise<{ id: string }> {
  const now = new Date().toISOString();
  const appRef = doc(collection(db, 'teacher_applications'));
  
  const application: TeacherApplication = {
    id: appRef.id,
    ...data,
    status: 'pending',
    submittedAt: now,
    createdAt: now,
  };

  await setDoc(appRef, application);

  // Notify Admin/Principal
  try {
    const notif: Omit<NotificationItem, 'id'> = {
      title: 'নতুন শিক্ষক পদের চাকরির আবেদন',
      message: `${data.fullName} (${data.phone}) - বিষয়/বিভাগ: ${data.department}, অভিজ্ঞতা: ${data.experienceYears}। শিক্ষক পদের জন্য আবেদন করেছেন।`,
      type: 'user_registration',
      read: false,
      targetRole: ['admin', 'principal'],
      applicantName: data.fullName,
      createdAt: now,
    };
    await addDoc(collection(db, 'notifications'), notif);
  } catch (err) {
    console.warn("Could not notify admin of teacher application:", err);
  }

  return { id: appRef.id };
}

/**
 * Fetch all teacher applications for Admin
 */
export async function getTeacherApplications(): Promise<TeacherApplication[]> {
  try {
    const snap = await getDocs(collection(db, 'teacher_applications'));
    const list: TeacherApplication[] = [];
    snap.forEach((d) => {
      list.push({ id: d.id, ...d.data() } as TeacherApplication);
    });
    list.sort((a, b) => (b.submittedAt > a.submittedAt ? 1 : -1));
    return list;
  } catch (err) {
    console.error("Error fetching teacher applications:", err);
    return [];
  }
}

/**
 * Review teacher application (Approve / Reject)
 */
export async function reviewTeacherApplication(params: {
  applicationId: string;
  status: 'approved' | 'rejected';
  adminUid: string;
  adminName: string;
  notes?: string;
}): Promise<void> {
  const appRef = doc(db, 'teacher_applications', params.applicationId);
  const now = new Date().toISOString();

  await updateDoc(appRef, {
    status: params.status,
    reviewedAt: now,
    reviewedBy: params.adminUid,
    reviewedByName: params.adminName,
    reviewNotes: params.notes || (params.status === 'approved' ? 'অনুমোদিত (Approved)' : 'প্রত্যাখ্যাত (Rejected)'),
  });
}
