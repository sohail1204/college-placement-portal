import React, { useEffect, useState } from 'react';
import { db } from '../firebase/config';
import { collection, getDocs, doc, getDoc, addDoc, deleteDoc, query, where } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import type { Job, StudentProfile, Application } from '../types';
import { isEligible } from '../utils/eligibility';
import { createNotification, notifyAllAdmins, notifyAllHR } from '../utils/notifications';
import { Briefcase, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

export const JobsList: React.FC = () => {
  const { currentUser, userRole } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [myApplications, setMyApplications] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);
  // ← refresh counter to force re-fetch
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        if (currentUser && userRole === "student") {
          // ← Always fetch fresh profile from Firestore
          const profileSnap = await getDoc(doc(db, "users", currentUser.uid));
          if (profileSnap.exists()) {
            const data = profileSnap.data() as StudentProfile;
            // ← Force numbers in case anything came back as string
            setProfile({
              ...data,
              cgpa: parseFloat(String(data.cgpa || 0)),
              graduationYear: parseInt(String(data.graduationYear || new Date().getFullYear())),
            });
          }

          const appsQuery = query(
            collection(db, "applications"),
            where("studentId", "==", currentUser.uid)
          );
          const appsSnap = await getDocs(appsQuery);
          const appliedMap = new Map<string, string>();
          appsSnap.docs.forEach(d => {
            appliedMap.set((d.data() as Application).jobId, d.id);
          });
          setMyApplications(appliedMap);
        }

        const jobsSnap = await getDocs(collection(db, "jobs"));
        const jobsData = jobsSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as Job[];
        setJobs(jobsData);
      } catch (error) {
        console.error("Jobs Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [currentUser, userRole, refreshKey]); // ← refreshKey triggers re-fetch

  const handleApply = async (jobId: string) => {
    if (!currentUser || userRole !== 'student') return;
    try {
      const newApp: Application = {
        jobId,
        studentId: currentUser.uid,
        status: 'Applied',
        appliedAt: Date.now()
      };
      const docRef = await addDoc(collection(db, 'applications'), newApp);
      setMyApplications(prev => new Map(prev).set(jobId, docRef.id));

      const appliedJob = jobs.find(j => j.id === jobId);
      if (appliedJob) {
        await createNotification(
          currentUser.uid,
          'Application Submitted',
          `You have successfully applied for ${appliedJob.title} at ${appliedJob.companyName}.`,
          'success',
          '/applications'
        );
        await notifyAllHR(
          '📋 New Application Received',
          `A student has applied for ${appliedJob.title} at ${appliedJob.companyName}. Review now.`,
          'info',
          '/jobs'
        );
        await notifyAllAdmins(
          '📋 New Application',
          `A student applied for ${appliedJob.title} at ${appliedJob.companyName}.`,
          'info',
          '/tpo-dashboard'
        );
      }

      alert("Successfully applied to job!");
    } catch (error) {
      console.error("Error applying:", error);
      alert("Failed to apply. Please try again.");
    }
  };

  const handleWithdraw = async (jobId: string) => {
    if (!currentUser) return;
    const appDocId = myApplications.get(jobId);
    if (!appDocId) return;

    const confirm = window.confirm("Are you sure you want to withdraw your application?");
    if (!confirm) return;

    try {
      await deleteDoc(doc(db, 'applications', appDocId));
      setMyApplications(prev => {
        const updated = new Map(prev);
        updated.delete(jobId);
        return updated;
      });
      alert("Application withdrawn successfully!");
    } catch (error) {
      console.error("Error withdrawing:", error);
      alert("Failed to withdraw. Please try again.");
    }
  };

  if (loading) return <div className="p-6 text-center text-gray-500">Loading jobs...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Available Jobs</h1>
        {/* ← Refresh button to reload profile + jobs */}
        <button
          onClick={() => setRefreshKey(k => k + 1)}
          className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>


      <div className="grid gap-6 md:grid-cols-2">
        {jobs.length === 0 && <p className="text-gray-500 col-span-full">No jobs available right now.</p>}
        {jobs.map(job => {
          const eligible = userRole === 'student' ? isEligible(profile, job) : false;
          const applied = myApplications.has(job.id!);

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
                {userRole === 'student' && profile && (
                  <span className={`flex items-center px-3 py-1 rounded-full text-xs font-semibold
                    ${applied ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                      eligible ? 'bg-green-100 text-green-800 border border-green-200' :
                      'bg-red-50 text-red-700 border border-red-100'}`}>
                    {applied ? <CheckCircle className="w-3.5 h-3.5 mr-1" /> :
                      eligible ? <CheckCircle className="w-3.5 h-3.5 mr-1" /> :
                      <XCircle className="w-3.5 h-3.5 mr-1" />}
                    {applied ? 'Applied' : eligible ? 'Eligible' : 'Not Eligible'}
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

              {userRole === 'hr' ? (
                <Link to={`/job-applications/${job.id}`}
                  className="mt-6 w-full py-2.5 rounded-lg font-medium transition-colors bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm flex items-center justify-center">
                  View Applicants
                </Link>
              ) : (
                <div className="mt-6 flex gap-2">
                  <button
                    disabled={!eligible || applied}
                    onClick={() => handleApply(job.id!)}
                    className={`flex-1 py-2.5 rounded-lg font-medium transition-colors
                      ${applied ? 'bg-blue-100 text-blue-600 cursor-not-allowed' :
                        eligible ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm' :
                        'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                  >
                    {applied ? '✅ Already Applied' : eligible ? 'Apply Now' : 'Does Not Meet Criteria'}
                  </button>

                  {applied && (
                    <button
                      onClick={() => handleWithdraw(job.id!)}
                      className="px-4 py-2.5 rounded-lg font-medium bg-red-100 text-red-600 hover:bg-red-200 transition-colors">
                      Withdraw
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};