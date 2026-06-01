import React, { useState } from 'react';
import { db } from '../firebase/config';
import { collection, addDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import type { JobPosting } from '../types';
import { PlusCircle } from 'lucide-react';

export const CreateJob: React.FC = () => {
  const { currentUser } = useAuth();
  const [job, setJob] = useState<Partial<JobPosting>>({
    title: '', description: '', minCgpa: 0, allowedBranches: [], requiredSkills: [], graduationYear: new Date().getFullYear(), companyName: 'Tech Corp'
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'jobs'), {
        ...job,
        companyId: currentUser.uid,
        createdAt: Date.now()
      });
      setMsg('Job posted successfully!');
      setJob({title: '', description: '', minCgpa: 0, allowedBranches: [], requiredSkills: [], graduationYear: new Date().getFullYear(), companyName: 'Tech Corp'});
    } catch (err: any) {
      setMsg(`Error: ${err.message}`);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Post a Job (HR Dashboard)</h2>
      {msg && <div className={`mb-4 p-3 rounded-lg ${msg.includes('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg}</div>}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700">Company Name</label>
          <input type="text" required value={job.companyName || ''} onChange={e=>setJob({...job, companyName: e.target.value})} className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Job Title</label>
          <input type="text" required value={job.title || ''} onChange={e=>setJob({...job, title: e.target.value})} className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea required value={job.description || ''} onChange={e=>setJob({...job, description: e.target.value})} className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" rows={4} />
        </div>
        
        <h3 className="text-lg font-semibold text-gray-800 mt-6 border-b pb-2">Eligibility Criteria</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Minimum CGPA</label>
            <input type="number" step="0.1" required value={job.minCgpa || ''} onChange={e=>setJob({...job, minCgpa: parseFloat(e.target.value)})} className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Graduation Year</label>
            <input type="number" required value={job.graduationYear || ''} onChange={e=>setJob({...job, graduationYear: parseInt(e.target.value)})} className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Allowed Branches (comma separated)</label>
          <input type="text" value={job.allowedBranches?.join(', ') || ''} onChange={e=>setJob({...job, allowedBranches: e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})} className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="e.g. Computer Science, Information Technology" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Required Skills (comma separated)</label>
          <input type="text" value={job.requiredSkills?.join(', ') || ''} onChange={e=>setJob({...job, requiredSkills: e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})} className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="e.g. Java, Spring Boot, SQL" />
        </div>
        
        <button type="submit" disabled={loading} className="mt-6 flex items-center justify-center w-full bg-indigo-600 text-white p-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm">
          <PlusCircle className="w-5 h-5 mr-2" /> {loading ? 'Posting...' : 'Post Job'}
        </button>
      </form>
    </div>
  );
};