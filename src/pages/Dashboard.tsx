import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Post, Comment } from '../types';
import { 
  BarChart3, 
  MessageSquare, 
  Edit3, 
  Trash2, 
  Plus, 
  Eye, 
  Settings, 
  Clock,
  ArrowUpRight,
  TrendingUp,
  Users,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatDate } from '../lib/utils';

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'posts' | 'comments' | 'stats'>('posts');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!authLoading && (!user || user.role === 'viewer')) {
      navigate('/');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user && (user.role === 'admin' || user.role === 'author')) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch Posts
      let postsQuery = supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (user?.role === 'author') {
        postsQuery = postsQuery.eq('author_id', user.id);
      }

      const { data: postsData } = await postsQuery;
      setPosts(postsData || []);

      // Fetch Recent Comments for Admin moderation
      if (user?.role === 'admin') {
        const { data: commentsData } = await supabase
          .from('comments')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(10);
        setComments(commentsData || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const deletePost = async (id: string) => {
    if (!confirm('Are you sure you want to delete this story? This action cannot be undone.')) return;
    
    try {
      const { error } = await supabase.from('posts').delete().eq('id', id);
      if (error) throw error;
      setPosts(posts.filter(p => p.id !== id));
    } catch (error: any) {
      alert(error.message);
    }
  };

  const deleteComment = async (id: string) => {
    try {
      const { error } = await supabase.from('comments').delete().eq('id', id);
      if (error) throw error;
      setComments(comments.filter(c => c.id !== id));
    } catch (error: any) {
      alert(error.message);
    }
  };

  if (loading || authLoading) return (
    <div className="min-h-screen bg-[#0c0c0c] flex items-center justify-center">
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="text-indigo-500 font-black tracking-tighter text-4xl"
      >
        LUMINA_SYNC
      </motion.div>
    </div>
  );

  const filteredPosts = posts.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.tags?.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="bg-[#0c0c0c] text-white py-12 md:py-20 lg:py-24 px-4 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Header Secion */}
      <div className="max-w-7xl mx-auto mb-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="px-3 py-1 bg-indigo-600 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-white">
                Platform Intelligence v2.0
              </div>
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <h1 className="text-6xl md:text-8xl font-black tracking-[calc(-0.06em)] leading-[0.85] uppercase">
              Control <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-indigo-400 to-emerald-400 italic">Dashboard</span>
            </h1>
          </div>
          
          <div className="flex flex-col items-end gap-4">
            <div className="text-right">
              <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">Authenticated Identity</p>
              <p className="text-xl font-black tracking-tight">{user?.name} <span className="text-indigo-400">/</span> {user?.role}</p>
            </div>
            <Link 
              to="/create"
              className="group flex items-center space-x-3 bg-white text-black px-8 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-indigo-500 hover:text-white transition-all shadow-[0_20px_50px_rgba(255,255,255,0.05)]"
            >
              <span>Initialize New Draft</span>
              <Plus className="w-4 h-4 transform group-hover:rotate-90 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
        {[
          { label: 'Published Stories', value: posts.length, icon: <Edit3 className="w-5 h-5" />, trend: '+4%' },
          { label: 'Total Engagement', value: posts.reduce((acc, p) => acc + (p.summary?.length || 0), 0), icon: <MessageSquare className="w-5 h-5" />, trend: '+12%' },
          { label: 'Active Readers', value: '1.4k', icon: <Users className="w-5 h-5" />, trend: '+24%' },
          { label: 'AI Synthesis Load', value: '0.82', icon: <BarChart3 className="w-5 h-5" />, trend: 'Healthy' },
        ].map((stat, i) => (
          <div key={i} className="bg-white/5 border border-white/10 p-8 rounded-[2rem] hover:border-indigo-500/50 transition-colors group">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-white/5 rounded-xl group-hover:bg-indigo-600 transition-colors">
                {stat.icon}
              </div>
              <span className="text-[10px] font-black text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">{stat.trend}</span>
            </div>
            <p className="text-3xl font-black tracking-tighter mb-1">{stat.value}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-white/30">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* View Selector */}
      <div className="max-w-7xl mx-auto mb-12">
        <div className="flex items-center space-x-8 border-b border-white/10 pb-4">
          {[
            { id: 'posts', label: 'Story Management' },
            { id: 'comments', label: 'Community Feed', hide: user?.role !== 'admin' },
            { id: 'stats', label: 'Performance DNA' },
          ].map(tab => !tab.hide && (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`text-xs font-black uppercase tracking-[0.2em] transition-all relative ${
                activeTab === tab.id ? 'text-white' : 'text-white/30 hover:text-white/60'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div layoutId="activeTab" className="absolute -bottom-5 left-0 right-0 h-1 bg-indigo-500" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto">
        {activeTab === 'posts' && (
          <div className="space-y-4">
            <div className="flex items-center bg-white/5 border border-white/10 rounded-2xl p-4 gap-4 mb-8">
              <Search className="w-5 h-5 text-white/20" />
              <input 
                type="text" 
                placeholder="Query system files..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent border-none outline-none text-sm font-medium w-full text-white/80"
              />
            </div>
            
            <div className="overflow-hidden bg-white/5 border border-white/10 rounded-[2.5rem]">
              <div className="grid grid-cols-12 p-6 border-b border-white/10 text-[10px] font-black uppercase tracking-widest text-white/40">
                <div className="col-span-6 lg:col-span-5">Story Title</div>
                <div className="hidden lg:block col-span-2">Author</div>
                <div className="hidden lg:block col-span-2">Created</div>
                <div className="hidden lg:block col-span-1">Status</div>
                <div className="col-span-6 lg:col-span-2 text-right">Actions</div>
              </div>
              
              <AnimatePresence mode="popLayout">
                {filteredPosts.map((post) => (
                  <motion.div 
                    key={post.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="grid grid-cols-12 p-6 items-center border-b border-white/5 hover:bg-white/10 transition-colors group/row"
                  >
                    <div className="col-span-6 lg:col-span-5">
                      <p className="font-bold tracking-tight text-white group-hover/row:text-indigo-400 transition-colors truncate pr-4">{post.title}</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {post.tags?.slice(0, 2).map(t => (
                          <span key={t} className="text-[8px] font-black uppercase tracking-[0.1em] text-white/30 border border-white/10 px-1.5 py-0.5 rounded">#{t}</span>
                        ))}
                      </div>
                    </div>
                    <div className="hidden lg:block col-span-2 text-xs font-medium text-white/60">{post.author_name}</div>
                    <div className="hidden lg:block col-span-2 text-xs font-medium text-white/60">{formatDate(post.created_at)}</div>
                    <div className="hidden lg:block col-span-1">
                      <span className="flex items-center space-x-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[10px] font-black uppercase text-emerald-500">Live</span>
                      </span>
                    </div>
                    <div className="col-span-6 lg:col-span-2 flex items-center justify-end space-x-2">
                      <Link 
                        to={`/post/${post.id}`}
                        className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all"
                      >
                        <Eye className="w-4 h-4 text-white/60" />
                      </Link>
                      <Link 
                        to={`/edit/${post.id}`}
                        className="p-3 bg-white/5 hover:bg-indigo-600/20 rounded-xl transition-all"
                      >
                        <Edit3 className="w-4 h-4 text-indigo-400" />
                      </Link>
                      <button 
                        onClick={() => deletePost(post.id)}
                        className="p-3 bg-white/5 hover:bg-rose-600/20 rounded-xl transition-all"
                      >
                        <Trash2 className="w-4 h-4 text-rose-500" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {filteredPosts.length === 0 && (
                <div className="p-20 text-center text-white/20">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p className="font-black uppercase tracking-widest text-xs">No local data strings found.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'comments' && user?.role === 'admin' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h3 className="text-2xl font-black uppercase tracking-tight mb-8">Active Moderation Queue</h3>
              <div className="space-y-4">
                {comments.map((comment) => (
                  <motion.div 
                    key={comment.id}
                    className="p-6 bg-white/5 border border-white/10 rounded-3xl group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-indigo-600/20 rounded-full flex items-center justify-center text-indigo-400 font-bold text-xs">
                          {comment.user_name?.[0]}
                        </div>
                        <div>
                          <p className="text-xs font-black uppercase tracking-widest">{comment.user_name}</p>
                          <p className="text-[10px] text-white/30">{formatDate(comment.created_at)}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => deleteComment(comment.id)}
                        className="p-2 text-white/20 hover:text-rose-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed font-medium">"{comment.comment_text}"</p>
                  </motion.div>
                ))}
              </div>
            </div>
            
            <div className="bg-indigo-600 rounded-[3rem] p-12 text-white flex flex-col justify-between relative overflow-hidden h-fit lg:sticky lg:top-32">
              <div className="absolute top-0 right-0 p-32 transform translate-x-1/2 -translate-y-1/2 bg-white/10 rounded-full blur-[100px]" />
              <div className="relative z-10">
                <TrendingUp className="w-12 h-12 mb-8" />
                <h4 className="text-4xl font-black tracking-tighter leading-none mb-6 italic uppercase">Community <br />Growth Velocity</h4>
                <p className="text-indigo-100 text-sm leading-relaxed mb-8 opacity-80 decoration-dotted underline">
                  Moderator tools allow you to prune toxic interactions while preserving healthy dissent. Lumina's algorithm weights engagement based on original synthesis.
                </p>
              </div>
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex -space-x-3">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="w-10 h-10 border-2 border-indigo-600 rounded-full bg-indigo-400" />
                  ))}
                </div>
                <button className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest bg-white text-indigo-600 px-6 py-3 rounded-full hover:scale-105 transition-transform">
                  <span>Audit Logs</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="p-20 text-center bg-white/5 border border-dashed border-white/20 rounded-[4rem]">
            <Settings className="w-16 h-16 mx-auto mb-6 text-indigo-500 animate-[spin_8s_linear_infinite]" />
            <h3 className="text-4xl font-black tracking-tighter italic uppercase mb-2">Architectural Mapping</h3>
            <p className="text-white/40 text-sm max-w-md mx-auto font-medium">Platform analytics are currently being synthesized. Real-time data visualization module initializing...</p>
          </div>
        )}
      </div>
    </div>
  );
}
