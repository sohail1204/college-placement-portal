import React, { useState } from 'react';
import { db } from '../firebase/config';
import { collection, addDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import type { Job } from '../types';
import { PlusCircle } from 'lucide-react';
import { notifyAllStudents, notifyAllAdmins } from '../utils/notifications';

export const CreateJob: React.FC = () => {
  const { currentUser } = useAuth();
  const [job, setJob] = useState<Partial<Job>>({
    title: '', description: '', minCgpa: 0, allowedBranches: [], requiredSkills: [], graduationYear: new Date().getFullYear(), companyName: 'Tech Corp'
  });
  const [branchesInput, setBranchesInput] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setLoading(true);
    try {
      const allowedBranches = branchesInput.split(',').map(s => s.trim()).filter(Boolean);
      const requiredSkills = skillsInput.split(',').map(s => s.trim()).filter(Boolean);

      await addDoc(collection(db, 'jobs'), {
        ...job,
        allowedBranches,
        requiredSkills,
        companyId: currentUser.uid,
        createdAt: Date.now()
      });

      // Notify all real students
      await notifyAllStudents(
        '💼 New Job Posted!',
        `${job.companyName} is hiring for ${job.title}. Check it out on the Job Board.`,
        'info',
        '/jobs'
      );

      // Notify all admins
      await notifyAllAdmins(
        '💼 New Job Posted',
        `${job.companyName} posted a new job: ${job.title}.`,
        'info',
        '/tpo-dashboard'
      );

      showToast('Job posted successfully!', 'success');
      setJob({ title: '', description: '', minCgpa: 0, allowedBranches: [], requiredSkills: [], graduationYear: new Date().getFullYear(), companyName: 'Tech Corp' });
      setBranchesInput('');
      setSkillsInput('');
    } catch (err: any) {
      showToast(`Error: ${err.message}`, 'error');
    }
    setLoading(false);
  };

  return (
    <>
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-5 py-3
          rounded-lg shadow-lg text-white font-semibold
          ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          <span>{toast.type === 'success' ? '✅' : '❌'}</span>
          {toast.message}
        </div>
      )}

      <div className="max-w-3xl mx-auto bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold mb-6 text-gray-900">Post a Job</h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700">Company Name</label>
            <input type="text" required value={job.companyName || ''}
              onChange={e => setJob({...job, companyName: e.target.value})}
              className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Job Title</label>
            <input type="text" required value={job.title || ''}
              onChange={e => setJob({...job, title: e.target.value})}
              className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea required value={job.description || ''}
              onChange={e => setJob({...job, description: e.target.value})}
              className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              rows={4} />
          </div>

          <h3 className="text-lg font-semibold text-gray-800 mt-6 border-b pb-2">Eligibility Criteria</h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Minimum CGPA</label>
              <input type="number" step="0.1" required value={job.minCgpa || ''}
                onChange={e => setJob({...job, minCgpa: parseFloat(e.target.value)})}
                className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Graduation Year</label>
              <input type="number" required value={job.graduationYear || ''}
                onChange={e => setJob({...job, graduationYear: parseInt(e.target.value)})}
                className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Allowed Branches (comma separated)</label>
            <input type="text"
              value={branchesInput}
              onChange={e => setBranchesInput(e.target.value)}
              placeholder="e.g. CSE, IT, ECE"
              className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            {branchesInput && (
              <div className="flex flex-wrap gap-1 mt-2">
                {branchesInput.split(',').map(s => s.trim()).filter(Boolean).map((b, i) => (
                  <span key={i} className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full">{b}</span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Required Skills (comma separated)</label>
            <input type="text"
              value={skillsInput}
              onChange={e => setSkillsInput(e.target.value)}
              placeholder="e.g. Java, Spring Boot, SQL"
              className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            {skillsInput && (
              <div className="flex flex-wrap gap-1 mt-2">
                {skillsInput.split(',').map(s => s.trim()).filter(Boolean).map((s, i) => (
                  <span key={i} className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">{s}</span>
                ))}
              </div>
            )}
          </div>

          <button type="submit" disabled={loading}
            className="mt-6 flex items-center justify-center w-full bg-indigo-600 text-white p-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm disabled:opacity-50">
            <PlusCircle className="w-5 h-5 mr-2" />
            {loading ? 'Posting...' : 'Post Job'}
          </button>
        </form>
      </div>
    </>
  );
};