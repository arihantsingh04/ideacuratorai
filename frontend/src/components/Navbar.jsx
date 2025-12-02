import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lightbulb, LogOut, Moon, Sun, LayoutDashboard, Bell, User, Plus } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import axios from 'axios';

export default function Navbar() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { openModal } = useUI(); 
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user) {
      axios.get(`${import.meta.env.VITE_API_BASE}/auth/notifications`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      .then(res => setNotifications(res.data))
      .catch(err => console.log(err));
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    // Floats over the hero
    <div className="fixed top-8 left-1/2 -translate-x-1/2 w-fit z-50">
      <nav className="rounded-full border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#050505]/80 backdrop-blur-md px-6 py-2 shadow-2xl transition-all duration-300">
        <div className="flex items-center gap-6 md:gap-8">
          
          {/* Logo (Icon Only for Minimal Look) */}
          <Link to="/" className="group">
            <div className="p-1.5 bg-white dark:bg-white text-black rounded-full shadow-lg group-hover:scale-110 transition-all duration-300">
              <Lightbulb size={16} fill="black" />
            </div>
          </Link>

          {/* Links / Text */}
          <div className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            <Link to="/" className="hover:text-black dark:hover:text-white transition-colors">Feed</Link>
            <span className="opacity-20">/</span>
            <button onClick={openModal} className="hover:text-black dark:hover:text-white transition-colors">Submit</button>
            <span className="opacity-20">/</span>
            <Link to={user ? `/profile/${user.id}` : "/login"} className="hover:text-black dark:hover:text-white transition-colors">Profile</Link>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {user ? (
              <>
                 {/* Mobile Add Button */}
                <button onClick={openModal} className="md:hidden p-1.5 text-blue-500 hover:bg-blue-500/10 rounded-full">
                  <Plus size={18} />
                </button>

                <button onClick={handleLogout} className="p-1.5 rounded-full hover:bg-red-500/10 text-red-500 transition-colors">
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <Link to="/login" className="px-4 py-1.5 bg-white dark:bg-white text-black rounded-full text-xs font-bold hover:scale-105 transition-transform">
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}