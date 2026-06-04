import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, query, where } from 'firebase/firestore';
import { db } from './firebase/config';
import { useAuth } from './context/AuthContext';
import type { Job, Application } from './types';

export const JobBoard: React.FC = () => {
  const { currentUser } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => {
    const fetchJobsAndApplications = async () => {
      const jobsSnapshot = await getDocs(collection(db, 'jobs'));
      setJobs(jobsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job)));

      if (currentUser) {
        const appsQuery = query(collection(db, 'applications'), where('studentId', '==', currentUser.uid));
        const appsSnapshot = await getDocs(appsQuery);
        setApplications(appsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application)));
      }
    };
    fetchJobsAndApplications();
  }, [currentUser]);

  const handleApply = async (jobId: string) => {
    if (!currentUser) return;
    const newApp: Application = { jobId, studentId: currentUser.uid, status: 'Applied', appliedAt: Date.now() };
    await addDoc(collection(db, 'applications'), newApp);
    setApplications([...applications, newApp]);
  };

  const getApplicationStatus = (jobId: string) => applications.find(a => a.jobId === jobId)?.status || null;

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Job Board</h2>
      <div className="grid gap-6 md:grid-cols-2">
        {jobs.map(job => {
          const status = getApplicationStatus(job.id!);
          return (
            <div key={job.id} className="border border-gray-200 p-5 rounded-lg shadow-sm bg-white flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-800">{job.title}</h3>
                <p className="font-semibold text-blue-600">{job.companyName}</p>
                <p className="text-sm mt-3 text-gray-600 line-clamp-3">{job.description}</p>
                <div className="mt-4 text-sm bg-gray-50 p-2 rounded">
                  <span className="font-semibold">Eligibility:</span> CGPA &ge; {job.minCgpa} | Branches: {job.allowedBranches.join(', ')}
                </div>
              </div>
              <div className="mt-5">
                {status ? <span className={`px-3 py-1.5 rounded-full text-white text-sm font-medium ${status === 'Applied' ? 'bg-blue-500' : status === 'Shortlisted' ? 'bg-green-500' : 'bg-red-500'}`}>Status: {status}</span> : <button onClick={() => handleApply(job.id!)} className="bg-indigo-600 text-white px-5 py-2 rounded shadow hover:bg-indigo-700 transition w-full md:w-auto">Apply Now</button>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};