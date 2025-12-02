import React, { useEffect, useState, useLayoutEffect, useRef } from 'react';
import axios from 'axios';
import gsap from 'gsap';
import IdeaCard from '../components/IdeaCard';
import SkeletonCard from '../components/SkeletonCard';
import { Search, Filter, TrendingUp, Plus, Sparkles, ArrowDown } from 'lucide-react';
import { useUI } from '../context/UIContext';

export default function Home() {
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', search: '', sort: 'newest' });
  const [curating, setCurating] = useState(false); // Loading state for AI button
  
  const { openModal } = useUI(); 
  
  const topIdeas = [...ideas].sort((a, b) => b.votes - a.votes).slice(0, 3);

  // Typewriter State
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(150);
  const words = ["IDEAS.", "INNOVATION.", "FUTURE.", "CHANGE."];

  // Refs for Animation
  const heroRef = useRef(null);
  const deckRef = useRef(null);

  const fetchIdeas = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams(filters).toString();
      const res = await axios.get(`${import.meta.env.VITE_API_BASE}/ideas?${query}`);
      setIdeas(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => setLoading(false), 500);
    }
  };

  useEffect(() => { fetchIdeas(); }, [filters]);

  // AI Curation Handler
  const handleAICuration = async () => {
    setCurating(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE}/ai/generate`);
      // Open modal with the AI-generated data
      openModal(res.data);
    } catch (err) {
      console.error("AI Error:", err);
      // Show the actual error message from the backend if available
      const errorMessage = err.response?.data?.message || "AI Service Unavailable. Check backend logs.";
      alert(errorMessage);
    }
    setCurating(false);
  };

  // Typewriter Effect Logic
  useEffect(() => {
    const handleType = () => {
      const i = loopNum % words.length;
      const fullText = words[i];

      setDisplayText(isDeleting 
        ? fullText.substring(0, displayText.length - 1) 
        : fullText.substring(0, displayText.length + 1)
      );

      setTypingSpeed(isDeleting ? 50 : 150);

      if (!isDeleting && displayText === fullText) {
        setTimeout(() => setIsDeleting(true), 1500);
      } else if (isDeleting && displayText === '') {
        setIsDeleting(false);
        setLoopNum(loopNum + 1);
      }
    };

    const timer = setTimeout(handleType, typingSpeed);
    return () => clearTimeout(timer);
  }, [displayText, isDeleting, loopNum]);

  // GSAP Entrance Animations
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      
      tl.from(".corner-text", { opacity: 0, duration: 1, delay: 0.2 });

      tl.from(".hero-buttons", { 
        y: 20, opacity: 0, duration: 0.8, ease: "power2.out" 
      }, "-=0.5");

      if (deckRef.current) {
        tl.from(deckRef.current.children, {
          y: 50, opacity: 0, duration: 0.8, stagger: 0.2, ease: "power3.out"
        }, "-=0.2");
      }
    });
    return () => ctx.revert();
  }, [loading]); 

  return (
    <div className="relative min-h-screen pb-20 dark:bg-black bg-slate-50 overflow-x-hidden">
      
      {/* --- HERO SECTION --- */}
      <div ref={heroRef} className="relative flex flex-col items-center pt-18 pb-20">
        
        {/* Corner Anchors */}
        <div className="corner-text absolute top-8 left-8 text-xs font-bold uppercase tracking-widest opacity-40 hidden md:block dark:text-white text-black">
          Est. 2025
        </div>
        <div className="corner-text absolute top-8 right-8 text-xs font-bold uppercase tracking-widest opacity-40 hidden md:block dark:text-white text-black">
          Beta v1.0
        </div>
        <div className="corner-text absolute left-8 top-1/2 -translate-y-1/2 -rotate-90 text-xs font-bold uppercase tracking-widest opacity-40 hidden md:block dark:text-white text-black origin-left">
          Community
        </div>
        <div className="corner-text absolute right-8 top-1/2 -translate-y-1/2 rotate-90 text-xs font-bold uppercase tracking-widest opacity-40 hidden md:block dark:text-white text-black origin-right">
          Innovation
        </div>

        {/* Main Typography (Typewriter) */}
        <div className="z-10 text-center mb-10 min-h-[160px] md:min-h-[240px] flex flex-col justify-center">
           <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-black/10 dark:border-white/10 mb-4 opacity-60 mx-auto">
             <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
             <span className="text-[10px] font-bold uppercase tracking-widest dark:text-white text-black">Live Feed</span>
           </div>
           
           <h1 className="text-[8vw] leading-[0.9] font-black tracking-tighter dark:text-white text-black select-none mix-blend-difference">
             {displayText}
             <span className="cursor-blink font-light text-blue-500">|</span>
           </h1>
        </div>

        {/* Buttons Row */}
        <div className="hero-buttons flex justify-center gap-4 mb-16 relative z-20">
            {/* Standard Submit Button */}
            <button 
              onClick={() => openModal()} 
              className="px-8 py-3 bg-blue-600 text-white rounded-full font-bold hover:bg-blue-700 transition-all hover:scale-105 shadow-[0_0_40px_-10px_rgba(37,99,235,0.5)]"
            >
              Submit Idea
            </button>
            
            {/* AI Curate Button */}
            <button 
              onClick={handleAICuration}
              disabled={curating}
              className="px-8 py-3 border border-black/20 dark:border-white/20 rounded-full font-bold dark:text-white text-black hover:bg-black/5 dark:hover:bg-white/5 transition-all flex items-center gap-2 backdrop-blur-sm disabled:opacity-50 disabled:cursor-wait"
            >
              {curating ? <Sparkles size={16} className="animate-spin" /> : <Sparkles size={16} />} 
              {curating ? "Generating..." : "Curate with AI"}
            </button>
        </div>

        {/* TOP IDEAS DECK (Flat, Uniform Grid) */}
        <div className="w-full max-w-6xl px-4">
           <div className="flex items-center gap-2 mb-6 justify-center opacity-80">
              <span className="text-xs font-bold uppercase tracking-widest dark:text-white text-black">Trending Now</span>
              <div className="h-px w-12 bg-black/20 dark:bg-white/20"></div>
           </div>

           <div ref={deckRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
             {loading ? (
                [...Array(3)].map((_, i) => <SkeletonCard key={`skel-${i}`} />)
             ) : (
                topIdeas.map((idea, i) => (
                  <div key={idea._id} className="h-full"> 
                     <div className="glass-panel p-8 rounded-[2rem] border dark:border-white/10 bg-white/80 dark:bg-[#111] h-80 flex flex-col justify-between group shadow-xl hover:shadow-2xl hover:border-blue-500/30 transition-all duration-300 hover:-translate-y-2 relative overflow-hidden">
                        
                        {/* Soft Glow Background */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-blue-500/10 transition-all"></div>

                        <div>
                          <div className="flex justify-between items-start mb-6">
                            <span className="text-xs font-bold opacity-50 uppercase tracking-wider dark:text-white border border-current px-2 py-1 rounded-full">#{i + 1}</span>
                            <div className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-sm font-bold dark:text-white backdrop-blur-md">
                               {idea.votes}
                            </div>
                          </div>
                          <h3 className="text-2xl font-bold leading-tight line-clamp-3 dark:text-white text-black mb-2 group-hover:text-blue-500 transition-colors">
                            {idea.title}
                          </h3>
                        </div>
                        <div className="flex gap-2">
                           {idea.tags.slice(0,2).map(tag => (
                             <span key={tag} className="px-3 py-1 text-[10px] uppercase font-bold border border-black/10 dark:border-white/10 rounded-full dark:text-white bg-transparent">
                               {tag}
                             </span>
                           ))}
                        </div>
                     </div>
                  </div>
                ))
             )}
           </div>
        </div>
      </div>

      {/* --- STANDARD FEED SECTION --- */}
      <div className="container mx-auto px-4 pt-10 border-t border-black/5 dark:border-white/5">
         <div className="flex items-center gap-4 mb-8 opacity-50 justify-center mt-10">
            <ArrowDown className="animate-bounce dark:text-white text-black" />
            <span className="text-xs font-bold uppercase tracking-widest dark:text-white text-black">Full Database</span>
         </div>

        {/* Filter Bar */}
        <div className="sticky top-24 z-30 glass-panel p-2 rounded-2xl flex flex-col md:flex-row gap-2 items-center justify-between mb-8 shadow-2xl backdrop-blur-xl border dark:border-white/10">
          <div className="flex items-center dark:bg-[#151515] bg-slate-100 rounded-xl px-4 py-3 flex-1 w-full">
            <Search size={18} className="text-slate-400 mr-2" />
            <input 
              className="bg-transparent border-none focus:ring-0 w-full outline-none dark:text-white text-slate-800 placeholder-slate-400 text-sm font-medium"
              placeholder="Search ideas..."
              onChange={(e) => setFilters({...filters, search: e.target.value})}
            />
          </div>
          
          <div className="flex gap-2 w-full md:w-auto">
             <select 
               className="bg-transparent text-sm font-bold dark:text-white text-black px-4 py-3 outline-none cursor-pointer"
               onChange={(e) => setFilters({...filters, category: e.target.value})}
             >
               <option value="">Category: All</option>
               <option>General</option>
               <option>Tech</option>
               <option>Education</option>
             </select>
             
             <div className="w-px h-6 bg-slate-300 dark:bg-white/10 my-auto"></div>

             <select 
               className="bg-transparent text-sm font-bold dark:text-white text-black px-4 py-3 outline-none cursor-pointer"
               onChange={(e) => setFilters({...filters, sort: e.target.value})}
             >
               <option value="newest">Sort: Newest</option>
               <option value="votes">Sort: Popular</option>
             </select>
          </div>
        </div>

        {/* The Grid */}
        <div className="grid gap-4 mb-20">
          {loading ? (
             [...Array(3)].map((_, i) => <SkeletonCard key={i} />)
          ) : (
            ideas.map(idea => (
              <IdeaCard key={idea._id} idea={idea} refreshIdeas={fetchIdeas} isAdmin={false} />
            ))
          )}
        </div>
      </div>

      {/* Mobile Floating Action Button */}
      <button 
        onClick={() => openModal()} 
        className="md:hidden fixed bottom-6 right-6 p-4 bg-blue-600 text-white rounded-full shadow-lg shadow-blue-500/40 z-40 hover:scale-110 transition-transform"
      >
        <Plus size={24} />
      </button>

    </div>
  );
}