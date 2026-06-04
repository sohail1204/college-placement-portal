import type { StudentProfile, Job } from '../types';

export const isEligible = (student: StudentProfile | null | undefined, job: Job): boolean => {
  if (!student) return false;

  // ← Force number comparison
  const studentCgpa = parseFloat(String(student.cgpa || 0));
  const jobMinCgpa = parseFloat(String(job.minCgpa || 0));
  if (studentCgpa < jobMinCgpa) return false;

  // ← Only check year if job has it set
  if (job.graduationYear && job.graduationYear !== 0) {
    const studentYear = parseInt(String(student.graduationYear || 0));
    const jobYear = parseInt(String(job.graduationYear || 0));
    if (studentYear !== jobYear) return false;
  }

  if (job.allowedBranches && job.allowedBranches.length > 0) {
    const isBranchAllowed = job.allowedBranches.some(
      (b: string) => student.branch?.toLowerCase().trim().includes(b.toLowerCase().trim())
    );
    if (!isBranchAllowed) return false;
  }

  if (job.requiredSkills && job.requiredSkills.length > 0) {
    const studentSkills = (student.skills || []).map((s: string) => s.toLowerCase().trim());
    const hasRequiredSkills = job.requiredSkills.every((reqSkill: string) =>
      studentSkills.includes(reqSkill.toLowerCase().trim())
    );
    if (!hasRequiredSkills) return false;
  }

  return true;
};