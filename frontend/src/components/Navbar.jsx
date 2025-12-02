import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Lightbulb, LogOut, Moon, Sun, Plus, ShieldCheck, User } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { openModal } = useUI(); 

  // Hide Navbar on Auth Pages
  if (['/login', '/register', '/admin/login'].includes(location.pathname)) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Determine display name
  const displayName = user?.role === 'admin' ? 'Admin' : user?.name?.split(' ')[0];

  return (
    // Floats over the hero
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-5xl px-4">
      <nav className="mx-auto rounded-full border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050505]/80 backdrop-blur-md pl-6 pr-3 py-2.5 shadow-2xl transition-all duration-300 flex items-center justify-between">
        
        {/* Left Section: Brand (Flex-1 ensures symmetry) */}
        <div className="flex-1 flex items-center justify-start gap-3">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="p-2 bg-gradient-to-tr from-blue-600 to-purple-600 text-white rounded-full shadow-lg group-hover:scale-110 transition-transform duration-300">
              <Lightbulb size={18} fill="currentColor" className="text-white" />
            </div>
            <span className="font-bold tracking-tight text-slate-900 dark:text-white hidden sm:block">
              IdeaPortal
            </span>
          </Link>
        </div>

        {/* Center Section: Navigation Links */}
        <div className="hidden md:flex items-center justify-center gap-1 bg-slate-100 dark:bg-white/5 p-1 rounded-full border border-slate-200 dark:border-white/5">
          <Link to="/" className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-white dark:hover:bg-white/10 transition-all">
            Feed
          </Link>
          
          <button onClick={() => openModal()} className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-white dark:hover:bg-white/10 transition-all">
            Submit
          </button>

          {/* Admin Dashboard Link */}
          {user?.role === 'admin' && (
             <Link to="/admin" className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-purple-600 hover:text-purple-700 bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 transition-all flex items-center gap-1">
               <ShieldCheck size={12} /> Admin
             </Link>
          )}
        </div>

        {/* Right Section: User Actions (Flex-1 ensures symmetry) */}
        <div className="flex-1 flex items-center justify-end gap-2 sm:gap-4">
          
          {user && (
            <div className="hidden sm:flex flex-col items-end leading-none mr-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Hello,</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[80px]">{displayName}</span>
            </div>
          )}

          <div className="flex items-center gap-1 sm:gap-2">
            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-colors">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {user ? (
              <>
                {/* Mobile Add Button */}
                <button onClick={() => openModal()} className="md:hidden p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors">
                  <Plus size={20} />
                </button>

                <Link to={`/profile/${user.id}`} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-colors hidden md:block" title="Profile">
                  <User size={18} />
                </Link>

                <div className="w-px h-6 bg-slate-200 dark:bg-white/10 mx-1 hidden sm:block"></div>

                <button onClick={handleLogout} className="p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors" title="Logout">
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <Link to="/login" className="ml-2 px-5 py-2 bg-black dark:bg-white text-white dark:text-black rounded-full text-xs font-bold hover:scale-105 transition-transform shadow-lg">
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}