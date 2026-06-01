import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, GraduationCap, User, Briefcase, PlusCircle } from 'lucide-react';

export const Layout: React.FC = () => {
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const navLinkClass = (path: string) => 
    `flex items-center px-4 py-3 rounded-lg transition-colors ${location.pathname === path ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-700 hover:bg-gray-50'}`;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-white border-r border-gray-200 flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <GraduationCap className="h-8 w-8 text-indigo-600 mr-2" />
          <span className="text-xl font-bold text-gray-900">PlacementHub</span>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          <Link to="/" className={navLinkClass('/')}>
            <Briefcase className="h-5 w-5 mr-3" /> Dashboard
          </Link>
          <Link to="/profile" className={navLinkClass('/profile')}>
            <User className="h-5 w-5 mr-3" /> My Profile
          </Link>
          <Link to="/jobs" className={navLinkClass('/jobs')}>
            <Briefcase className="h-5 w-5 mr-3" /> Job Openings
          </Link>
          <Link to="/post-job" className={navLinkClass('/post-job')}>
            <PlusCircle className="h-5 w-5 mr-3" /> Post Job (HR)
          </Link>
        </nav>
        <div className="p-4 border-t border-gray-200">
          <button onClick={handleLogout} className="flex items-center w-full px-4 py-2 text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors">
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
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">{currentUser?.email}</span>
            <div className="h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold">
              {currentUser?.email?.charAt(0).toUpperCase() || 'U'}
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