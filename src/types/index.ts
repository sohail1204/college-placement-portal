export type Role = 'student' | 'hr' | 'admin';

export interface UserDoc {
  uid: string;
  email: string;
  role: Role;
}

export interface StudentProfile {
  uid: string;
  name: string;
  cgpa: number;
  branch: string;
  skills: string[];
  resumeUrl?: string;
  graduationYear: number;
}

export interface JobPosting {
  id?: string;
  companyId: string;
  companyName: string;
  title: string;
  description: string;
  minCgpa: number;
  allowedBranches: string[];
  requiredSkills: string[];
  graduationYear: number;
  createdAt: number;
}

export interface Application {
  id?: string;
  jobId: string;
  studentId: string;
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
  appliedAt: number;
}