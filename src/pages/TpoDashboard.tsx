import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { Users, Briefcase, FileText, CheckCircle, XCircle, Building } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { StudentProfile, Job, Application, UserDoc } from '../types';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#ffc658'];

export const TpoDashboard: React.FC = () => {
  const { userRole } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'companies'>('overview');

  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [companies, setCompanies] = useState<UserDoc[]>([]);

  const [loading, setLoading] = useState(true);
  const [studentSearch, setStudentSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('All');

  const fetchData = async () => {
    if (userRole !== 'admin') return;
    setLoading(true);
    try {
      const [usersSnap, jobsSnap, appsSnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'jobs')),
        getDocs(collection(db, 'applications'))
      ]);

      const allUsers = usersSnap.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
      })) as UserDoc[];

      // ← Only real students with isReal: true
      const studentUsers = allUsers.filter(
        user => user.role === 'student' && (user as any).isReal === true
      );

      const hrUsers = allUsers.filter(user => user.role === 'hr');

      setStudents(
        studentUsers.map(user => ({
          uid: user.uid,
          name: (user as any).name || '',
          cgpa: (user as any).cgpa || 0,
          branch: (user as any).branch || '',
          graduationYear: (user as any).graduationYear || 2026,
          skills: (user as any).skills || [],
          resumeUrl: (user as any).resumeUrl || ''
        }))
      );
      setCompanies(hrUsers);

      setJobs(
        jobsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Job[]
      );

      setApplications(
        appsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Application[]
      );
    } catch (error) {
      console.error("Error fetching TPO data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [userRole]);

  if (userRole !== 'admin') return <div className="p-6">Access denied. Admin role required.</div>;
  if (loading) return <div className="p-6">Loading dashboard data...</div>;

  const totalStudents = students.length;
  const totalJobs = jobs.length;
  const totalCompanies = companies.length || [...new Set(jobs.map(j => j.companyName))].length;
  const totalApps = applications.length;
  const shortlistedCount = applications.filter(a => a.status === 'Shortlisted').length;
  const rejectedCount = applications.filter(a => a.status === 'Rejected').length;

  const appsByStatusData = [
    { name: 'Applied', value: applications.filter(a => a.status === 'Applied').length },
    { name: 'Shortlisted', value: shortlistedCount },
    { name: 'Rejected', value: rejectedCount }
  ];

  const jobsByCompanyMap: Record<string, number> = {};
  jobs.forEach(j => {
    jobsByCompanyMap[j.companyName] = (jobsByCompanyMap[j.companyName] || 0) + 1;
  });
  const jobsByCompanyData = Object.entries(jobsByCompanyMap).map(([name, count]) => ({ name, jobs: count }));

  const branchMap: Record<string, number> = {};
  students.forEach(s => {
    const branch = s.branch || 'Unknown';
    branchMap[branch] = (branchMap[branch] || 0) + 1;
  });
  const branchData = Object.entries(branchMap).map(([name, count]) => ({ name, students: count }));

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.skills && s.skills.some(skill => skill.toLowerCase().includes(studentSearch.toLowerCase())));
    const matchesBranch = branchFilter === 'All' || s.branch === branchFilter;
    return matchesSearch && matchesBranch;
  });
  const allBranches = ['All', ...new Set(students.map(s => s.branch).filter(Boolean))];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">TPO Dashboard</h1>
        <div className="flex bg-white rounded-lg p-1 shadow-sm border border-gray-200">
          {(['overview', 'students', 'companies'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium rounded-md capitalize transition-colors
                ${activeTab === tab ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ── Overview Tab ── */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <StatCard title="Total Students" value={totalStudents} icon={<Users className="w-5 h-5 text-blue-600" />} bg="bg-blue-50" />
            <StatCard title="Companies" value={totalCompanies} icon={<Building className="w-5 h-5 text-purple-600" />} bg="bg-purple-50" />
            <StatCard title="Total Jobs" value={totalJobs} icon={<Briefcase className="w-5 h-5 text-indigo-600" />} bg="bg-indigo-50" />
            <StatCard title="Applications" value={totalApps} icon={<FileText className="w-5 h-5 text-gray-600" />} bg="bg-gray-50" />
            <StatCard title="Shortlisted" value={shortlistedCount} icon={<CheckCircle className="w-5 h-5 text-green-600" />} bg="bg-green-50" />
            <StatCard title="Rejected" value={rejectedCount} icon={<XCircle className="w-5 h-5 text-red-600" />} bg="bg-red-50" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Applications by Status</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={appsByStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                      {appsByStatusData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Students by Branch</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={branchData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="students" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Jobs by Company</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={jobsByCompanyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="jobs" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Students Tab ── */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex gap-4">
            <input
              type="text"
              placeholder="Search by name or skill..."
              value={studentSearch}
              onChange={e => setStudentSearch(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 flex-1 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <select
              value={branchFilter}
              onChange={e => setBranchFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {allBranches.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-sm font-semibold text-gray-900">Name</th>
                  <th className="px-6 py-3 text-sm font-semibold text-gray-900">Branch & Year</th>
                  <th className="px-6 py-3 text-sm font-semibold text-gray-900">CGPA</th>
                  <th className="px-6 py-3 text-sm font-semibold text-gray-900">Skills</th>
                  <th className="px-6 py-3 text-sm font-semibold text-gray-900">Applications</th>
                  <th className="px-6 py-3 text-sm font-semibold text-gray-900">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-400">No students found.</td>
                  </tr>
                ) : (
                  filteredStudents.map(student => {
                    const studentApps = applications.filter(a => a.studentId === student.uid);
                    const isShortlisted = studentApps.some(a => a.status === 'Shortlisted');
                    const isRejected = studentApps.some(a => a.status === 'Rejected');

                    return (
                      <tr key={student.uid} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-900">{student.name || '—'}</td>
                        <td className="px-6 py-4 text-gray-600">{student.branch || '—'} • {student.graduationYear || '—'}</td>
                        <td className="px-6 py-4 font-semibold text-gray-900">{student.cgpa || '—'}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {(student.skills || []).slice(0, 3).join(', ')}
                          {(student.skills?.length || 0) > 3 ? '...' : ''}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {studentApps.length} applied
                        </td>
                        <td className="px-6 py-4">
                          {isShortlisted ? (
                            <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">✅ Shortlisted</span>
                          ) : isRejected ? (
                            <span className="px-2.5 py-1 bg-red-100 text-red-700 text-xs rounded-full font-medium">❌ Rejected</span>
                          ) : studentApps.length > 0 ? (
                            <span className="px-2.5 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">🔵 Applied</span>
                          ) : (
                            <span className="px-2.5 py-1 bg-gray-100 text-gray-500 text-xs rounded-full font-medium">— Not Applied</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Companies Tab ── */}
      {activeTab === 'companies' && (
        <div className="grid gap-6 md:grid-cols-2">
          {jobs.length === 0 ? (
            <p className="text-gray-400 col-span-full text-center py-8">No jobs posted yet.</p>
          ) : (
            jobs.map(job => {
              const jobApps = applications.filter(a => a.jobId === job.id);
              const shortlisted = jobApps.filter(a => a.status === 'Shortlisted').length;
              const rejected = jobApps.filter(a => a.status === 'Rejected').length;
              const pending = jobApps.filter(a => a.status === 'Applied').length;

              return (
                <div key={job.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                    <p className="text-indigo-600 font-medium">{job.companyName}</p>
                    <p className="mt-2 text-sm text-gray-600 line-clamp-2">{job.description}</p>
                  </div>

                  {/* Job criteria */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="bg-gray-50 border border-gray-200 text-gray-600 px-2 py-0.5 text-xs rounded-md">Min CGPA: {job.minCgpa}</span>
                    <span className="bg-gray-50 border border-gray-200 text-gray-600 px-2 py-0.5 text-xs rounded-md">Year: {job.graduationYear}</span>
                    {job.allowedBranches?.length > 0 && (
                      <span className="bg-gray-50 border border-gray-200 text-gray-600 px-2 py-0.5 text-xs rounded-md">
                        Branches: {job.allowedBranches.join(', ')}
                      </span>
                    )}
                  </div>

                  {/* Application stats */}
                  <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-4 gap-2 text-center">
                    <div>
                      <p className="text-lg font-bold text-gray-900">{jobApps.length}</p>
                      <p className="text-xs text-gray-500">Total</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-blue-600">{pending}</p>
                      <p className="text-xs text-gray-500">Pending</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-green-600">{shortlisted}</p>
                      <p className="text-xs text-gray-500">Shortlisted</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-red-600">{rejected}</p>
                      <p className="text-xs text-gray-500">Rejected</p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: number; icon: React.ReactNode; bg: string }> = ({ title, value, icon, bg }) => (
  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
    <div>
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{title}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${bg}`}>
      {icon}
    </div>
  </div>
);