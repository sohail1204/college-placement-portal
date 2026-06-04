import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { StudentProfile as IStudentProfile } from '../types';
import { Save } from 'lucide-react';

export const StudentProfile: React.FC = () => {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState<Partial<IStudentProfile>>({
    name: '', cgpa: 0, branch: '', skills: [], graduationYear: new Date().getFullYear()
  });
  const [skillsInput, setSkillsInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (!currentUser) return;
    getDoc(doc(db, 'users', currentUser.uid)).then(d => {
      if (d.exists()) {
        const data = d.data() as IStudentProfile;
        setProfile(data);
        setSkillsInput(Array.isArray(data.skills) ? data.skills.join(', ') : '');
      }
    });
  }, [currentUser]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setLoading(true);
    try {
      const skillsArray = skillsInput
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      const fullProfile = {
        ...profile,
        cgpa: parseFloat(String(profile.cgpa || 0)),
        graduationYear: parseInt(String(profile.graduationYear || new Date().getFullYear())),
        skills: skillsArray,
        uid: currentUser.uid,
        email: currentUser.email,
      };

      await setDoc(doc(db, 'users', currentUser.uid), fullProfile, { merge: true });
      setProfile(prev => ({ ...prev, skills: skillsArray }));
      showToast('Profile saved successfully!', 'success');
    } catch (err: any) {
      console.error('Save error:', err?.code, err?.message);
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

      <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold mb-6">Student Profile</h2>
        <form onSubmit={handleSave} className="space-y-5">

          <div>
            <label className="block text-sm font-medium text-gray-700">Full Name</label>
            <input type="text" required value={profile.name || ''}
              onChange={e => setProfile({...profile, name: e.target.value})}
              className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">CGPA</label>
              <input type="number" step="0.01" required
                value={profile.cgpa ?? ''}
                onChange={e => setProfile({...profile, cgpa: parseFloat(e.target.value) || 0})}
                className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Graduation Year</label>
              <input type="number" required
                value={profile.graduationYear ?? ''}
                onChange={e => setProfile({...profile, graduationYear: parseInt(e.target.value) || new Date().getFullYear()})}
                className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Branch</label>
            <input type="text" required value={profile.branch || ''}
              onChange={e => setProfile({...profile, branch: e.target.value})}
              className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Skills (comma separated)</label>
            <input type="text" value={skillsInput}
              onChange={e => setSkillsInput(e.target.value)}
              placeholder="e.g. React, Node.js, Python"
              className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            {skillsInput && (
              <div className="flex flex-wrap gap-1 mt-2">
                {skillsInput.split(',').map(s => s.trim()).filter(Boolean).map((skill, i) => (
                  <span key={i} className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Resume Link (Google Drive / OneDrive)
            </label>
            <input
              type="url"
              placeholder="https://drive.google.com/your-resume-link"
              value={profile.resumeUrl || ''}
              onChange={e => setProfile({...profile, resumeUrl: e.target.value})}
              className="mt-1 w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <p className="text-xs text-gray-400 mt-1">
              Upload your resume to Google Drive and paste the shareable link here
            </p>
            {profile.resumeUrl && (
              <a href={profile.resumeUrl} target="_blank" rel="noreferrer"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-800 mt-2 inline-block">
                📄 View Resume
              </a>
            )}
          </div>

          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center bg-indigo-600 text-white p-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm disabled:opacity-50">
            <Save className="w-5 h-5 mr-2" />
            {loading ? 'Saving...' : 'Save Profile'}
          </button>

        </form>
      </div>
    </>
  );
};