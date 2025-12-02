import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Send, Sparkles, Tag, Layers, Type, Wand2 } from 'lucide-react'; // Added Wand2
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

export default function IdeaForm({ onIdeaSubmitted, initialData }) {
  // Initialize with AI data if present
  const [formData, setFormData] = useState({ 
    title: initialData?.title || '', 
    category: initialData?.category || 'General', 
    tags: initialData?.tags || '' 
  });
  const [description, setDescription] = useState(initialData?.description || '');
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false); // Loading state for Rewrite

  // Update form if initialData changes (e.g. re-opening modal)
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
    if (!formData.title && !description) return alert("Enter some text first!");
    
    setAiLoading(true);
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_BASE}/ai/rewrite`, {
        title: formData.title,
        description: description.replace(/<[^>]*>?/gm, '') // Strip HTML for AI
      });

      setFormData(prev => ({ ...prev, title: res.data.title }));
      setDescription(res.data.description);
    } catch (err) {
      alert("AI Rewrite failed. Try again.");
    }
    setAiLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) return alert("Description is required");
    
    setLoading(true);
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE}/ideas`, { 
        ...formData, description 
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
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
      <div className="flex justify-between items-start mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl text-white shadow-lg">
            <Sparkles size={24} />
          </div>
          <div>
             <h3 className="font-bold text-xl dark:text-white text-slate-900">Share your vision</h3>
             <p className="text-sm text-slate-500">Detailed ideas get more votes.</p>
          </div>
        </div>

        {/* AI REWRITE BUTTON */}
        <button 
          type="button"
          onClick={handleRewrite}
          disabled={aiLoading}
          className="flex items-center gap-2 px-4 py-2 bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 rounded-full text-sm font-bold hover:bg-purple-500/20 transition-all disabled:opacity-50"
        >
          {aiLoading ? <Wand2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
          {aiLoading ? 'Polishing...' : 'Rewrite with AI'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ... Title Input (Same as before) ... */}
        <div>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            <Type size={14} /> Title
          </label>
          <input 
            className="input-modern text-lg font-semibold bg-slate-50 dark:bg-[#151515] py-4" 
            value={formData.title}
            onChange={e => setFormData({...formData, title: e.target.value})}
            required
          />
        </div>

        {/* ... Category/Tags Grid (Same as before) ... */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* ... (Copy from previous code) ... */}
           <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Category</label>
            <select 
                className="input-modern appearance-none cursor-pointer bg-slate-50 dark:bg-[#151515]"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
            >
                <option>General</option><option>Tech</option><option>Education</option>
            </select>
           </div>
           <div>
             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Tags</label>
             <input className="input-modern bg-slate-50 dark:bg-[#151515]" value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} />
           </div>
        </div>
        
        {/* Description */}
        <div className="flex-1 flex flex-col min-h-[300px]">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Description</label>
          <div className="flex-1 bg-slate-50 dark:bg-[#151515] rounded-xl overflow-hidden text-black dark:text-white border border-slate-200 dark:border-neutral-800 flex flex-col">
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