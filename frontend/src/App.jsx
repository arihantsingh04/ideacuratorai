import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import IdeaForm from './components/IdeaForm'; 
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { UIProvider, useUI } from './context/UIContext'; 
import { X } from 'lucide-react';

// Separate component to handle the global modal logic
function GlobalModal() {
  const { isModalOpen, closeModal, modalData } = useUI(); // Get modalData from context

  if (!isModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={closeModal}
      ></div>
      
      {/* Max width set to 5xl for a wide, comfortable writing area */}
      <div className="relative w-full max-w-5xl bg-white dark:bg-[#0a0a0a] rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/5">
          <h2 className="text-2xl font-bold dark:text-white text-slate-900">
            {modalData ? "Curated Submission" : "New Submission"}
          </h2>
          <button onClick={closeModal} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 transition-colors">
            <X size={24} className="text-slate-500" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-8 overflow-y-auto custom-scrollbar">
           {/* Pass modalData (from AI) as initialData to the form */}
           <IdeaForm 
             initialData={modalData} 
             onIdeaSubmitted={() => { closeModal(); window.location.reload(); }} 
           />
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 dark:bg-black">
        <Navbar />
        {/* Added pt-28 to push content below floating navbar */}
        <div className="pt-28 container mx-auto px-4 py-8"> 
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile/:id" element={<Profile />} />
          </Routes>
        </div>
        <GlobalModal />
      </div>
    </BrowserRouter>
  );
}

// Wrap with all providers
export default function AppWrapper() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UIProvider>
           <App />
        </UIProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}