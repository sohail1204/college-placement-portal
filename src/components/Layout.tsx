import React, { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { LogOut, GraduationCap, User, Briefcase, PlusCircle, FileText, Bell, LayoutDashboard } from 'lucide-react';

export const Layout: React.FC = () => {
  const { logout, currentUser, userRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(
      collection(db, 'notifications'), 
      where('userId', '==', currentUser.uid),
      where('isRead', '==', false)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUnreadCount(snapshot.docs.length);
    });
    return () => unsubscribe();
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const navLinkClass = (path: string) =>
  `flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
    location.pathname === path
      ? 'bg-blue-700 text-white font-semibold shadow-md'
      : 'text-blue-100 hover:bg-blue-800 hover:text-white'
  }`;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-blue-900 text-white flex-col hidden md:flex shadow-xl">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <GraduationCap className="h-8 w-8 text-white mr-2" />
          <span className="text-xl font-bold text-white">PlacementHub</span>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          <Link to="/" className={navLinkClass('/')}>
            <div className="flex items-center"><Briefcase className="h-5 w-5 mr-3" /> Dashboard</div>
          </Link>
          {userRole === 'admin' && (
            <Link to="/tpo-dashboard" className={navLinkClass('/tpo-dashboard')}>
              <div className="flex items-center"><LayoutDashboard className="h-5 w-5 mr-3" /> TPO Dashboard</div>
            </Link>
          )}
          {userRole === 'student' && (
            <Link to="/profile" className={navLinkClass('/profile')}>
              <div className="flex items-center"><User className="h-5 w-5 mr-3" /> My Profile</div>
            </Link>
          )}
          <Link to="/jobs" className={navLinkClass('/jobs')}>
            <div className="flex items-center"><Briefcase className="h-5 w-5 mr-3" /> Job Openings</div>
          </Link>
          {userRole === 'student' && (
            <Link to="/applications" className={navLinkClass('/applications')}>
              <div className="flex items-center"><FileText className="h-5 w-5 mr-3" /> My Applications</div>
            </Link>
          )}
          {userRole === 'hr' && (
            <Link to="/post-job" className={navLinkClass('/post-job')}>
              <div className="flex items-center"><PlusCircle className="h-5 w-5 mr-3" /> Post Job</div>
            </Link>
          )}
          <Link to="/notifications" className={navLinkClass('/notifications')}>
            <div className="flex items-center"><Bell className="h-5 w-5 mr-3" /> Notifications</div>
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount}</span>
            )}
          </Link>
        </nav>
        <div className="p-4 border-t border-gray-200">
          <button onClick={handleLogout} className="flex items-center w-full px-4 py-2 text-blue-100 hover:bg-red-500 hover:text-white rounded-lg transition-colors">
            <LogOut className="h-5 w-5 mr-3" /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
          <div className="md:hidden flex items-center">
            <GraduationCap className="h-8 w-8 text-indigo-600 mr-2" />
            <span className="text-xl font-bold text-gray-900">PlacementHub</span>
          </div>
          <div className="flex-1" />
          <div className="flex items-center space-x-6">
            <Link to="/notifications" className="relative text-gray-600 hover:text-indigo-600 transition-colors">
              <Bell className="h-6 w-6" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </Link>
            <div className="flex items-center space-x-3 border-l border-gray-200 pl-6">
              <span className="text-sm text-gray-600 hidden sm:block">{currentUser?.email}</span>
              <div className="h-8 w-8 bg-blue-700 rounded-full flex items-center justify-center text-white font-bold">
                {currentUser?.email?.charAt(0).toUpperCase() || 'U'}
              </div>
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
};