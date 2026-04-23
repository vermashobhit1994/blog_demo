import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { Post, Comment } from '../types';
import { useAuth } from '../context/AuthContext';
import { formatDate, handleFirestoreError } from '../lib/utils';
import { MessageSquare, Calendar, User, Sparkles, Send, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export default function PostPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchPost = async () => {
      if (id === 'demo-1') {
        setPost({
          id: 'demo-1',
          title: "Lumina: The New Standard in Knowledge Distribution",
          summary: "Explore how we are redefining the digital blog through AI-assisted synthesis and minimal editorial design.",
          body: "Welcome to Lumina. This is a demonstration post to show you how our platform handles content.\n\nOur mission is to provide a calm, beautifully typeset environment for the most important ideas in tech and design. We believe that information should be absorbed, not just scanned. That is why every aspect of this interface—from the choice of typography to the intentional use of white space—is designed to respect your cognitive load.\n\nIn this mode, you are viewing a static preview. Once you seed the database via the admin panel, you will be able to manage real documents, generate dynamic summaries using Google Gemini, and interact with a live community of readers.",
          image_url: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=1200",
          author_name: "Lumina Founder",
          created_at: { seconds: Date.now() / 1000 },
          tags: ["Vision", "Design", "AI"]
        } as Post);
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('posts')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        if (data) {
          setPost({ 
            ...data,
            created_at: data.created_at ? { seconds: new Date(data.created_at).getTime() / 1000 } : null 
          } as any);
        }
      } catch (error) {
        console.error("Error fetching post from Supabase:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();

    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    // Supabase Comments Logic
    const fetchComments = async () => {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('post_id', id)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error("Error fetching from Supabase:", error);
      } else {
        setComments(data || []);
      }
    };

    fetchComments();

    // Real-time subscription
    const channel = supabase
      .channel(`post-comments-${id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'comments', filter: `post_id=eq.${id}` },
        (payload) => {
          setComments((prev) => [payload.new as any, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !id) return;
    
    if (!isSupabaseConfigured) {
      alert("Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in settings.");
      return;
    }

    try {
      const { error } = await supabase
        .from('comments')
        .insert([
          {
            post_id: id,
            user_id: user ? user.id : 'anonymous',
            user_name: user ? user.name : 'Guest Reader',
            comment_text: commentText,
          }
        ]);

      if (error) throw error;
      setCommentText('');
    } catch (error: any) {
      console.error("Supabase insert error:", error);
      alert(`Supabase Error: ${error.message || 'Unknown error'}. \n\nIf you see "relation 'comments' does not exist", please ensure you've run the SQL migration in your Supabase dashboard.`);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading Story...</div>;
  if (!post) return <div className="min-h-screen flex items-center justify-center">Post not found.</div>;

  return (
    <article className="pb-20">
      {/* Article Header */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 md:mt-24 text-center">
        <motion.div 
           initial={{ opacity: 0, scale: 0.9 }}
           animate={{ opacity: 1, scale: 1 }}
           className="inline-flex items-center space-x-2 px-3 py-1 bg-stone-100 rounded-full text-[10px] font-black uppercase tracking-widest text-stone-500 mb-8"
        >
          <Calendar className="w-3 h-3" />
          <span>{formatDate(post.created_at)}</span>
        </motion.div>
        
        <h1 className="text-4xl md:text-7xl font-black tracking-tighter leading-[0.9] text-stone-900 mb-8">
          {post.title}
        </h1>

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {post.tags.map(tag => (
              <span key={tag} className="bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-indigo-100">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-center space-x-4 mb-16 px-4 py-3 bg-white border border-stone-100 shadow-sm rounded-2xl w-fit mx-auto">
          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-left">
            <p className="text-xs font-bold uppercase tracking-widest text-stone-400 leading-none mb-1">Author</p>
            <p className="text-sm font-black text-stone-900">{post.author_name || 'Lumina Editor'}</p>
          </div>
          {user && (user.role === 'admin' || (user.id === post.author_id)) && (
            <Link to={`/edit/${post.id}`} className="ml-4 text-xs font-bold text-indigo-600 hover:underline">Edit Story</Link>
          )}
        </div>
      </div>

      {/* Featured Image */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="aspect-[21/9] bg-stone-100 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-indigo-100">
          <img 
            src={post.image_url || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=1600'} 
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* AI Summary Block */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-8 md:p-12 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 transform translate-x-4 -translate-y-4 text-indigo-200 group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform">
             <Sparkles className="w-24 h-24" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center space-x-2 text-indigo-600 font-black uppercase tracking-widest text-xs mb-4">
              <Sparkles className="w-4 h-4" />
              <span>AI Insights Summary</span>
            </div>
            <p className="text-indigo-900 text-xl md:text-2xl font-bold leading-relaxed italic">
              "{post.summary}"
            </p>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="prose prose-stone prose-xl max-w-none prose-headings:font-black prose-headings:tracking-tighter prose-p:leading-relaxed prose-p:text-stone-700">
          {post.body.split('\n').map((para, i) => (
            <p key={i} className="mb-8">{para}</p>
          ))}
        </div>

        {/* Comments Section */}
        <section className="mt-24 pt-20 border-t border-stone-200">
          <div className="flex items-center space-x-3 mb-12">
            <MessageSquare className="w-8 h-8 text-stone-900" />
            <h2 className="text-3xl font-black tracking-tight">Voices of the Community ({comments.length})</h2>
          </div>

          <div className="mb-12">
             {!isSupabaseConfigured ? (
               <div className="bg-amber-50 border border-amber-100 rounded-3xl p-8 text-center">
                 <p className="text-amber-800 font-bold mb-2">Supabase Connection Required</p>
                 <p className="text-amber-600 text-sm mb-4">Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in project settings to enable comments.</p>
               </div>
             ) : (
               <form onSubmit={handleComment} className="space-y-4">
                 <textarea 
                   rows={4}
                   value={commentText}
                   onChange={(e) => setCommentText(e.target.value)}
                   placeholder="Join the conversation..."
                   className="w-full bg-stone-50 border-2 border-stone-100 focus:border-indigo-600 rounded-2xl p-6 focus:ring-0 transition-all font-medium text-stone-900"
                 />
                 <div className="flex justify-end">
                   <button 
                     type="submit"
                     disabled={!commentText.trim()}
                     className="px-8 py-3 bg-stone-900 text-white rounded-full font-black uppercase tracking-widest text-xs hover:bg-indigo-600 transition-all flex items-center space-x-2"
                   >
                     <span>Post Comment</span>
                     <Send className="w-4 h-4" />
                   </button>
                 </div>
               </form>
             )}
          </div>

          <div className="space-y-8">
            <AnimatePresence>
              {comments.map((comment) => (
                <motion.div 
                  key={comment.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white p-8 rounded-3xl border border-stone-100 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-stone-200 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-stone-500" />
                      </div>
                      <div>
                        <p className="font-bold text-stone-900">{comment.user_name}</p>
                        <p className="text-[10px] uppercase font-bold tracking-widest text-stone-400">{formatDate(comment.created_at)}</p>
                      </div>
                    </div>
                    {user && user.role === 'admin' && (
                      <button 
                        onClick={async () => {
                          const { error } = await supabase.from('comments').delete().eq('id', comment.id);
                          if (error) alert(error.message);
                          else setComments(prev => prev.filter(c => c.id !== comment.id));
                        }}
                        className="p-2 text-stone-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-stone-700 leading-relaxed font-medium">
                    {comment.comment_text}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>
      </div>
    </article>
  );
}
