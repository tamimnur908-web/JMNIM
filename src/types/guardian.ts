export type GuardianRelationship = 'father' | 'mother' | 'guardian' | 'other';

export type GuardianRequestStatus = 'pending' | 'approved' | 'rejected';

export interface GuardianChildLink {
  id: string; // unique request ID
  studentId: string; // e.g. S-2024-001
  studentDocId?: string; // Firestore document ID
  studentName: string;
  className?: string;
  relationship: GuardianRelationship;
  status: GuardianRequestStatus;
  requestedAt: string;
  approvedAt?: string;
  approvedBy?: string;
  approvedByName?: string;
  rejectionReason?: string;
}

export interface GuardianProfile {
  uid: string;
  fullName: string;
  phoneNumber: string;
  email?: string;
  address?: string;
  status: 'pending' | 'active' | 'rejected' | 'disabled';
  approvedStudentIds: string[]; // List of student IDs (e.g. ["S-2024-001"]) approved by admin
  children: GuardianChildLink[];
  createdAt: string;
  updatedAt?: string;
}

export interface GuardianRegistrationRequest {
  id: string; // Document ID (usually matches request ID)
  guardianUid: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail?: string;
  studentId: string; // S-2024-001
  studentName: string;
  studentDocId?: string;
  studentClass?: string;
  relationship: GuardianRelationship;
  status: GuardianRequestStatus;
  requestedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewedByName?: string;
  reviewRemarks?: string;
  createdAt: string;
}
