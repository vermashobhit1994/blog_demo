import { useState, useEffect, useCallback } from 'react';
import { db, auth } from '../lib/firebase';
import { supabase } from '../lib/supabase';
import { Post } from '../types';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, Clock, User as UserIcon, Sparkles, Save, Layout } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { generateSummary } from '../services/gemini';

export default function Home() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [hasMore, setHasMore] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const fetchPosts = useCallback(async (isLoadMore = false) => {
    setLoading(true);
    try {
      let query = supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(6);

      if (isLoadMore && posts.length > 0) {
        const lastCreatedAt = posts[posts.length -1].created_at;
        query = query.lt('created_at', lastCreatedAt.seconds ? new Date(lastCreatedAt.seconds * 1000).toISOString() : lastCreatedAt);
      }

      const { data, error } = await query;
      if (error) throw error;

      const newPosts = (data || []).map(p => ({
        ...p,
        created_at: p.created_at ? { seconds: new Date(p.created_at).getTime() / 1000 } : { seconds: Date.now() / 1000 }
      })) as any;
      
      if (isLoadMore) {
        setPosts(prev => [...prev, ...newPosts]);
      } else {
        setPosts(newPosts);
      }

      setHasMore(newPosts.length === 6);
    } catch (error) {
      console.error("Error fetching posts from Supabase:", error);
    } finally {
      setLoading(false);
    }
  }, [posts]);

  const seedData = async () => {
    if (!user || user.role !== 'admin') return;
    setSeeding(true);
    
    // Check if we've already seeded to prevent duplicates
    const { data: currentPosts, error: checkError } = await supabase
      .from('posts')
      .select('id')
      .limit(1);

    if (checkError) {
      console.error("Check error:", checkError);
      setSeeding(false);
      return;
    }

    if (currentPosts && currentPosts.length > 0) {
      alert("Database already contains stories. Delete them manually if you wish to re-seed.");
      setSeeding(false);
      return;
    }

    const samplePosts = [
      {
        title: "The Future of Interface: Beyond the Glass",
        body: "Interfaces are evolving from static screens to immersive environments. Spatial computing is not just a trend; it's a fundamental shift in how we interact with information. We are moving towards ambient computing where the tech disappears and the experience remains. Imagine a world where your refrigerator doesn't just display a list, but projects a holographic pantry in the center of your kitchen.",
        image_url: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=1200",
        tags: ["spatial computing", "UI", "future"]
      },
      {
        title: "Mastering Design Systems in 2026",
        body: "Consistency is and will always be the backbone of great product. Digital systems are becoming more intelligent, with tokenization and automatic accessibility audits. In this article, we explore how to build a flexible system that scales from startup to enterprise. We cover everything from atomic design principles to the latest in multi-brand token management systems.",
        image_url: "https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?auto=format&fit=crop&q=80&w=1200",
        tags: ["design systems", "enterprise", "scalability"]
      },
      {
        title: "Why TypeScript is the Unsung Hero of Clean Code",
        body: "Type safety isn't just about catching bugs earlier. It's about documentation, autocompletion, and refactoring confidence. Developers who embrace strict typing find themselves writing cleaner, more predictable APIs that stand the test of time. In a world of moving parts, types provide the anchor for sustainable growth and developer happiness.",
        image_url: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?auto=format&fit=crop&q=80&w=1200",
        tags: ["typescript", "javascript", "clean code"]
      },
      {
        title: "Edge Functions: Maximum Performance, Minimum Latency",
        body: "The world is moving to the edge. By running code closer to the user, we reduce TTM (Time To Meaningful) interactions. We look at how serverless edge functions are changing the landscape of data distribution, from personalized content delivery to real-time security filtering. Speed is the most important feature you can build.",
        image_url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1200",
        tags: ["edge computing", "latency", "serverless"]
      },
      {
        title: "The Rise of Local LLMs: AI Privacy in Your Hands",
        body: "Cloud-based AI is powerful, but local execution is where the true revolution happens. We are seeing models get smaller and more efficient, allowing high-quality inference on consumer hardware. This shift ensures data sovereignty and eliminates dependency on expensive APIs. It's time to own your intelligence.",
        image_url: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=1200",
        tags: ["AI", "privacy", "open source"]
      },
      {
        title: "Designing for Cognitive Load: The Psychology of UX",
        body: "Human attention is the ultimate finite resource. Every modal, every notification, and every color choice carries a cognitive cost. Great design is about making choices FOR the user, not giving them more work. We explore the Gestalt principles applied to modern dashboard design to create calm, productive interfaces.",
        image_url: "https://images.unsplash.com/photo-1551650975-daa7ee56f074?auto=format&fit=crop&q=80&w=1200",
        tags: ["UX", "psychology", "minimalism"]
      },
      {
        title: "The 2026 Developer Roadmap: Beyond the Framework",
        body: "Frameworks come and go, but fundamentals are forever. As we look into 2026, the successful developer isn't just a React expert; they are an architect, a security specialist, and an AI collaborator. Focus on systems design, networking protocols, and the ability to learn how to learn. The tool is just the means to an end.",
        image_url: "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&q=80&w=1200",
        tags: ["career", "technology", "learning"]
      },
      {
        title: "The Zen of CSS: Container Queries are the New Responsive",
        body: "Responsive design used to be about the viewport. Now, it's about the component. Container queries allow us to write styles that respond to the size of their parent, making truly modular design systems a reality. Stop worrying about screen sizes and start building components that are smart enough to look good anywhere.",
        image_url: "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?auto=format&fit=crop&q=80&w=1200",
        tags: ["webdev", "css", "layout"]
      }
    ];

    try {
      for (const p of samplePosts) {
        const summaryText = await generateSummary(p.title, p.body);
        const { error } = await supabase
          .from('posts')
          .insert({
            ...p,
            summary: summaryText,
            author_id: user.id,
            author_name: user.name,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        if (error) throw error;
      }
      fetchPosts();
    } catch (e) {
      console.error(e);
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const filteredPosts = posts.filter(post => {
    const searchLower = searchTerm.toLowerCase();
    return (
      post.title.toLowerCase().includes(searchLower) ||
      post.summary.toLowerCase().includes(searchLower) ||
      post.author_name?.toLowerCase().includes(searchLower) ||
      post.tags?.some(tag => tag.toLowerCase().includes(searchLower))
    );
  });

  const demoPosts = [
    {
      id: 'demo-1',
      title: "Lumina: The New Standard in Knowledge Distribution",
      summary: "Explore how we are redefining the digital blog through AI-assisted synthesis and minimal editorial design.",
      body: "Welcome to Lumina. This is a demonstration post to show you how our platform handles content. Our mission is to provide a calm, beautifully typeset environment for the most important ideas in tech and design...",
      image_url: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=1200",
      author_name: "Lumina Founder",
      created_at: { seconds: Date.now() / 1000 },
      tags: ["Vision", "Design", "AI"]
    }
  ];

  const displayPosts = posts.length > 0 ? filteredPosts : (searchTerm ? [] : demoPosts);
  const featuredPost = posts.length > 0 ? posts[0] : demoPosts[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {posts.length > 0 && !searchTerm && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16 group"
        >
          <Link 
            to={posts.length > 0 ? `/post/${featuredPost.id}` : '#'} 
            target="_blank"
            rel="noopener noreferrer"
            className="block relative h-[500px] rounded-[3rem] overflow-hidden shadow-2xl border border-slate-100"
          >
            <img 
              src={featuredPost.image_url} 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              alt={featuredPost.title}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent"></div>
            <div className="absolute bottom-0 left-0 p-8 md:p-16 max-w-3xl">
              <div className="flex items-center gap-3 mb-6">
                <span className="bg-indigo-600 text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl">Featured Story</span>
                <span className="text-white/60 text-[10px] font-bold uppercase tracking-widest">{formatDate(featuredPost.created_at)}</span>
              </div>
              <h2 className="text-4xl md:text-6xl font-black text-white leading-[0.9] mb-6 tracking-tighter group-hover:text-indigo-300 transition-colors">
                {featuredPost.title}
              </h2>
              <p className="text-slate-300 text-lg md:text-xl line-clamp-2 italic font-medium leading-relaxed">
                "{featuredPost.summary}"
              </p>
            </div>
          </Link>
        </motion.div>
      )}

      {/* Search & Action Section */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-12">
        {(user?.role === 'admin' || user?.role === 'author') && (
          <div className="w-full flex items-center justify-between p-6 bg-slate-50 border border-slate-100 rounded-[2rem] mb-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                <Layout className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">
                  {user.role} Dashboard
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  {user.role === 'admin' 
                    ? 'Global management active. You can edit any post and moderate comments.' 
                    : 'Editorial mode active. Start composing your next story segment.'}
                </p>
              </div>
            </div>
          </div>
        )}
        <div className="flex items-center flex-1 w-full bg-white p-4 rounded-3xl shadow-sm border border-slate-100 gap-4 px-4">
          <Search className="w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search stories, topics, or authors..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-lg outline-none text-slate-600 bg-transparent"
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          {(user?.role === 'admin' || user?.role === 'author') && (
            <Link 
              to="/edit"
              className="bg-stone-900 text-white px-8 py-4 rounded-3xl font-bold text-sm flex items-center gap-3 hover:bg-indigo-600 transition-all shadow-xl shadow-stone-100 group/btn"
            >
              <Sparkles className="w-4 h-4 text-indigo-400 group-hover/btn:text-white" />
              <span>Compose Story</span>
            </Link>
          )}
          {user?.role === 'admin' && posts.length === 0 && (
            <button 
              onClick={seedData}
              disabled={seeding}
              className="bg-rose-600 text-white px-6 py-2 rounded-full font-bold text-sm flex items-center gap-2 hover:bg-rose-700 transition-colors shadow-lg shadow-rose-100 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{seeding ? 'Seeding Stories...' : 'Seed Live Database'}</span>
            </button>
          )}
          <span className="hidden lg:inline-block bg-indigo-50 text-indigo-600 px-6 py-4 rounded-3xl text-sm font-bold border border-indigo-100 shadow-sm">AI Summaries Active</span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Main Feed */}
        <div className="flex-1">
          <div className="flex justify-between items-end mb-12">
            <h2 className="text-4xl font-black tracking-tight uppercase">
              {searchTerm ? `Search Results for "${searchTerm}"` : 'Latest Stories'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {displayPosts.map((post, idx) => (
              <motion.article 
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group bg-white rounded-[2rem] p-5 shadow-lg border border-slate-100 flex flex-col hover:-translate-y-1 transition-all"
              >
                <Link 
                  to={post.id.startsWith('demo-') ? `/post/${post.id}` : `/post/${post.id}`} 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col h-full"
                >
                  <div className="w-full h-48 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-2xl mb-4 relative overflow-hidden shadow-inner">
                    <img 
                      src={post.image_url || 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&q=80&w=800'} 
                      alt={post.title}
                      className="w-full h-full object-cover mix-blend-overlay group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-indigo-600 shadow-sm">AI Powered</span>
                    {post.tags && post.tags.length > 0 && (
                      <div className="absolute bottom-3 left-3 flex flex-wrap gap-1">
                        {post.tags.slice(0, 2).map(tag => (
                          <span key={tag} className="bg-black/30 backdrop-blur text-white px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-tighter border border-white/20">
                            #{tag.replace(/\s+/g, '')}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <h3 className="text-xl font-bold leading-tight mb-2 group-hover:text-indigo-600 transition-colors">
                    {post.title}
                  </h3>
                  
                  <p className="text-slate-500 text-sm line-clamp-3 mb-6 italic leading-relaxed">
                    "Simplified: {post.summary}"
                  </p>
                  
                  <div className="mt-auto flex items-center justify-between border-t border-slate-50 pt-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-700 font-bold text-xs border border-indigo-100">
                        {post.author_name ? post.author_name.charAt(0).toUpperCase() : 'L'}
                      </div>
                      <span className="text-xs font-bold text-slate-700">{post.author_name || 'System'}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">{formatDate(post.created_at)}</span>
                      <span className="text-[10px] text-indigo-500 font-black uppercase tracking-tighter">Read More →</span>
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>

          {posts.length === 0 && !loading && !searchTerm && (
            <div className="mt-8 p-6 bg-indigo-50 rounded-2xl border border-indigo-100 text-indigo-600 text-sm font-medium">
              You are currently viewing <strong>Preview Mode</strong>. Log in as admin to seed the live database with professional stories.
            </div>
          )}

          {displayPosts.length === 0 && !loading && searchTerm && (
            <div className="text-center py-20 bg-stone-50 rounded-3xl border-2 border-dashed border-stone-200">
              <p className="text-stone-400 font-bold uppercase tracking-widest">No matching stories found.</p>
            </div>
          )}

          {/* Pagination */}
          <div className="flex justify-center items-center gap-3 mt-20">
            <button 
              onClick={() => fetchPosts(false)} 
              disabled={loading || posts.length === 0}
              className="w-10 h-10 flex items-center justify-center rounded-full border border-slate-200 text-slate-400 hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              ←
            </button>
            <button className="w-10 h-10 flex items-center justify-center rounded-full bg-indigo-600 text-white font-bold shadow-md shadow-indigo-100">1</button>
            <button 
              onClick={() => fetchPosts(true)}
              disabled={loading || !hasMore || posts.length === 0}
              className="w-10 h-10 flex items-center justify-center rounded-full border border-slate-200 text-slate-400 hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              →
            </button>
          </div>
        </div>

        {/* Sidebar - UNFILTERED */}
        <aside className="w-full lg:w-80 space-y-12">
          {/* Trending Section */}
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 mb-8 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
              Trending Now
            </h3>
            <div className="space-y-8">
              {(posts.length > 0 ? posts.slice(1, 4) : demoPosts).map((post, i) => (
                <Link 
                  key={post.id} 
                  to={post.id.startsWith('demo-') ? '#' : `/post/${post.id}`} 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block border-b border-white/10 pb-6 last:border-0 last:pb-0"
                >
                  <span className="text-[10px] font-black text-indigo-300 mb-2 block tracking-widest uppercase">0{i+1}</span>
                  <h4 className="font-bold leading-snug group-hover:text-indigo-200 transition-colors line-clamp-2">
                    {post.title}
                  </h4>
                </Link>
              ))}
            </div>
          </div>

          {/* Recommended Tags */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-6 px-2">Discover Topics</h3>
            <div className="flex flex-wrap gap-2">
              {['AI', 'Future', 'TypeScript', 'UX Design', 'Development', 'Privacy', 'Spatial Web'].map(tag => (
                <button 
                  key={tag}
                  onClick={() => setSearchTerm(tag)}
                  className="px-4 py-2 bg-white border border-slate-200 rounded-full text-[10px] font-bold uppercase tracking-tighter text-slate-600 hover:border-indigo-600 hover:text-indigo-600 transition-all shadow-sm"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Static Newsletter Placeholder */}
          <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Save className="w-32 h-32 rotate-12" />
            </div>
            <h3 className="text-2xl font-black leading-none mb-4 relative z-10">The Weekly Synthesis</h3>
            <p className="text-indigo-100 text-xs mb-6 font-medium leading-relaxed relative z-10">
              Join 12,000+ creators receiving our weekly AI-curated deep dives.
            </p>
            <div className="space-y-3 relative z-10">
              <input type="email" placeholder="email@example.com" className="w-full bg-white/10 border border-white/20 rounded-full px-4 py-3 text-xs placeholder:text-white/40 outline-none focus:bg-white/20 transition-all" />
              <button className="w-full bg-white text-indigo-600 font-black uppercase tracking-widest text-[10px] py-4 rounded-full shadow-lg">Subscribe</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
