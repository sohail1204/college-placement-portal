export type Role = 'student' | 'hr' | 'admin';

export interface UserDoc {
  uid: string;
  email: string;
  role: Role;
  name?: string;
  cgpa?: number;
  branch?: string;
  graduationYear?: number;
  skills?: string[];
  resumeUrl?: string;
}

export interface StudentProfile {
  uid?: string;
  name: string;
  cgpa: number;
  branch: string;
  graduationYear: number;
  skills: string[];
  resumeUrl?: string;
}

export interface Job {
  id?: string;
  title: string;
  description: string;
  companyName: string;
  minCgpa: number;
  allowedBranches: string[];
  requiredSkills: string[];
  graduationYear: number;
}

export type ApplicationStatus =
  | 'Applied'
  | 'Shortlisted'
  | 'Rejected';

export interface Application {
  id?: string;
  jobId: string;
  studentId: string;
  status: ApplicationStatus;
  appliedAt: number;
  aiMatchScore?: number;
  strengths?: string[];
  improvementTips?: string[];
}

export interface Notification {
  id?: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: number;
  link?: string;
}