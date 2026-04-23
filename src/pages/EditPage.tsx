import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { generateSummary } from '../services/gemini';
import { Sparkles, Save, ArrowLeft, Image as ImageIcon, Type, Layout } from 'lucide-react';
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

      navigate('/');
    } catch (error) {
      console.error("Error saving post to Supabase:", error);
      alert("Failed to save story. Please ensure Supabase tables are created.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="flex items-center space-x-4 mb-12">
        <button 
          onClick={() => navigate(-1)}
          className="p-3 hover:bg-stone-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-4xl font-black tracking-tighter uppercase">
          {isEdit ? 'Refine Story' : 'Craft New Story'}
        </h1>
      </div>

      <form onSubmit={handleSave} className="space-y-12">
        {/* Title Section */}
        <div className="space-y-4">
          <label className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
            <Type className="w-4 h-4" />
            <span>Story Headline</span>
          </label>
          <input 
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="The Title that Hook's the audience..."
            className="w-full text-4xl md:text-5xl font-black tracking-tight border-none focus:ring-0 placeholder:text-stone-200"
          />
        </div>

        {/* Image Section */}
        <div className="space-y-4">
          <label className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
            <ImageIcon className="w-4 h-4" />
            <span>Hero Image URL</span>
          </label>
          <input 
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://images.unsplash.com/your-image"
            className="w-full bg-stone-50 border-2 border-stone-100 rounded-2xl p-4 text-sm focus:border-indigo-600 transition-colors"
          />
        </div>

        {/* Tags Section */}
        <div className="space-y-4">
          <label className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
            <span className="w-4 h-4 text-center">#</span>
            <span>Tags (comma separated)</span>
          </label>
          <input 
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="AI, Future, Web Development, Design..."
            className="w-full bg-stone-50 border-2 border-stone-100 rounded-2xl p-4 text-sm focus:border-indigo-600 transition-colors"
          />
        </div>

        {/* Content Section */}
        <div className="space-y-4">
          <label className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
            <Layout className="w-4 h-4" />
            <span>Story Content</span>
          </label>
          <textarea 
            rows={15}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Start writing the next big idea..."
            className="w-full bg-stone-50 border-2 border-stone-100 rounded-3xl p-8 focus:border-indigo-600 transition-colors font-medium leading-relaxed"
          />
        </div>

        {/* Summary Section */}
        <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-8 space-y-6">
          <div className="flex justify-between items-center">
             <div className="flex items-center space-x-2 text-indigo-600 font-black uppercase tracking-widest text-xs">
                <Sparkles className="w-4 h-4" />
                <span>AI Insight Summary</span>
             </div>
             <button 
               type="button"
               onClick={handleGenerateSummary}
               disabled={generatingSummary || !title || !body}
               className="text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:bg-indigo-100 px-4 py-2 rounded-full transition-colors disabled:opacity-50"
             >
               {generatingSummary ? 'Synthesizing...' : 'Re-Generate AI Summary'}
             </button>
          </div>
          <textarea 
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="AI will generate this automatically, or type your own..."
            className="w-full bg-white border-2 border-indigo-100 rounded-2xl p-4 text-sm text-indigo-900 font-bold italic"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end pt-8">
          <button 
            type="submit"
            disabled={loading}
            className="px-12 py-5 bg-stone-900 text-white rounded-full font-black uppercase tracking-widest text-sm hover:bg-indigo-600 hover:shadow-xl hover:shadow-indigo-200 transition-all active:scale-95 disabled:opacity-50 flex items-center space-x-3"
          >
            <Save className="w-5 h-5" />
            <span>{loading ? 'Publishing...' : (isEdit ? 'Update Story' : 'Publish Story')}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
