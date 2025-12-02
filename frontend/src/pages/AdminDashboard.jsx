import { useEffect, useState, useMemo } from 'react';
import { ideasAPI, userAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { BarChart, Users, Calendar, CheckCircle, XCircle, Eye, Inbox, X, Clock, Trash2, Tag } from 'lucide-react';
import React from 'react';

// --- Expanded Card Modal ---
function ExpandedIdeaModal({ idea, onClose, onUpdateStatus, onDelete }) {
  if (!idea) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#0a0a0a] rounded-2xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-white/5 flex justify-between items-start bg-slate-50/50 dark:bg-white/5">
          <div>
            <span className={`text-[10px] font-bold px-2 py-1 rounded-full border uppercase tracking-wider mb-3 inline-block
              ${idea.status === 'Approved' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 
                idea.status === 'Rejected' ? 'bg-red-500/10 text-red-600 border-red-500/20' : 
                'bg-blue-500/10 text-blue-600 border-blue-500/20'}`}>
              {idea.status}
            </span>
            <h2 className="text-2xl font-bold dark:text-white text-slate-900 leading-tight">{idea.title}</h2>
            <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
               <span>{new Date(idea.createdAt).toLocaleDateString()}</span>
               <span>•</span>
               <span className="font-semibold text-blue-500">{idea.category}</span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-white/10 rounded-full transition-colors">
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
           <div 
             className="prose dark:prose-invert max-w-none text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
             dangerouslySetInnerHTML={{ __html: idea.description }} 
           />
           
           <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-slate-100 dark:border-white/5">
             {idea.tags.map(tag => (
               <span key={tag} className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400">
                 <Tag size={12} /> {tag}
               </span>
             ))}
           </div>
        </div>

        {/* Action Footer */}
        <div className="p-4 bg-slate-50 dark:bg-neutral-900/50 border-t border-slate-200 dark:border-white/5 flex flex-col sm:flex-row gap-3 justify-between items-center">
           <button 
             onClick={() => { if(confirm('Delete?')) onDelete(idea._id); }}
             className="text-slate-400 hover:text-red-500 text-xs font-bold flex items-center gap-1 px-3 py-2"
           >
             <Trash2 size={14} /> Delete
           </button>

           <div className="flex gap-2 w-full sm:w-auto">
             <button onClick={() => onUpdateStatus(idea._id, 'In Review')} className="flex-1 sm:flex-none px-4 py-2 bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 rounded-lg text-sm font-bold border border-blue-200 dark:border-blue-900/50 hover:brightness-110">
               Review
             </button>
             <button onClick={() => onUpdateStatus(idea._id, 'Rejected')} className="flex-1 sm:flex-none px-4 py-2 bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 rounded-lg text-sm font-bold border border-red-200 dark:border-red-900/50 hover:brightness-110">
               Reject
             </button>
             <button onClick={() => onUpdateStatus(idea._id, 'Approved')} className="flex-1 sm:flex-none px-6 py-2 bg-green-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-green-500/20 hover:brightness-110">
               Approve
             </button>
           </div>
        </div>
      </div>
    </div>
  );
}

// --- Compact Card for Grid ---
const CompactIdeaCard = ({ idea, onClick }) => {
  const statusColors = {
    'Submitted': 'bg-yellow-500',
    'In Review': 'bg-blue-500',
    'Approved': 'bg-green-500',
    'Rejected': 'bg-red-500'
  };

  return (
    <div 
      onClick={() => onClick(idea)}
      className="group relative h-48 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/5 rounded-2xl p-5 cursor-pointer hover:border-blue-500/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
    >
      <div className={`absolute top-0 left-0 w-1 h-full ${statusColors[idea.status] || 'bg-slate-500'} opacity-50 group-hover:opacity-100 transition-opacity`}></div>
      
      <div>
        <div className="flex justify-between items-start mb-3 pl-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{idea.category}</span>
          <span className="text-[10px] font-bold bg-slate-100 dark:bg-white/10 px-2 py-0.5 rounded text-slate-500">{idea.status}</span>
        </div>
        <h3 className="text-lg font-bold dark:text-white text-slate-900 leading-snug line-clamp-2 pl-2 group-hover:text-blue-500 transition-colors">
          {idea.title}
        </h3>
      </div>

      <div className="pl-2">
        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-3 opacity-80" dangerouslySetInnerHTML={{ __html: idea.description.replace(/<[^>]*>?/gm, '') }} />
        <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
           <Eye size={14} /> <span>Click to view details</span>
        </div>
      </div>
    </div>
  );
};

