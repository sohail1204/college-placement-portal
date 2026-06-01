import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db, storage } from '../firebase/config';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import type { StudentProfile as IStudentProfile } from '../types';
import { Save } from 'lucide-react';

export const StudentProfile: React.FC = () => {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState<Partial<IStudentProfile>>({
    name: '', cgpa: 0, branch: '', skills: [], graduationYear: new Date().getFullYear()
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    getDoc(doc(db, 'students', currentUser.uid)).then(d => {
      if (d.exists()) setProfile(d.data() as IStudentProfile);
    });
  }, [currentUser]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setLoading(true);
    try {
      let resumeUrl = profile.resumeUrl || '';
      if (file) {
        const fileRef = ref(storage, `resumes/${currentUser.uid}/${file.name}`);
        await uploadBytes(fileRef, file);
        resumeUrl = await getDownloadURL(fileRef);
      }
      const fullProfile = { ...profile, resumeUrl, uid: currentUser.uid } as IStudentProfile;
      await setDoc(doc(db, 'students', currentUser.uid), fullProfile);
      setMessage('Profile updated successfully!');
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-2xl font-bold mb-6">Student Profile</h2>
      {message && <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg">{message}</div>}
      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700">Full Name</label>
          <input type="text" required value={profile.name || ''} onChange={e => setProfile({...profile, name: e.target.value})} className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">CGPA</label>
            <input type="number" step="0.01" required value={profile.cgpa || ''} onChange={e => setProfile({...profile, cgpa: parseFloat(e.target.value)})} className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Graduation Year</label>
            <input type="number" required value={profile.graduationYear || ''} onChange={e => setProfile({...profile, graduationYear: parseInt(e.target.value)})} className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Branch</label>
          <input type="text" required value={profile.branch || ''} onChange={e => setProfile({...profile, branch: e.target.value})} className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Skills (comma separated)</label>
          <input type="text" required value={profile.skills?.join(', ') || ''} onChange={e => setProfile({...profile, skills: e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})} className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="e.g. React, Node.js, Python" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Resume (PDF)</label>
          <input type="file" accept="application/pdf" onChange={e => setFile(e.target.files?.[0] || null)} className="mt-1 w-full border border-gray-300 p-2 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
          {profile.resumeUrl && <a href={profile.resumeUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-indigo-600 hover:text-indigo-800 mt-2 inline-block">View Current Resume</a>}
        </div>
        <button type="submit" disabled={loading} className="mt-4 flex items-center justify-center w-full bg-indigo-600 text-white p-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm">
          <Save className="w-5 h-5 mr-2" /> {loading ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
};