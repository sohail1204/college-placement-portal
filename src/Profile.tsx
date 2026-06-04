import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore'; // ← setDoc instead of updateDoc
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './firebase/config';
import { useAuth } from './context/AuthContext';
import type { StudentProfile } from './types';

export const Profile: React.FC = () => {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState<Partial<StudentProfile>>({});
  const [skillsInput, setSkillsInput] = useState(''); // ← separate raw string state
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const fetchProfile = async () => {
      if (currentUser) {
        try {
          const docRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data() as StudentProfile;
            setProfile(data);
            // ← Load existing skills into raw string
            setSkillsInput(Array.isArray(data.skills) ? data.skills.join(', ') : '');
          }
        } catch (err) {
          console.error('Error fetching profile:', err);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchProfile();
  }, [currentUser]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  // ← Just store raw text while typing — NO split here
  const handleSkillsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSkillsInput(e.target.value);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && currentUser) {
      const file = e.target.files[0];
      setUploading(true);
      try {
        const storageRef = ref(storage, `resumes/${currentUser.uid}/${file.name}`);
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        setProfile(prev => ({ ...prev, resumeUrl: url }));
      } catch (err) {
        console.error('Resume upload error:', err);
        showToast('Resume upload failed', 'error');
      } finally {
        setUploading(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setSaving(true);
    try {
      // ← Parse skills only at save time
      const skillsArray = skillsInput
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      const docRef = doc(db, 'users', currentUser.uid);

      // ← setDoc with merge:true works whether doc exists or not
      await setDoc(docRef, {
        ...profile,
        skills: skillsArray,
        uid: currentUser.uid,
        email: currentUser.email,
      }, { merge: true });

      setProfile(prev => ({ ...prev, skills: skillsArray }));
      showToast('Profile saved successfully!', 'success');
    } catch (error: any) {
      console.error('Save error:', error?.code, error?.message);
      showToast(`Error: ${error?.message || 'Failed to save'}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <>
      {/* ── Top-right floating toast ── */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-5 py-3 
          rounded-lg shadow-lg text-white font-semibold animate-fade-in
          ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          <span>{toast.type === 'success' ? '✅' : '❌'}</span>
          {toast.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-6 space-y-4 max-w-lg mx-auto bg-white rounded-xl shadow">
        <h2 className="text-2xl font-bold">Student Profile</h2>

        <div>
          <label className="block mb-1 font-semibold">Full Name</label>
          <input
            type="text" name="name"
            value={profile.name || ''}
            onChange={handleChange}
            className="block border p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-semibold">CGPA</label>
            <input
              type="number" step="0.01" name="cgpa"
              value={profile.cgpa || ''}
              onChange={handleChange}
              className="block border p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block mb-1 font-semibold">Graduation Year</label>
            <input
              type="number" name="graduationYear"
              value={profile.graduationYear || ''}
              onChange={handleChange}
              className="block border p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block mb-1 font-semibold">Branch</label>
          <input
            type="text" name="branch"
            value={profile.branch || ''}
            onChange={handleChange}
            className="block border p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block mb-1 font-semibold">Skills (comma separated)</label>
          <input
            type="text"
            value={skillsInput}           // ← raw string, not array
            onChange={handleSkillsChange}
            placeholder="e.g. React, Node.js, Python"
            className="block border p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {/* Live preview of parsed skills */}
          {skillsInput && (
            <div className="flex flex-wrap gap-1 mt-2">
              {skillsInput.split(',').map(s => s.trim()).filter(Boolean).map((skill, i) => (
                <span key={i} className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block mb-1 font-semibold">Resume (PDF)</label>
          <input
            type="file" accept="application/pdf"
            onChange={handleFileChange}
            className="block border p-2 w-full rounded"
          />
          {uploading && <span className="text-sm text-gray-500 mt-1 block">⏳ Uploading resume...</span>}
          {profile.resumeUrl && (
            <a href={profile.resumeUrl} target="_blank" rel="noreferrer"
              className="text-blue-600 underline text-sm mt-1 block">
              📄 View current resume
            </a>
          )}
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg shadow 
            hover:bg-blue-700 transition disabled:opacity-50 font-semibold text-lg"
        >
          {saving ? '⏳ Saving...' : '💾 Save Profile'}
        </button>
      </form>
    </>
  );
};