// --- Simple Chart Component ---
const SimpleBarChart = ({ data, colorClass }) => {
  if (!data || data.length === 0) return <div className="text-xs text-slate-400 py-8 text-center">No data available</div>;
  const maxVal = Math.max(...data.map(d => d.value)) || 1;

  return (
    <div className="flex items-end gap-2 h-32 w-full pt-4 pb-2">
      {data.map((item, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
          <div className="relative w-full h-full flex items-end justify-center">
             <div 
              className={`w-full max-w-[20px] rounded-t-sm transition-all duration-500 ${colorClass} opacity-60 group-hover:opacity-100 min-h-[4px]`}
              style={{ height: `${(item.value / maxVal) * 100}%` }}
            ></div>
          </div>
          <span className="text-[9px] font-bold text-slate-400 truncate w-full text-center">{item.label}</span>
        </div>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const [ideas, setIdeas] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const [ideasRes, usersRes] = await Promise.all([
        ideasAPI.getAll({}),
        userAPI.getAll()
      ]);
      setIdeas(ideasRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('token')) navigate('/login');
    else fetchData();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    await ideasAPI.updateStatus(id, status);
    fetchData();
    setSelectedIdea(prev => ({ ...prev, status })); // Optimistic update in modal
    // Optional: Close modal after approval? setSelectedIdea(null);
  };

  const handleDelete = async (id) => {
    await ideasAPI.delete(id);
    fetchData();
    setSelectedIdea(null);
  };

  // --- ANALYTICS ---
  const stats = useMemo(() => {
    if (!ideas.length) return null;
    const categoryCount = {};
    ideas.forEach(i => { const cat = i.category || 'Other'; categoryCount[cat] = (categoryCount[cat] || 0) + 1; });
    const categoryData = Object.keys(categoryCount).map(k => ({ label: k, value: categoryCount[k] }));

    const dateCount = {};
    for(let d=6; d>=0; d--){
        const date = new Date(); date.setDate(date.getDate() - d);
        const str = date.toLocaleDateString('en-US', { weekday: 'short' }); dateCount[str] = 0;
    }
    ideas.forEach(i => {
      const date = new Date(i.createdAt).toLocaleDateString('en-US', { weekday: 'short' });
      if (dateCount[date] !== undefined) dateCount[date]++;
    });
    const dateData = Object.keys(dateCount).map(k => ({ label: k, value: dateCount[k] }));

    const userSubmissionCount = {};
    ideas.forEach(i => { if (i.createdBy) userSubmissionCount[i.createdBy] = (userSubmissionCount[i.createdBy] || 0) + 1; });
    const topUsers = users.map(u => ({ ...u, ideaCount: userSubmissionCount[u._id] || 0 })).sort((a, b) => b.ideaCount - a.ideaCount).slice(0, 5);

    return { categoryData, dateData, topUsers };
  }, [ideas, users]);

  // --- SECTIONS ---
  const actionRequired = ideas.filter(i => ['Submitted', 'In Review'].includes(i.status));
  const history = ideas.filter(i => ['Approved', 'Rejected'].includes(i.status));

  if (loading) return <div className="flex h-screen items-center justify-center text-slate-500">Loading Dashboard...</div>;

  return (
    <div className="min-h-screen pb-20 container mx-auto px-4 pt-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 pb-6 border-b border-slate-200 dark:border-white/5">
         <div>
            <h1 className="text-3xl font-bold dark:text-white text-slate-900">Admin Dashboard</h1>
            <p className="text-sm text-slate-500 mt-1">Overview of community activity and project statuses.</p>
         </div>
      </div>

      {/* --- ANALYTICS ROW --- */}
      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0a0a0a]">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500"><BarChart size={18} /></div>
              <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300">Top Categories</h3>
            </div>
            <SimpleBarChart data={stats.categoryData} colorClass="bg-blue-500" />
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0a0a0a]">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-green-500/10 rounded-lg text-green-500"><Calendar size={18} /></div>
              <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300">Submission Trend</h3>
            </div>
            <SimpleBarChart data={stats.dateData} colorClass="bg-green-500" />
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0a0a0a]">
             <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-purple-500/10 rounded-lg text-purple-500"><Users size={18} /></div>
              <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300">Top Contributors</h3>
            </div>
            <div className="space-y-3 overflow-y-auto max-h-32 custom-scrollbar pr-2">
              {stats.topUsers.map((u, i) => (
                <div key={u._id} className="flex justify-between items-center text-sm group">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-slate-400 w-4">{i+1}</span>
                    <span className="font-semibold dark:text-slate-200 text-slate-700">{u.name}</span>
                  </div>
                  <span className="text-[10px] font-bold bg-slate-100 dark:bg-white/10 px-2 py-1 rounded-md text-slate-500 group-hover:text-purple-500 transition-colors">
                    {u.ideaCount} Ideas
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- PENDING ACTIONS GRID --- */}
      <div className="mb-12">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2 dark:text-white">
          <Clock size={20} className="text-yellow-500" /> Action Required
          <span className="text-xs font-normal text-slate-500 bg-slate-100 dark:bg-white/10 px-2 py-1 rounded-full">{actionRequired.length}</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {actionRequired.length === 0 ? (
            <p className="text-slate-500 col-span-full py-10 text-center bg-slate-50 dark:bg-white/5 rounded-2xl border border-dashed border-slate-300 dark:border-white/10">All caught up! No pending ideas.</p>
          ) : (
            actionRequired.map(idea => (
              <CompactIdeaCard key={idea._id} idea={idea} onClick={setSelectedIdea} />
            ))
          )}
        </div>
      </div>

      {/* --- HISTORY GRID --- */}
      <div>
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2 dark:text-white">
          <Inbox size={20} className="text-slate-500" /> History
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 opacity-80 hover:opacity-100 transition-opacity">
          {history.map(idea => (
            <CompactIdeaCard key={idea._id} idea={idea} onClick={setSelectedIdea} />
          ))}
        </div>
      </div>

      {/* --- EXPANDED MODAL --- */}
      {selectedIdea && (
        <ExpandedIdeaModal 
          idea={selectedIdea} 
          onClose={() => setSelectedIdea(null)} 
          onUpdateStatus={handleStatusUpdate}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}