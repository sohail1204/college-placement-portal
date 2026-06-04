import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import type { Application, Job } from '../types';

export const Applications: React.FC = () => {
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState<(Application & { jobDetails?: Job })[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  useEffect(() => {
    const fetchApplications = async () => {
      if (!currentUser) return;
      try {
        const appsQuery = query(
          collection(db, 'applications'),
          where('studentId', '==', currentUser.uid)
        );
        const appsSnapshot = await getDocs(appsQuery);
        const appsList = appsSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Application));

        const appsWithJobs = await Promise.all(
          appsList.map(async (app) => {
            try {
              const jobDoc = await getDoc(doc(db, 'jobs', app.jobId));
              if (jobDoc.exists()) {
                return { ...app, jobDetails: { id: jobDoc.id, ...jobDoc.data() } as Job };
              } else {
                return { ...app, jobDetails: undefined };
              }
            } catch (err) {
              return { ...app, jobDetails: undefined };
            }
          })
        );

        appsWithJobs.sort((a, b) => b.appliedAt - a.appliedAt);
        setApplications(appsWithJobs);
      } catch (error) {
        console.error('Error fetching applications:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [currentUser]);

  const filteredApps = applications.filter(app => {
    const matchesSearch = searchTerm === '' ||
      app.jobDetails?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.jobDetails?.companyName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <div className="p-6">Loading applications...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">My Applications</h1>

        <div className="flex gap-4 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search company or role..."
            className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 flex-1 sm:w-64"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Applied">Applied</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {filteredApps.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No applications found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-sm font-semibold text-gray-900">Company</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-900">Role</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-900">Applied On</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-900">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">
                        {app.jobDetails?.companyName || '⚠️ Job Deleted'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {app.jobDetails?.title || 'Unknown Role'}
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