import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User } from '../types';

interface Props {
  user: User;
  setUser: (u: User | null) => void;
}

const Navbar: React.FC<Props> = ({ user, setUser }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path ? "text-horus-blue font-bold bg-blue-50" : "text-slate-600 hover:text-horus-blue hover:bg-gray-50";

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-gradient-to-br from-horus-blue to-blue-900 rounded-lg flex items-center justify-center text-horus-gold shadow-lg group-hover:rotate-3 transition-transform duration-300">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-extrabold text-horus-blue leading-none tracking-tight">EduRoute</h1>
            <span className="text-[10px] text-horus-gold font-bold tracking-widest uppercase">Decision Support</span>
          </div>
        </Link>
        
        <nav className="flex items-center gap-1 md:gap-2">
          <Link to="/dashboard" className={`px-4 py-2 rounded-full text-sm transition-all ${isActive('/dashboard')}`}>Dashboard</Link>
          <Link to="/colleges" className={`px-4 py-2 rounded-full text-sm transition-all ${isActive('/colleges')}`}>Colleges</Link>
          <Link to="/map" className={`px-4 py-2 rounded-full text-sm transition-all ${isActive('/map')}`}>Map</Link>
          {user.role === 'admin' && <Link to="/admin" className={`px-4 py-2 rounded-full text-sm transition-all ${isActive('/admin')}`}>Admin</Link>}
          
          <div className="h-6 w-px bg-gray-200 mx-2"></div>
          
          <div className="flex items-center gap-3 pl-2">
            <div className="text-right hidden sm:block leading-tight">
              <div className="text-sm font-bold text-slate-800">{user.full_name}</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">{user.role}</div>
            </div>
            <button onClick={logout} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-full transition-colors" title="Logout">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
              </svg>
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
