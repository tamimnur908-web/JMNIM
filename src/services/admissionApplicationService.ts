import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  addDoc, 
  query, 
  where 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { PublicAdmissionApplication } from '../types/admissionApplication';
import { NotificationItem } from '../types';

export async function submitAdmissionApplication(
  data: Omit<PublicAdmissionApplication, 'id' | 'trackingNumber' | 'status' | 'submittedAt' | 'createdAt'>
): Promise<{ id: string; trackingNumber: string }> {
  const now = new Date().toISOString();
  const appRef = doc(collection(db, 'admission_applications'));
  
  // Generate random 4-digit tracking number
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const trackingNumber = `JMNIM-ADM-${randNum}`;

  const application: PublicAdmissionApplication = {
    id: appRef.id,
    trackingNumber,
    ...data,
    status: 'pending',
    submittedAt: now,
    createdAt: now,
  };

  await setDoc(appRef, application);

  // Notify Admin/Principal in ERP
  try {
    const notif: Omit<NotificationItem, 'id'> = {
      title: 'নতুন অনলাইন ভর্তি আবেদন',
      message: `${data.studentName} (অভিভাবক: ${data.guardianPhone}) - বিভাগ: ${data.desiredDepartment}। ট্র্যাকিং নং: ${trackingNumber}`,
      type: 'user_registration',
      read: false,
      targetRole: ['admin', 'principal'],
      applicantName: data.studentName,
      createdAt: now,
    };
    await addDoc(collection(db, 'notifications'), notif);
  } catch (err) {
    console.warn("Could not notify admin of admission application:", err);
  }

  return { id: appRef.id, trackingNumber };
}

export async function getAdmissionApplicationByTracking(trackingNumber: string): Promise<PublicAdmissionApplication | null> {
  try {
    const q = query(
      collection(db, 'admission_applications'), 
      where('trackingNumber', '==', trackingNumber.trim().toUpperCase())
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return { id: snap.docs[0].id, ...snap.docs[0].data() } as PublicAdmissionApplication;
  } catch (err) {
    console.error("Error looking up admission application:", err);
    return null;
  }
}
