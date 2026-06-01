import React, { useEffect, useState } from 'react';
import { db } from '../firebase/config';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import type { JobPosting, StudentProfile } from '../types';
import { isEligible } from '../utils/eligibility';
import { Briefcase, CheckCircle, XCircle } from 'lucide-react';

export const JobsList: React.FC = () => {
  const { currentUser } = useAuth();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      if (currentUser) {
        const profileSnap = await getDoc(doc(db, 'students', currentUser.uid));
        if (profileSnap.exists()) setProfile(profileSnap.data() as StudentProfile);
      }
      const jobsSnap = await getDocs(collection(db, 'jobs'));
      setJobs(jobsSnap.docs.map(d => ({ id: d.id, ...d.data() } as JobPosting)));
      setLoading(false);
    };
    fetchData();
  }, [currentUser]);

  if (loading) return <div className="p-6 text-center text-gray-500">Loading jobs...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Available Jobs</h1>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2">
        {jobs.length === 0 && <p className="text-gray-500 col-span-full">No jobs available right now.</p>}
        {jobs.map(job => {
          const eligible = isEligible(profile, job);
          return (
            <div key={job.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                  <div className="h-12 w-12 bg-indigo-50 rounded-xl flex items-center justify-center">
                    <Briefcase className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{job.title}</h2>
                    <p className="text-sm font-medium text-gray-600">{job.companyName}</p>
                  </div>
                </div>
                {profile && (
                  <span className={`flex items-center px-3 py-1 rounded-full text-xs font-semibold ${eligible ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                    {eligible ? <CheckCircle className="w-3.5 h-3.5 mr-1" /> : <XCircle className="w-3.5 h-3.5 mr-1" />}
                    {eligible ? 'Eligible' : 'Not Eligible'}
                  </span>
                )}
              </div>
              <p className="mt-5 text-gray-600 text-sm line-clamp-3 leading-relaxed">{job.description}</p>
              
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="bg-gray-50 border border-gray-200 text-gray-700 px-2.5 py-1 text-xs rounded-md font-medium">Min CGPA: {job.minCgpa}</span>
                <span className="bg-gray-50 border border-gray-200 text-gray-700 px-2.5 py-1 text-xs rounded-md font-medium">Year: {job.graduationYear}</span>
                {job.allowedBranches?.length > 0 && <span className="bg-gray-50 border border-gray-200 text-gray-700 px-2.5 py-1 text-xs rounded-md font-medium">Branches: {job.allowedBranches.join(', ')}</span>}
                {job.requiredSkills?.length > 0 && <span className="bg-gray-50 border border-gray-200 text-gray-700 px-2.5 py-1 text-xs rounded-md font-medium">Skills: {job.requiredSkills.join(', ')}</span>}
              </div>
              
              <button disabled={!eligible} className={`mt-6 w-full py-2.5 rounded-lg font-medium transition-colors ${eligible ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                {eligible ? 'Apply Now' : 'Does Not Meet Criteria'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};