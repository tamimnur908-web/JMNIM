export type TeacherApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface TeacherApplication {
  id: string; // Firestore doc ID
  fullName: string;
  phone: string;
  email?: string;
  presentAddress: string;
  qualification: string;
  department: string; // e.g. "হিফজ", "কিতাব", "নূরানী", "আরবি/বাংলা"
  experienceYears: string;
  previousInstitution?: string;
  introduction?: string;
  cvUrl?: string;
  documentsUrl?: string;
  status: TeacherApplicationStatus;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewedByName?: string;
  reviewNotes?: string;
  createdAt: string;
}
