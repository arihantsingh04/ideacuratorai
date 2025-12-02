import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import IdeaCard from '../components/IdeaCard';

export default function Profile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Note: You need to implement this backend route first (see below)
  useEffect(() => {
    // Assuming backend returns { user, ideas, reputation }
    // If you haven't built this route yet, this will fail. 
    // You can temporarily just show a "Coming Soon" message here.
    axios.get(`${import.meta.env.VITE_API_BASE}/users/${id}`)
      .then(res => {
        setProfile(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="text-center mt-20 text-slate-500">Loading Profile...</div>;
  if (!profile) return <div className="text-center mt-20 text-slate-500">User not found</div>;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      {/* Profile Header */}
      <div className="glass-panel p-8 text-center mb-8 rounded-2xl relative overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-blue-600 to-purple-600 opacity-20"></div>
         
         <div className="relative">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mx-auto flex items-center justify-center text-4xl font-bold text-white mb-4 ring-4 ring-white dark:ring-black">
            {profile.user.name[0]}
            </div>
            <h1 className="text-3xl font-bold dark:text-white text-slate-900">{profile.user.name}</h1>
            <p className="text-slate-500 mb-4">{profile.user.email}</p>
            
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 rounded-full text-sm font-bold border border-yellow-500/20">
            <span>🏆</span> {profile.reputation} Reputation Points
            </div>
         </div>
      </div>
      
      <h2 className="text-2xl font-bold mb-6 dark:text-white text-slate-900 px-2">Submitted Ideas</h2>
      <div className="space-y-4">
        {profile.ideas.length === 0 ? (
            <p className="text-slate-500 px-2">This user hasn't submitted any ideas yet.</p>
        ) : (
            profile.ideas.map(idea => (
                <IdeaCard key={idea._id} idea={idea} refreshIdeas={() => {}} isAdmin={false} />
            ))
        )}
      </div>
    </div>
  );
}