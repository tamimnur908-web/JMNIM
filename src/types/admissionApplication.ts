export interface PublicAdmissionApplication {
  id: string;
  trackingNumber: string;
  studentName: string;
  dateOfBirth?: string;
  fatherName: string;
  motherName?: string;
  guardianPhone: string;
  presentAddress: string;
  desiredDepartment: string; // নূরানী, নাজেরা, হিফজ, কিতাব, দাওরায়ে হাদিস, জাতীয় শিক্ষাক্রম
  previousInstitution?: string;
  additionalNotes?: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewedByName?: string;
  reviewNotes?: string;
}
