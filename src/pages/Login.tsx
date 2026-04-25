import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Shield, User, PenTool, ArrowRight, Mail, Lock, UserPlus } from 'lucide-react';
import React, { useEffect, useState } from 'react';

export default function Login() {
  const { user, signInGoogle, signUpEmail, signInEmail, loading } = useAuth();
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isSignUp) {
        if (!name) throw new Error("Name is required");
        if (password.length < 6) throw new Error("Password must be at least 6 characters");
        await signUpEmail(email, password, name);
        alert("Verification email sent! Please check your inbox (and spam) to activate your account.");
      } else {
        await signInEmail(email, password);
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      const msg = err.message || "";
      
      if (msg.includes('Invalid login credentials')) {
        setError("Account not found or password incorrect. Try signing up if you're new!");
      } else if (msg.includes('Email not confirmed')) {
        setError("Please check your email and confirm your account before logging in.");
      } else if (msg.includes('rate limit exceeded')) {
        setError("You've tried this too many times. Please wait a few minutes before trying to sign up or log in again.");
      } else if (msg.includes('Email signups are disabled')) {
        setError("Email signups are currently disabled in the backend settings. Please contact the administrator or check your Supabase project configuration.");
      } else if (msg.includes('Password must be at least 6 characters')) {
        setError("Your password is too short. It must be at least 6 characters long.");
      } else if (msg.includes('Unable to validate email address') || msg.includes('invalid email')) {
        setError("The email address provided is being flagged as invalid by the system. Please ensure it is a valid, active email.");
      } else if (msg.includes('User already registered')) {
        setError("This email is already registered. Please sign in instead.");
      } else {
        setError(msg || "Authentication failed. Please try again.");
      }
    } finally {
      // Logic for loading state is handled by AuthContext
    }
  };

  const features = [
    {
      icon: <PenTool className="w-5 h-5 text-indigo-400" />,
      title: "Author Privileges",
      desc: "Draft, refine, and publish your industry-leading perspectives."
    },
    {
      icon: <User className="w-5 h-5 text-emerald-400" />,
      title: "Viewer Insights",
      desc: "Access AI-powered summaries and deep-dive reading experiences."
    },
    {
      icon: <Shield className="w-5 h-5 text-amber-400" />,
      title: "Admin Governance",
      desc: "Total platform control, moderation, and system orchestration."
    }
  ];

  return (
    <div className="py-12 md:py-24 px-4 flex justify-center bg-stone-50/30">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden border border-stone-100"
      >
        
        {/* Branding Side */}
        <div className="bg-[#0c0c0c] p-12 md:p-16 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-600/10 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/2" />
          
          <div className="relative z-10">
            <motion.div className="flex items-center space-x-3 mb-16">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-xl shadow-[0_0_20px_rgba(79,70,229,0.4)]">L</div>
              <span className="text-xl font-bold tracking-tight">Lumina<span className="text-indigo-400">Blog</span></span>
            </motion.div>

            <h2 className="text-5xl font-black tracking-tighter leading-[0.9] mb-12">
              The Next Era of <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-indigo-200 italic">Collective</span> <br />
              Intelligence.
            </h2>

            <div className="space-y-10">
              {features.map((f, i) => (
                <div key={i} className="flex items-start space-x-5 group">
                  <div className="mt-1 w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center">
                    {f.icon}
                  </div>
                  <div>
                    <p className="font-bold text-sm tracking-tight mb-1">{f.title}</p>
                    <p className="text-xs text-white/40 leading-relaxed max-w-[240px]">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Access Side */}
        <div className="p-8 md:p-16 flex flex-col justify-center bg-white">
          <div className="w-full max-w-sm mx-auto">
            <div className="mb-10">
              <h3 className="text-3xl font-black tracking-tighter uppercase mb-2 text-stone-900">
                {isSignUp ? 'Create ID' : 'Identify'}
              </h3>
              <p className="text-stone-400 text-sm font-medium">
                {isSignUp ? 'Register your secure credentials.' : 'Unlock your editorial workspace.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <AnimatePresence mode="wait">
                {isSignUp && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-2"
                  >
                    <label className="text-[10px] font-black uppercase tracking-widest text-stone-400 ml-1">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                      <input 
                        type="text" 
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full pl-12 pr-4 py-4 bg-stone-50 border border-stone-100 rounded-2xl focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 outline-none transition-all text-sm font-medium"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-stone-400 ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full pl-12 pr-4 py-4 bg-stone-50 border border-stone-100 rounded-2xl focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 outline-none transition-all text-sm font-medium"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-stone-400 ml-1">Secure Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-4 py-4 bg-stone-50 border border-stone-100 rounded-2xl focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 outline-none transition-all text-sm font-medium"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs text-rose-600 font-bold bg-rose-50 p-3 rounded-xl border border-rose-100">
                  {error}
                </p>
              )}

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-[#0c0c0c] text-white rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-stone-800 transition-all shadow-xl shadow-stone-100 flex items-center justify-center space-x-3 active:scale-[0.98] disabled:opacity-50"
              >
                <span>{loading ? 'Processing...' : (isSignUp ? 'Confirm Registration' : 'Grant Access')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="relative py-8">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-stone-100"></div></div>
              <div className="relative flex justify-center text-[10px] uppercase font-black text-stone-300 tracking-[0.2em] bg-white px-4">Social Recognition</div>
            </div>

            <button 
              onClick={signInGoogle}
              type="button"
              className="w-full py-4 border border-stone-200 rounded-2xl flex items-center justify-center space-x-3 hover:bg-stone-50 transition-colors active:scale-[0.98]"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-4 h-4" alt="Google" />
              <span className="text-[11px] font-black uppercase tracking-widest text-stone-600">Google Sync</span>
            </button>

            <p className="mt-8 text-center">
              <button 
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-xs font-bold text-stone-400 hover:text-indigo-600 transition-colors"
              >
                {isSignUp ? 'Already identified? Sign In' : 'New era creator? Join now'}
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

