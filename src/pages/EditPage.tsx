import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { generateSummary } from '../services/gemini';
import { Sparkles, Save, ArrowLeft, Image as ImageIcon, Type, Layout, Terminal, Maximize2, Columns } from 'lucide-react';
import { motion } from 'motion/react';

export default function EditPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [fullEditor, setFullEditor] = useState(false);

  useEffect(() => {
    if (user && user.role === 'viewer') {
      navigate('/');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (isEdit && id) {
      const fetchPost = async () => {
        try {
          const { data, error } = await supabase
            .from('posts')
            .select('*')
            .eq('id', id)
            .single();

          if (error) throw error;
          if (data) {
            setTitle(data.title);
            setBody(data.body);
            setImageUrl(data.image_url);
            setSummary(data.summary);
            setTags(data.tags?.join(', ') || '');
          }
        } catch (error) {
          console.error("Error fetching post for edit from Supabase:", error);
        }
      };
      fetchPost();
    }
  }, [id, isEdit]);

  const handleGenerateSummary = async () => {
    if (!title || !body) return;
    setGeneratingSummary(true);
    try {
      const result = await generateSummary(title, body);
      setSummary(result);
    } catch (error) {
      console.error("AI Summary failed:", error);
    } finally {
      setGeneratingSummary(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title || !body) return;
    setLoading(true);

    try {
      const tagList = tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
      const aiSummary = summary || (await generateSummary(title, body));
      
      const postData = {
        title,
        body,
        image_url: imageUrl,
        summary: aiSummary,
        tags: tagList,
        updated_at: new Date().toISOString()
      };

      if (isEdit) {
        const { error } = await supabase
          .from('posts')
          .update(postData)
          .eq('id', id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('posts')
          .insert({
            ...postData,
            author_id: user.id,
            author_name: user.name,
            created_at: new Date().toISOString()
          });
        if (error) throw error;
      }

      navigate('/dashboard');
    } catch (error) {
      console.error("Error saving post to Supabase:", error);
      alert("Failed to save story. Review system logs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col pt-20">
      {/* Studio Toolbar */}
      <div className="fixed top-20 left-0 right-0 h-16 bg-white border-b border-stone-200 z-40 px-6 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <button 
            onClick={() => navigate('/dashboard')}
            className="group flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-stone-400 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Abandon Draft</span>
          </button>
          <div className="h-4 w-[1px] bg-stone-200" />
          <div className="flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-indigo-600" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">{isEdit ? 'Revision' : 'Initialization'} Mode</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setFullEditor(!fullEditor)}
            className="p-2 hover:bg-stone-100 rounded-lg transition-colors text-stone-400"
            title="Toggle Focus Mode"
          >
            {fullEditor ? <Columns className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button 
            onClick={handleSave}
            disabled={loading}
            className="flex items-center space-x-3 bg-[#0c0c0c] text-white px-6 py-2.5 rounded-full font-black uppercase tracking-widest text-[10px] hover:bg-indigo-600 transition-all shadow-xl shadow-stone-200 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Transmitting...' : (isEdit ? 'Commit Changes' : 'Push to Production')}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Composition Pane */}
        <div className={`flex-1 overflow-y-auto px-8 md:px-16 pt-32 pb-40 transition-all duration-500 ${fullEditor ? 'max-w-4xl mx-auto' : ''}`}>
          <div className="max-w-3xl mx-auto space-y-12">
            <textarea 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="THE HEADLINE STRING_01"
              rows={2}
              className="w-full text-5xl md:text-7xl font-black tracking-tighter leading-[0.9] border-none focus:ring-0 placeholder:text-stone-200 resize-none bg-transparent"
            />
            
            <textarea 
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="BEGIN DATA INPUT SEQUENCE..."
              rows={20}
              className="w-full text-xl md:text-2xl font-serif leading-relaxed border-none focus:ring-0 placeholder:text-stone-200 bg-transparent min-h-[500px]"
            />
          </div>
        </div>

        {/* Metadata Sidebar */}
        {!fullEditor && (
          <motion.div 
            initial={{ x: 300 }}
            animate={{ x: 0 }}
            className="w-[400px] bg-white border-l border-stone-100 p-8 overflow-y-auto pt-32 hidden lg:block"
          >
            <div className="space-y-10">
              {/* Asset Section */}
              <div className="space-y-4">
                <label className="flex items-center space-x-2 text-[9px] font-black uppercase tracking-[0.3em] text-stone-400">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Visual Asset URL</span>
                </label>
                <div className="group relative">
                  <input 
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-stone-50 border border-stone-100 rounded-xl p-3 text-xs focus:ring-2 focus:ring-indigo-600/10 outline-none transition-all"
                  />
                  {imageUrl && (
                    <div className="mt-4 rounded-2xl overflow-hidden aspect-video border border-stone-100">
                      <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              {/* Classification Section */}
              <div className="space-y-4">
                <label className="flex items-center space-x-2 text-[9px] font-black uppercase tracking-[0.3em] text-stone-400">
                  <Type className="w-3.5 h-3.5" />
                  <span>Topic Classification</span>
                </label>
                <input 
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="UI, DESIGN, SYSTEMS..."
                  className="w-full bg-stone-50 border border-stone-100 rounded-xl p-3 text-xs focus:ring-2 focus:ring-indigo-600/10 outline-none transition-all"
                />
              </div>

              {/* AI Insight Section */}
              <div className="space-y-4 bg-indigo-50/50 rounded-[2rem] p-6 border border-indigo-100/50">
                <div className="flex justify-between items-center mb-2">
                   <div className="flex items-center space-x-2 text-indigo-600 font-black uppercase tracking-widest text-[9px]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI Synthesis Buffer</span>
                   </div>
                   <button 
                     type="button"
                     onClick={handleGenerateSummary}
                     disabled={generatingSummary || !title || !body}
                     className="p-1.5 hover:bg-indigo-100 rounded-full transition-colors text-indigo-600 disabled:opacity-30"
                   >
                     <Sparkles className={`w-4 h-4 ${generatingSummary ? 'animate-spin' : ''}`} />
                   </button>
                </div>
                <textarea 
                  rows={4}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="System will generate metadata extract..."
                  className="w-full bg-white border border-indigo-100/50 rounded-2xl p-4 text-[11px] text-indigo-900 font-bold italic leading-relaxed outline-none focus:ring-2 focus:ring-indigo-600/5"
                />
              </div>

              {/* Permissions Meta */}
              <div className="pt-8 border-t border-stone-100">
                <p className="text-[9px] font-black uppercase tracking-widest text-stone-300 mb-4">Metadata Invariants</p>
                <div className="space-y-3">
                  <div className="flex justify-between text-[10px]">
                    <span className="font-bold text-stone-400 uppercase">Author</span>
                    <span className="font-black text-stone-900">{user?.name}</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="font-bold text-stone-400 uppercase">Role Level</span>
                    <span className="font-black text-stone-900">{user?.role}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

