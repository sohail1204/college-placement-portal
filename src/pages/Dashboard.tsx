import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, getCountFromServer } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { FileText, CheckCircle, XCircle, Users, Clock, Briefcase, Rocket, Star } from 'lucide-react';
import type { Application, Job } from '../types';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { currentUser, userRole } = useAuth();
  const navigate = useNavigate();

  const [studentStats, setStudentStats] = useState({ total: 0, shortlisted: 0, rejected: 0 });
  const [hrStats, setHrStats] = useState({ totalApplicants: 0, pendingReviews: 0, totalJobs: 0 });
  const [applications, setApplications] = useState<Application[]>([]);
  const [hrApplications, setHrApplications] = useState<(Application & { jobTitle?: string; companyName?: string })[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'Shortlisted' | 'Rejected' | 'Applied'>('all');
  const [hrActiveFilter, setHrActiveFilter] = useState<'all' | 'Applied' | 'Shortlisted' | 'Rejected'>('all');
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!currentUser || !userRole) return;
      try {
        if (userRole === 'student') {
          const appsQuery = query(collection(db, 'applications'), where('studentId', '==', currentUser.uid));
          const snapshot = await getDocs(appsQuery);
          let total = 0, shortlisted = 0, rejected = 0;
          const appsList: Application[] = [];
          snapshot.forEach((doc) => {
            const data = { id: doc.id, ...doc.data() } as Application;
            appsList.push(data);
            total++;
            if (data.status === 'Shortlisted') shortlisted++;
            if (data.status === 'Rejected') rejected++;
          });
          setStudentStats({ total, shortlisted, rejected });
          setApplications(appsList);

        } else if (userRole === 'hr') {
          const jobsSnapshot = await getCountFromServer(collection(db, 'jobs'));
          const appsSnapshot = await getDocs(collection(db, 'applications'));
          let totalApplicants = 0, pendingReviews = 0;
          const hrAppsList: (Application & { jobTitle?: string; companyName?: string })[] = [];

          // Fetch all jobs for lookup
          const jobsSnap = await getDocs(collection(db, 'jobs'));
          const jobsMap = new Map<string, Job>();
          jobsSnap.docs.forEach(d => jobsMap.set(d.id, { id: d.id, ...d.data() } as Job));

          appsSnapshot.forEach((doc) => {
            const data = { id: doc.id, ...doc.data() } as Application;
            const job = jobsMap.get(data.jobId);
            hrAppsList.push({
              ...data,
              jobTitle: job?.title || 'Unknown Role',
              companyName: job?.companyName || 'Unknown Company'
            });
            totalApplicants++;
            if (data.status === 'Applied') pendingReviews++;
          });

          hrAppsList.sort((a, b) => b.appliedAt - a.appliedAt);
          setHrStats({ totalJobs: jobsSnapshot.data().count, totalApplicants, pendingReviews });
          setHrApplications(hrAppsList);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [currentUser, userRole]);

  const filteredApps = activeFilter === 'all'
    ? applications
    : applications.filter(a => a.status === activeFilter);

  const filteredHrApps = hrActiveFilter === 'all'
    ? hrApplications
    : hrApplications.filter(a => a.status === hrActiveFilter);

  const statusColor = (status: string) => {
    if (status === 'Shortlisted') return 'bg-green-100 text-green-700';
    if (status === 'Rejected') return 'bg-red-100 text-red-700';
    return 'bg-blue-100 text-blue-700';
  };

  if (loading) return <div className="p-6 text-center text-gray-500 animate-pulse">Loading dashboard...</div>;

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium shadow-sm">
          Generate Report (AI)
        </button>
      </div>

      {/* ── Student Stats ── */}
      {userRole === 'student' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div onClick={() => setActiveFilter('all')}
              className={`cursor-pointer rounded-xl shadow-sm border p-6 transition-all hover:shadow-md hover:-translate-y-0.5
                ${activeFilter === 'all' ? 'border-blue-400 bg-blue-50' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Applications</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{studentStats.total}</p>
                  <p className="text-xs text-blue-500 mt-1 font-medium">Click to view all</p>
                </div>
                <div className="h-12 w-12 bg-blue-50 rounded-full flex items-center justify-center">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div onClick={() => setActiveFilter('Shortlisted')}
              className={`cursor-pointer rounded-xl shadow-sm border p-6 transition-all hover:shadow-md hover:-translate-y-0.5
                ${activeFilter === 'Shortlisted' ? 'border-green-400 bg-green-50' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Shortlisted</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{studentStats.shortlisted}</p>
                  <p className="text-xs text-green-500 mt-1 font-medium">Click to view</p>
                </div>
                <div className="h-12 w-12 bg-green-50 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            <div onClick={() => setActiveFilter('Rejected')}
              className={`cursor-pointer rounded-xl shadow-sm border p-6 transition-all hover:shadow-md hover:-translate-y-0.5
                ${activeFilter === 'Rejected' ? 'border-red-400 bg-red-50' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Rejected</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{studentStats.rejected}</p>
                  <p className="text-xs text-red-500 mt-1 font-medium">Click to view</p>
                </div>
                <div className="h-12 w-12 bg-red-50 rounded-full flex items-center justify-center">
                  <XCircle className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Student Applications Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">
                {activeFilter === 'all' ? 'All Applications' : `${activeFilter} Applications`}
              </h2>
              <button onClick={() => navigate('/applications')}
                className="text-sm text-indigo-600 hover:underline font-medium">
                View Full Details →
              </button>
            </div>
            {filteredApps.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">No applications found.</div>
            ) : (
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Job ID</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Applied On</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredApps.map(app => (
                    <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3 text-sm text-gray-700 font-medium">{app.jobId}</td>
                      <td className="px-6 py-3 text-sm text-gray-500">{new Date(app.appliedAt).toLocaleDateString()}</td>
                      <td className="px-6 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColor(app.status)}`}>
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* ── HR Stats ── */}
      {userRole === 'hr' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div onClick={() => setHrActiveFilter('all')}
              className={`cursor-pointer rounded-xl shadow-sm border p-6 transition-all hover:shadow-md hover:-translate-y-0.5
                ${hrActiveFilter === 'all' ? 'border-indigo-400 bg-indigo-50' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Applicants</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{hrStats.totalApplicants}</p>
                  <p className="text-xs text-indigo-500 mt-1 font-medium">Click to view all</p>
                </div>
                <div className="h-12 w-12 bg-indigo-50 rounded-full flex items-center justify-center">
                  <Users className="h-6 w-6 text-indigo-600" />
                </div>
              </div>
            </div>

            <div onClick={() => setHrActiveFilter('Applied')}
              className={`cursor-pointer rounded-xl shadow-sm border p-6 transition-all hover:shadow-md hover:-translate-y-0.5
                ${hrActiveFilter === 'Applied' ? 'border-yellow-400 bg-yellow-50' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Pending Reviews</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{hrStats.pendingReviews}</p>
                  <p className="text-xs text-yellow-500 mt-1 font-medium">Click to view</p>
                </div>
                <div className="h-12 w-12 bg-yellow-50 rounded-full flex items-center justify-center">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </div>

            <div onClick={() => navigate('/jobs')}
              className="cursor-pointer rounded-xl shadow-sm border bg-white border-gray-100 p-6 transition-all hover:shadow-md hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Jobs Posted</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{hrStats.totalJobs}</p>
                  <p className="text-xs text-purple-500 mt-1 font-medium">Click to view jobs</p>
                </div>
                <div className="h-12 w-12 bg-purple-50 rounded-full flex items-center justify-center">
                  <Briefcase className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </div>
          </div>

          {/* HR Applications Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">
                {hrActiveFilter === 'all' ? 'All Applications' : `${hrActiveFilter} Applications`}
              </h2>
              <button onClick={() => navigate('/jobs')}
                className="text-sm text-indigo-600 hover:underline font-medium">
                Manage Jobs →
              </button>
            </div>
            {filteredHrApps.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">No applications found.</div>
            ) : (
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Company</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Role</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Applied On</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredHrApps.map(app => (
                    <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3 text-sm text-gray-700 font-medium">{app.companyName}</td>
                      <td className="px-6 py-3 text-sm text-gray-600">{app.jobTitle}</td>
                      <td className="px-6 py-3 text-sm text-gray-500">{new Date(app.appliedAt).toLocaleDateString()}</td>
                      <td className="px-6 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColor(app.status)}`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <button
                          onClick={() => navigate(`/job-applications/${app.jobId}`)}
                          className="text-xs text-indigo-600 hover:underline font-medium">
                          Review →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* ── Animated Welcome Banner ── */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 rounded-2xl p-8 text-white shadow-lg">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/2 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-5 rounded-full translate-y-1/2 -translate-x-1/2 animate-pulse" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Rocket className="h-6 w-6 text-yellow-300 animate-bounce" />
              <span className="text-yellow-300 font-semibold text-sm uppercase tracking-wide">{greeting}!</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Welcome to PlacementHub 🎓</h2>
            <p className="text-indigo-100 text-sm max-w-lg">
              {userRole === 'hr'
                ? 'Manage job postings, review applicants, and find the best talent for your organization.'
                : 'Your career journey starts here. Browse job openings, track your applications, and get AI-powered feedback.'}
            </p>
          </div>

          <div className="flex flex-col gap-3 min-w-fit">
            {userRole === 'hr' ? (
              <>
                <button onClick={() => navigate('/post-job')}
                  className="flex items-center gap-2 bg-white text-indigo-600 px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-indigo-50 transition-colors shadow-sm">
                  <Briefcase className="h-4 w-4" /> Post a Job
                </button>
                <button onClick={() => navigate('/jobs')}
                  className="flex items-center gap-2 bg-indigo-500 bg-opacity-40 text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-opacity-60 transition-colors border border-white border-opacity-20">
                  <Users className="h-4 w-4" /> View Applicants
                </button>
              </>
            ) : (
              <>
                <button onClick={() => navigate('/jobs')}
                  className="flex items-center gap-2 bg-white text-indigo-600 px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-indigo-50 transition-colors shadow-sm">
                  <Briefcase className="h-4 w-4" /> Browse Jobs
                </button>
                <button onClick={() => navigate('/profile')}
                  className="flex items-center gap-2 bg-indigo-500 bg-opacity-40 text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-opacity-60 transition-colors border border-white border-opacity-20">
                  <Star className="h-4 w-4" /> Update Profile
                </button>
              </>
            )}
          </div>
        </div>

        {/* Stats row */}
        {userRole === 'student' && (
          <div className="relative z-10 mt-6 pt-6 border-t border-white border-opacity-20 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold">{studentStats.total}</p>
              <p className="text-xs text-indigo-200">Applications</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-300">{studentStats.shortlisted}</p>
              <p className="text-xs text-indigo-200">Shortlisted</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-300">{studentStats.rejected}</p>
              <p className="text-xs text-indigo-200">Rejected</p>
            </div>
          </div>
        )}

        {userRole === 'hr' && (
          <div className="relative z-10 mt-6 pt-6 border-t border-white border-opacity-20 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold">{hrStats.totalApplicants}</p>
              <p className="text-xs text-indigo-200">Total Applicants</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-300">{hrStats.pendingReviews}</p>
              <p className="text-xs text-indigo-200">Pending Reviews</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-300">{hrStats.totalJobs}</p>
              <p className="text-xs text-indigo-200">Jobs Posted</p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};