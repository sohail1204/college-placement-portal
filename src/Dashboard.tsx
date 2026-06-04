import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase/config';
import type { Application, ApplicationStatus, Job } from './types';

export const Dashboard: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<Record<string, Job>>({});

  useEffect(() => {
    const fetchData = async () => {
      const appsSnapshot = await getDocs(collection(db, 'applications'));
      setApplications(appsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application)));
      const jobsSnapshot = await getDocs(collection(db, 'jobs'));
      const jobsMap: Record<string, Job> = {};
      jobsSnapshot.docs.forEach(doc => { jobsMap[doc.id] = { id: doc.id, ...doc.data() } as Job; });
      setJobs(jobsMap);
    };
    fetchData();
  }, []);

  const handleStatusUpdate = async (appId: string, status: ApplicationStatus) => {
    await updateDoc(doc(db, 'applications', appId), { status });
    setApplications(apps => apps.map(app => app.id === appId ? { ...app, status } : app));
  };

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">TPO Dashboard - Applications</h2>
      <div className="space-y-4">
        {applications.map(app => (
          <div key={app.id} className="border border-gray-200 p-5 rounded shadow-sm bg-white flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <h3 className="font-semibold text-lg text-gray-800">Student ID: {app.studentId}</h3>
              <p className="text-gray-600 mt-1">Job Applied: <span className="font-medium">{jobs[app.jobId]?.title || 'Unknown Job'}</span> at {jobs[app.jobId]?.companyName || 'Unknown Company'}</p>
              <p className="text-sm mt-2">Status: <span className={`font-semibold ${app.status === 'Applied' ? 'text-blue-600' : app.status === 'Shortlisted' ? 'text-green-600' : 'text-red-600'}`}>{app.status}</span></p>
            </div>
            <div className="space-x-2 flex shrink-0">
              <button onClick={() => handleStatusUpdate(app.id!, 'Shortlisted')} className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition text-sm shadow-sm font-medium">Shortlist</button>
              <button onClick={() => handleStatusUpdate(app.id!, 'Rejected')} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition text-sm shadow-sm font-medium">Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};