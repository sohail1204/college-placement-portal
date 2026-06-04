import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, query, where, getDocs, doc, getDoc, updateDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import type { Application, ApplicationStatus, Job, StudentProfile } from '../types';
import { createNotification, notifyAllAdmins } from '../utils/notifications';
import { ArrowLeft, CheckCircle, XCircle, Brain, Loader2 } from 'lucide-react';

export const JobApplications: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const { userRole } = useAuth();
  const [applications, setApplications] = useState<(Application & { studentDetails?: StudentProfile })[]>([]);
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzingAppId, setAnalyzingAppId] = useState<string | null>(null);

  useEffect(() => {
    const fetchJobAndApplications = async () => {
      if (!jobId || userRole !== 'hr') return;
      try {
        const jobDoc = await getDoc(doc(db, 'jobs', jobId));
        if (jobDoc.exists()) {
          setJob({ id: jobDoc.id, ...jobDoc.data() } as Job);
        }

        const appsQuery = query(collection(db, 'applications'), where('jobId', '==', jobId));
        const appsSnapshot = await getDocs(appsQuery);
        const appsList = appsSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Application));

        const appsWithStudents = await Promise.all(
          appsList.map(async (app) => {
            try {
              // ← Read from 'users' not 'students'
              const studentDoc = await getDoc(doc(db, 'users', app.studentId));
              if (studentDoc.exists()) {
                return { ...app, studentDetails: { uid: studentDoc.id, ...studentDoc.data() } as StudentProfile };
              }
              return app;
            } catch (err) {
              console.error("Error fetching student details for app", app.id, err);
              return app;
            }
          })
        );

        appsWithStudents.sort((a, b) => b.appliedAt - a.appliedAt);
        setApplications(appsWithStudents);
      } catch (error) {
        console.error('Error fetching job or applications:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobAndApplications();
  }, [jobId, userRole]);

  const handleUpdateStatus = async (appId: string, studentId: string, status: ApplicationStatus) => {
    try {
      await updateDoc(doc(db, 'applications', appId), { status });
      setApplications(apps => apps.map(app => app.id === appId ? { ...app, status } : app));

      if (job) {
        // Notify student
        const title = status === 'Shortlisted' ? '🎉 Application Shortlisted!' : 'Application Update';
        const message = status === 'Shortlisted'
          ? `Congratulations! You have been shortlisted for ${job.title} at ${job.companyName}.`
          : `Your application for ${job.title} at ${job.companyName} has been reviewed but unfortunately you were not selected.`;
        const type = status === 'Shortlisted' ? 'success' : 'info';
        await createNotification(studentId, title, message, type, '/applications');

        // Notify admin
        await notifyAllAdmins(
          status === 'Shortlisted' ? '✅ Student Shortlisted' : '❌ Student Rejected',
          `A student was ${status.toLowerCase()} for ${job.title} at ${job.companyName}.`,
          status === 'Shortlisted' ? 'success' : 'warning',
          '/tpo-dashboard'
        );
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status. Please try again.');
    }
  };

  const handleAnalyzeCandidate = async (appId: string, studentProfile: StudentProfile) => {
    if (!job) return;
    setAnalyzingAppId(appId);
    try {
      const analyzeProfileMatch = httpsCallable(functions, 'analyzeProfileMatch');
      const result = await analyzeProfileMatch({ studentProfile, job });
      const data = result.data as { score: number, strengths: string[], improvementTips: string[] };

      await updateDoc(doc(db, 'applications', appId), {
        aiMatchScore: data.score,
        strengths: data.strengths,
        improvementTips: data.improvementTips
      });

      setApplications(apps => apps.map(app => app.id === appId ? {
        ...app,
        aiMatchScore: data.score,
        strengths: data.strengths,
        improvementTips: data.improvementTips
      } : app));
    } catch (error) {
      console.error('Error analyzing candidate:', error);
      alert('Failed to analyze candidate. Please check console for details.');
    } finally {
      setAnalyzingAppId(null);
    }
  };

  if (userRole !== 'hr') return <div className="p-6">Access denied. HR role required.</div>;
  if (loading) return <div className="p-6">Loading applications...</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/jobs" className="text-gray-500 hover:text-indigo-600 transition-colors">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Applicants for {job?.title || 'Job'}</h1>
          <p className="text-gray-600 text-sm mt-1">{job?.companyName || 'Unknown Company'} • {applications.length} Applicants</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {applications.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No applications received yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-sm font-semibold text-gray-900">Student Name</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-900">Branch & Year</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-900">CGPA</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-900">Skills</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-900">AI Match</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-900">Applied On</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50 transition-colors align-top">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">
                        {app.studentDetails?.name || 'Unknown Student'}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {(app.studentDetails as any)?.email || ''}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {app.studentDetails?.branch || 'N/A'} • {app.studentDetails?.graduationYear || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-gray-600 font-medium">
                      {app.studentDetails?.cgpa || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1 max-w-[150px]">
                        {app.studentDetails?.skills?.map((skill, i) => (
                          <span key={i} className="bg-indigo-50 text-indigo-700 text-xs px-2 py-0.5 rounded-full">
                            {skill}
                          </span>
                        )) || <span className="text-gray-400 text-xs">No skills</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4 min-w-[200px]">
                      {app.aiMatchScore !== undefined ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Brain className="h-4 w-4 text-indigo-500" />
                            <span className="font-semibold text-gray-900">{app.aiMatchScore}% Match</span>
                          </div>
                          {app.strengths && app.strengths.length > 0 && (
                            <div className="text-xs text-green-700 bg-green-50 p-2 rounded">
                              <span className="font-semibold block mb-1">Strengths:</span>
                              <ul className="list-disc pl-4 space-y-0.5">
                                {app.strengths.map((s, i) => <li key={i}>{s}</li>)}
                              </ul>
                            </div>
                          )}
                          {app.improvementTips && app.improvementTips.length > 0 && (
                            <div className="text-xs text-amber-700 bg-amber-50 p-2 rounded">
                              <span className="font-semibold block mb-1">Tips:</span>
                              <ul className="list-disc pl-4 space-y-0.5">
                                {app.improvementTips.map((t, i) => <li key={i}>{t}</li>)}
                              </ul>
                            </div>
                          )}
                        </div>
                      ) : (
                        <button
                          onClick={() => app.studentDetails && handleAnalyzeCandidate(app.id!, app.studentDetails)}
                          disabled={analyzingAppId === app.id || !app.studentDetails}
                          className="text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium disabled:opacity-50"
                        >
                          {analyzingAppId === app.id ? (
                            <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing...</>
                          ) : (
                            <><Brain className="h-4 w-4" /> Analyze</>
                          )}
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-600 whitespace-nowrap">
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                        ${app.status === 'Applied' ? 'bg-blue-100 text-blue-800' :
                          app.status === 'Shortlisted' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {app.status === 'Applied' && (
                        <div className="flex flex-col items-end gap-2">
                          <button
                            onClick={() => handleUpdateStatus(app.id!, app.studentId, 'Shortlisted')}
                            className="text-green-600 hover:text-green-700 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium w-full justify-center"
                          >
                            <CheckCircle className="h-4 w-4" /> Shortlist
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(app.id!, app.studentId, 'Rejected')}
                            className="text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium w-full justify-center"
                          >
                            <XCircle className="h-4 w-4" /> Reject
                          </button>
                        </div>
                      )}
                      {app.status !== 'Applied' && (
                        <div className="flex flex-col items-end gap-2">
                          <span className={`text-sm font-medium ${app.status === 'Shortlisted' ? 'text-green-600' : 'text-red-500'}`}>
                            {app.status === 'Shortlisted' ? '✅ Shortlisted' : '❌ Rejected'}
                          </span>
                          <button
                            onClick={() => handleUpdateStatus(app.id!, app.studentId, 'Applied')}
                            className="text-gray-500 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 px-3 py-1 rounded-lg transition-colors text-xs font-medium"
                          >
                            ↩ Undo
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};