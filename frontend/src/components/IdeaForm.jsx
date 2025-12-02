import React, { useState, useEffect } from 'react';
import { aiAPI, ideasAPI } from '../services/api'; // Use centralized API
import { Send, Sparkles, Type, Wand2, Tag as TagIcon, Loader2 } from 'lucide-react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

export default function IdeaForm({ onIdeaSubmitted, initialData }) {
  const [formData, setFormData] = useState({ 
    title: initialData?.title || '', 
    category: initialData?.category || 'General', 
    tags: initialData?.tags || '' 
  });
  const [description, setDescription] = useState(initialData?.description || '');
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false); // Rewrite loading
  const [tagLoading, setTagLoading] = useState(false); // Tag loading

  useEffect(() => {
    if (initialData) {
      setFormData({ 
        title: initialData.title, 
        category: initialData.category, 
        tags: initialData.tags 
      });
      setDescription(initialData.description);
    }
  }, [initialData]);

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, false] }],
      ['bold', 'italic', 'underline'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['clean']
    ],
  };

  // --- REWRITE FUNCTION ---
  const handleRewrite = async () => {
    if (!description) return alert("Enter some description text first!");
    
    setAiLoading(true);
    try {
      const res = await aiAPI.rewrite({
        title: formData.title,
        description: description.replace(/<[^>]*>?/gm, '') // Strip HTML for AI context
      });
      // We only update description as per user flow
      setDescription(res.data.description);
    } catch (err) {
      alert("AI Rewrite failed. Try again.");
    }
    setAiLoading(false);
  };

  // --- AUTO TAG FUNCTION ---
  const handleAutoTag = async () => {
    if (!description) return alert("Enter a description to generate tags.");
    
    setTagLoading(true);
    try {
      // Clean description for API
      const cleanDesc = description.replace(/<[^>]*>?/gm, '');
      const res = await aiAPI.suggestTags(cleanDesc);
      
      // AI returns array, join it with commas
      const newTags = res.data.tags.join(', ');
      setFormData(prev => ({ ...prev, tags: newTags }));
    } catch (err) {
      console.error(err);
      alert("Failed to generate tags.");
    }
    setTagLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) return alert("Description is required");
    
    setLoading(true);
    try {
      await ideasAPI.create({ ...formData, description });
      setFormData({ title: '', category: 'General', tags: '' });
      setDescription('');
      onIdeaSubmitted();
    } catch (err) {
      alert('Error submitting idea');
    }
    setLoading(false);
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl text-white shadow-lg">
          <Sparkles size={24} />
        </div>
        <div>
           <h3 className="font-bold text-xl dark:text-white text-slate-900">Share your vision</h3>
           <p className="text-sm text-slate-500">Detailed ideas get more votes.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            <Type size={14} /> Title
          </label>
          <input 
            className="input-modern text-lg font-semibold bg-slate-50 dark:bg-[#151515] py-4" 
            value={formData.title}
            onChange={e => setFormData({...formData, title: e.target.value})}
            placeholder="e.g. Uber for Dog Walking"
            required
          />
        </div>

        {/* Category & Tags */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Category</label>
            <select 
                className="input-modern appearance-none cursor-pointer bg-slate-50 dark:bg-[#151515]"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
            >
                <option>General</option><option>Tech</option><option>Education</option><option>Health</option><option>Finance</option>
            </select>
           </div>
           
           <div>
             <div className="flex justify-between items-center mb-2">
               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tags</label>
               {/* Auto-Tag Button */}
               <button 
                 type="button" 
                 onClick={handleAutoTag}
                 disabled={tagLoading}
                 className="text-[10px] font-bold text-purple-500 hover:text-purple-600 flex items-center gap-1 disabled:opacity-50"
               >
                 {tagLoading ? <Loader2 size={10} className="animate-spin"/> : <Sparkles size={10}/>}
                 AUTO-GENERATE
               </button>
             </div>
             <input 
               className="input-modern bg-slate-50 dark:bg-[#151515]" 
               value={formData.tags} 
               onChange={e => setFormData({...formData, tags: e.target.value})} 
               placeholder="comma, separated, tags"
             />
           </div>
        </div>
        
        {/* Description Editor with Internal AI Button */}
        <div className="flex-1 flex flex-col min-h-[300px]">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Description</label>
          
          <div className="relative flex-1 bg-slate-50 dark:bg-[#151515] rounded-xl overflow-hidden text-black dark:text-white border border-slate-200 dark:border-neutral-800 flex flex-col">
             
             {/* Rewrite Button (Inside Editor) */}
             <button 
               type="button"
               onClick={handleRewrite}
               disabled={aiLoading}
               className="absolute top-2 right-2 z-10 p-2 bg-white/80 dark:bg-black/50 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-lg text-purple-600 dark:text-purple-400 hover:scale-105 transition-all shadow-sm group"
               title="Rewrite with AI"
             >
               {aiLoading ? (
                 <Loader2 size={16} className="animate-spin" />
               ) : (
                 <div className="flex items-center gap-2">
                    <Wand2 size={16} />
                    <span className="text-xs font-bold max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 whitespace-nowrap">
                      Polishing...
                    </span>
                 </div>
               )}
             </button>

             <ReactQuill 
                theme="snow"
                value={description} 
                onChange={setDescription} 
                modules={modules}
                placeholder="Describe the details..."
                className="flex-1 flex flex-col h-[350px]" 
             />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex justify-end">
          <button disabled={loading} className="btn-gradient px-8 py-3 text-lg flex items-center gap-2 hover:scale-[1.02] shadow-xl">
            {loading ? 'Submitting...' : <><Send size={20} /> Launch Idea</>}
          </button>
        </div>
      </form>
    </div>
  );
}