'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import { communityAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';

export default function CommunityPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<'FEED' | 'GROUPS'>('FEED');
  
  const [posts, setPosts] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [newPost, setNewPost] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadData();
    }
  }, [activeTab, isAuthenticated, authLoading]);

  const loadData = async () => {
    try {
      if (activeTab === 'FEED') {
        const res = await communityAPI.getPosts();
        setPosts(res);
      } else {
        const res = await communityAPI.getGroups();
        setGroups(res);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreatePost = async () => {
    if (!newPost.trim()) return;
    try {
      await communityAPI.createPost({ content: newPost });
      setNewPost('');
      loadData();
    } catch (err) {
      alert('Failed to post');
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    try {
      await communityAPI.createGroup({ name: newGroupName, description: newGroupDesc });
      setNewGroupName('');
      setNewGroupDesc('');
      loadData();
    } catch (err) {
      alert('Failed to create group');
    }
  };

  const handleJoinGroup = async (id: string) => {
    try {
      await communityAPI.joinGroup(id);
      alert('Joined group!');
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to join group');
    }
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white font-sans flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-5xl mx-auto w-full px-6 pt-24 pb-12 flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar */}
        <div className="w-full md:w-64 shrink-0 space-y-4">
          <h1 className="text-3xl font-black tracking-tight mb-6">Community</h1>
          
          <button 
            onClick={() => setActiveTab('FEED')}
            className={`w-full text-left px-4 py-3 rounded-xl font-bold transition-colors ${activeTab === 'FEED' ? 'bg-blue-600' : 'bg-white/5 hover:bg-white/10'}`}
          >
            🌐 Global Feed
          </button>
          <button 
            onClick={() => setActiveTab('GROUPS')}
            className={`w-full text-left px-4 py-3 rounded-xl font-bold transition-colors ${activeTab === 'GROUPS' ? 'bg-purple-600' : 'bg-white/5 hover:bg-white/10'}`}
          >
            👥 Learning Groups
          </button>
        </div>

        {/* Right Content */}
        <div className="flex-1 bg-black/20 border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col">
          
          {activeTab === 'FEED' && (
            <>
              {/* Create Post */}
              <div className="mb-8 bg-white/5 p-4 rounded-2xl border border-white/10 flex gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center font-black shrink-0">
                  {user?.firstName?.[0] || '?'}
                </div>
                <div className="flex-1 flex flex-col items-end gap-2">
                  <textarea 
                    value={newPost}
                    onChange={e => setNewPost(e.target.value)}
                    placeholder="Share a tip or ask a question..."
                    className="w-full bg-transparent border-none resize-none focus:outline-none text-sm placeholder:text-white/30 h-16"
                  />
                  <button 
                    onClick={handleCreatePost}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-full font-bold text-sm transition-colors"
                  >
                    Post
                  </button>
                </div>
              </div>

              {/* Feed */}
              <div className="space-y-4">
                {posts.map(post => (
                  <motion.div key={post.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center font-black text-sm">
                        {post.author.firstName[0]}
                      </div>
                      <div>
                        <div className="font-bold">{post.author.firstName} {post.author.lastName}</div>
                        <div className="text-xs text-white/50">{new Date(post.createdAt).toLocaleString()}</div>
                      </div>
                    </div>
                    <p className="text-sm text-white/90 mb-4 whitespace-pre-wrap">{post.content}</p>
                    <div className="flex items-center gap-4 text-xs font-bold text-white/50">
                      <button className="hover:text-blue-400 flex items-center gap-1">
                        👍 {post._count.likes} Likes
                      </button>
                      <button className="hover:text-blue-400 flex items-center gap-1">
                        💬 {post._count.comments} Comments
                      </button>
                      <button className="hover:text-blue-400 ml-auto flex items-center gap-1">
                        🔗 Share
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'GROUPS' && (
            <>
              {/* Create Group */}
              <div className="mb-8 bg-white/5 p-6 rounded-2xl border border-white/10">
                <h3 className="font-bold mb-4">Start a Learning Group</h3>
                <div className="flex flex-col md:flex-row gap-4">
                  <input 
                    type="text" 
                    value={newGroupName}
                    onChange={e => setNewGroupName(e.target.value)}
                    placeholder="Group Name"
                    className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none"
                  />
                  <input 
                    type="text" 
                    value={newGroupDesc}
                    onChange={e => setNewGroupDesc(e.target.value)}
                    placeholder="Topic/Description"
                    className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none"
                  />
                  <button 
                    onClick={handleCreateGroup}
                    className="px-6 py-3 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold text-sm transition-colors"
                  >
                    Create
                  </button>
                </div>
              </div>

              {/* Group List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {groups.map(group => (
                  <motion.div key={group.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white/5 border border-white/10 p-6 rounded-2xl flex flex-col">
                    <h3 className="font-black text-xl mb-1">{group.name}</h3>
                    <p className="text-white/50 text-sm mb-6 flex-1">{group.description}</p>
                    <div className="flex items-center justify-between mt-auto">
                      <span className="text-xs font-bold text-white/50">👥 {group._count.members} Members</span>
                      <button 
                        onClick={() => handleJoinGroup(group.id)}
                        className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition-colors"
                      >
                        Join Group
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </>
          )}

        </div>
      </main>
    </div>
  );
}
