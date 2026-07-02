'use client';

import { useState, useEffect } from 'react';
import { communityAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Globe, Users, Swords, ThumbsUp, MessageSquare, Share2 } from 'lucide-react';

export default function CommunityPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'FEED' | 'GROUPS' | 'CHALLENGES'>('FEED');
  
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

  async function loadData() {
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
  }

  const handleCreatePost = async () => {
    if (!newPost.trim()) return;
    try {
      await communityAPI.createPost({ content: newPost });
      setNewPost('');
      toast('Post created successfully', 'success');
      loadData();
    } catch (err: any) {
      toast(err.message || 'Failed to post', 'error');
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    try {
      await communityAPI.createGroup({ name: newGroupName, description: newGroupDesc });
      setNewGroupName('');
      setNewGroupDesc('');
      toast('Group created!', 'success');
      loadData();
    } catch (err: any) {
      toast(err.message || 'Failed to create group', 'error');
    }
  };

  const handleJoinGroup = async (id: string) => {
    try {
      await communityAPI.joinGroup(id);
      toast('Joined group!', 'success');
      loadData();
    } catch (err: any) {
      toast(err.message || 'Failed to join group', 'error');
    }
  };

  if (authLoading) return null;

  return (
    <div className="dashboard-layout">
      <div className="dashboard-container">
        
        {/* Left Sidebar */}
        <aside className="sidebar">
          <div className="card" style={{ padding: 'var(--space-6)' }}>
            <div style={{ marginBottom: 'var(--space-6)' }}>
              <h1 style={{ fontSize: 24, fontWeight: 700 }}>Community</h1>
            </div>
            
            <div className="sidebar-nav">
              <button 
                onClick={() => setActiveTab('FEED')}
                className={`sidebar-link ${activeTab === 'FEED' ? 'sidebar-link-active' : ''}`}
              >
                <Globe size={18} /> Global Feed
              </button>
              <button 
                onClick={() => setActiveTab('GROUPS')}
                className={`sidebar-link ${activeTab === 'GROUPS' ? 'sidebar-link-active' : ''}`}
              >
                <Users size={18} /> Learning Groups
              </button>
              <button 
                onClick={() => setActiveTab('CHALLENGES')}
                className={`sidebar-link ${activeTab === 'CHALLENGES' ? 'sidebar-link-active' : ''}`}
              >
                <Swords size={18} /> Challenges
              </button>
            </div>
          </div>
        </aside>

        {/* Right Content */}
        <main className="dashboard-main">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', minHeight: 'calc(100vh - var(--nav-height) - var(--space-12))' }}>
            
            {activeTab === 'FEED' && (
              <>
                {/* Create Post */}
                <div className="card" style={{ display: 'flex', gap: 'var(--space-4)' }}>
                  <div style={{ 
                    width: 40, height: 40, borderRadius: 'var(--radius-full)', 
                    background: 'var(--accent)', display: 'flex', alignItems: 'center', 
                    justifyContent: 'center', fontWeight: 600, flexShrink: 0, color: '#fff' 
                  }}>
                    {user?.firstName?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 'var(--space-3)' }}>
                    <textarea 
                      value={newPost}
                      onChange={e => setNewPost(e.target.value)}
                      placeholder="Share a tip or ask a question..."
                      className="input-field"
                      style={{ 
                        width: '100%', resize: 'none', height: 80, 
                        background: 'var(--bg-surface-2)', border: '1px solid var(--border-default)',
                        marginBottom: 0
                      }}
                    />
                    <button 
                      onClick={handleCreatePost}
                      className="btn btn-primary"
                      style={{ padding: 'var(--space-2) var(--space-6)', fontSize: 14 }}
                      disabled={!newPost.trim()}
                    >
                      Post
                    </button>
                  </div>
                </div>

                {/* Feed */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                  {posts.map(post => (
                    <div key={post.id} className="card">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
                        <div style={{ 
                          width: 40, height: 40, borderRadius: 'var(--radius-full)', 
                          background: 'var(--bg-surface-3)', display: 'flex', alignItems: 'center', 
                          justifyContent: 'center', fontWeight: 600, fontSize: 14, color: 'var(--text-primary)'
                        }}>
                          {post.author.firstName[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 15 }}>{post.author.firstName} {post.author.lastName}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{new Date(post.createdAt).toLocaleString()}</div>
                        </div>
                      </div>
                      <p style={{ fontSize: 15, color: 'var(--text-secondary)', marginBottom: 'var(--space-5)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                        {post.content}
                      </p>
                      <div style={{ 
                        display: 'flex', alignItems: 'center', gap: 'var(--space-6)', 
                        fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)',
                        borderTop: '1px solid var(--border-default)', paddingTop: 'var(--space-3)'
                      }}>
                        <button style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                          <ThumbsUp size={16} /> {post._count.likes} Likes
                        </button>
                        <button style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                          <MessageSquare size={16} /> {post._count.comments} Comments
                        </button>
                        <button style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginLeft: 'auto' }}>
                          <Share2 size={16} /> Share
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'GROUPS' && (
              <>
                {/* Create Group */}
                <div className="card" style={{ marginBottom: 'var(--space-2)' }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 'var(--space-4)' }}>Start a Learning Group</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <input 
                        type="text" 
                        value={newGroupName}
                        onChange={e => setNewGroupName(e.target.value)}
                        placeholder="Group Name"
                        className="input-field"
                        style={{ width: '100%', marginBottom: 0 }}
                      />
                    </div>
                    <div style={{ flex: 2, minWidth: 250 }}>
                      <input 
                        type="text" 
                        value={newGroupDesc}
                        onChange={e => setNewGroupDesc(e.target.value)}
                        placeholder="Topic/Description"
                        className="input-field"
                        style={{ width: '100%', marginBottom: 0 }}
                      />
                    </div>
                    <button 
                      onClick={handleCreateGroup}
                      className="btn btn-primary"
                      disabled={!newGroupName.trim()}
                    >
                      Create
                    </button>
                  </div>
                </div>

                {/* Group List */}
                <div className="grid-2">
                  {groups.map(group => (
                    <div key={group.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                      <h3 style={{ fontWeight: 600, fontSize: 18, marginBottom: 'var(--space-2)' }}>{group.name}</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 'var(--space-6)', flex: 1, lineHeight: 1.5 }}>
                        {group.description}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', borderTop: '1px solid var(--border-default)', paddingTop: 'var(--space-4)' }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                          <Users size={16} /> {group._count.members} Members
                        </span>
                        <button 
                          onClick={() => handleJoinGroup(group.id)}
                          className="btn btn-secondary btn-sm"
                        >
                          Join Group
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'CHALLENGES' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                <div className="card">
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 'var(--space-4)' }}>Challenge a Friend</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
                    <div style={{ flex: 1, minWidth: 150 }}>
                      <input type="text" placeholder="Friend's User ID" className="input-field" style={{ width: '100%', marginBottom: 0 }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 150 }}>
                      <input type="text" placeholder="Topic ID" className="input-field" style={{ width: '100%', marginBottom: 0 }} />
                    </div>
                    <div style={{ width: 120 }}>
                      <input type="number" placeholder="Wager XP" className="input-field" style={{ width: '100%', marginBottom: 0 }} />
                    </div>
                    <button className="btn btn-primary">Send Challenge</button>
                  </div>
                </div>
                
                <div className="card" style={{ textAlign: 'center', padding: 'var(--space-12) var(--space-8)' }}>
                  <Swords size={48} style={{ color: 'var(--text-tertiary)', margin: '0 auto var(--space-4)' }} />
                  <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 'var(--space-2)' }}>No active challenges</h3>
                  <p style={{ color: 'var(--text-tertiary)', fontSize: 14 }}>Send a challenge to a friend to get started.</p>
                </div>
              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}
