import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase/config';
import type { Job } from './types';

export const JobManagement: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [form, setForm] = useState<Partial<Job>>({
    title: '', companyName: '', description: '', minCgpa: 0, allowedBranches: [], requiredSkills: [], graduationYear: new Date().getFullYear()
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchJobs = async () => {
    const querySnapshot = await getDocs(collection(db, 'jobs'));
    const jobsList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job));
    setJobs(jobsList);
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (['minCgpa', 'graduationYear'].includes(name)) {
      setForm(prev => ({ ...prev, [name]: Number(value) }));
    } else if (name === 'allowedBranches') {
      setForm(prev => ({ ...prev, allowedBranches: value.split(',').map(b => b.trim()) }));
    } else if (name === 'requiredSkills') {
      setForm(prev => ({ ...prev, requiredSkills: value.split(',').map(s => s.trim()) }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await updateDoc(doc(db, 'jobs', editingId), form as any);
      setEditingId(null);
    } else {
      await addDoc(collection(db, 'jobs'), { ...form, createdAt: Date.now() });
    }
    setForm({ title: '', companyName: '', description: '', minCgpa: 0, allowedBranches: [], requiredSkills: [], graduationYear: new Date().getFullYear() });
    fetchJobs();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this job?")) {
      await deleteDoc(doc(db, 'jobs', id));
      fetchJobs();
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Job Management</h2>
      <form onSubmit={handleSubmit} className="space-y-4 mb-10 bg-gray-50 p-6 rounded-lg shadow-sm border">
        <input type="text" name="title" placeholder="Job Title" value={form.title || ''} onChange={handleChange} required className="block border p-2 w-full rounded focus:outline-blue-500" />
        <input type="text" name="companyName" placeholder="Company Name" value={form.companyName || ''} onChange={handleChange} required className="block border p-2 w-full rounded focus:outline-blue-500" />
        <textarea name="description" placeholder="Description" rows={3} value={form.description || ''} onChange={handleChange} required className="block border p-2 w-full rounded focus:outline-blue-500" />
        <input type="number" step="0.01" name="minCgpa" placeholder="Minimum CGPA Requirement" value={form.minCgpa || ''} onChange={handleChange} required className="block border p-2 w-full rounded focus:outline-blue-500" />
        <input type="text" name="allowedBranches" placeholder="Eligible Branches (comma separated)" value={form.allowedBranches?.join(', ') || ''} onChange={handleChange} required className="block border p-2 w-full rounded focus:outline-blue-500" />
        <input type="text" name="requiredSkills" placeholder="Required Skills (comma separated)" value={form.requiredSkills?.join(', ') || ''} onChange={handleChange} className="block border p-2 w-full rounded focus:outline-blue-500" />
        <input type="number" name="graduationYear" placeholder="Graduation Year" value={form.graduationYear || ''} onChange={handleChange} required className="block border p-2 w-full rounded focus:outline-blue-500" />
        <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded shadow hover:bg-green-700 transition">{editingId ? 'Update Job' : 'Create Job'}</button>
      </form>
      <div className="space-y-4">
        {jobs.map(job => (
          <div key={job.id} className="border p-4 rounded shadow-sm bg-white">
            <h3 className="text-xl font-semibold text-blue-800">{job.title} at {job.companyName}</h3>
            <p className="text-gray-700 my-3">{job.description}</p>
            <div className="mt-3 space-x-3">
              <button onClick={() => { setForm(job); setEditingId(job.id!); }} className="bg-yellow-500 text-white px-4 py-1.5 rounded hover:bg-yellow-600 transition">Edit</button>
              <button onClick={() => handleDelete(job.id!)} className="bg-red-600 text-white px-4 py-1.5 rounded hover:bg-red-700 transition">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
