import type { StudentProfile, JobPosting } from '../types';

export const isEligible = (student: StudentProfile | null | undefined, job: JobPosting): boolean => {
  if (!student) return false;
  
  if (student.cgpa < job.minCgpa) return false;
  
  if (job.graduationYear && student.graduationYear !== job.graduationYear) return false;
  
  if (job.allowedBranches && job.allowedBranches.length > 0) {
    const isBranchAllowed = job.allowedBranches.some(
      b => student.branch?.toLowerCase().includes(b.toLowerCase())
    );
    if (!isBranchAllowed) return false;
  }
  
  if (job.requiredSkills && job.requiredSkills.length > 0) {
    const studentSkills = (student.skills || []).map(s => s.toLowerCase().trim());
    const hasRequiredSkills = job.requiredSkills.every(reqSkill => 
      studentSkills.includes(reqSkill.toLowerCase().trim())
    );
    if (!hasRequiredSkills) return false;
  }

  return true;
};