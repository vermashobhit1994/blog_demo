import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Sparkles, Shield, User, PenTool } from 'lucide-react';

export default function Login() {
  const { user, signIn, loading } = useAuth();
  const navigate = useNavigate();

  if (user) {
    navigate('/');
    return null;
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-stone-50 px-4">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-stone-100">
        
        {/* Branding/Info Side */}
        <div className="bg-indigo-600 p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 p-20 transform translate-x-1/2 -translate-y-1/2 bg-white/10 rounded-full blur-3xl" />
          
          <div className="relative z-10">
            <h2 className="text-5xl font-black tracking-tighter leading-tight mb-8">
              Join the <br />
              <span className="italic text-indigo-200">Intelligence</span> <br />
              Revolution.
            </h2>
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <PenTool className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">Author Role</p>
                  <p className="text-xs text-indigo-100">Create, edit, and curate your own stories.</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">Viewer Role</p>
                  <p className="text-xs text-indigo-100">Engage, comment, and discover new insights.</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">Admin Role</p>
                  <p className="text-xs text-indigo-100">Complete platform governance and moderation.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-12 flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-indigo-200">
            <Sparkles className="w-4 h-4" />
            <span>Powering 10k+ Modern Creators</span>
          </div>
        </div>

        {/* Action Side */}
        <div className="p-12 md:p-20 flex flex-col justify-center items-center text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-3xl flex items-center justify-center mb-8">
            <User className="w-8 h-8 text-stone-900" />
          </div>
          <h3 className="text-3xl font-black tracking-tight mb-4 uppercase">Identity Access</h3>
          <p className="text-stone-500 mb-12 text-sm font-medium">
            Secure authentication for authors and admins. Viewers can browse anonymously but need to sign in to engage.
          </p>

          <button 
            onClick={signIn}
            disabled={loading}
            className="w-full py-4 bg-stone-900 text-white rounded-full font-black uppercase tracking-widest text-xs hover:bg-stone-800 transition-all active:scale-95 flex items-center justify-center space-x-3 mb-6"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
            <span>{loading ? 'Authenticating...' : 'Sign in with Google'}</span>
          </button>

          <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest leading-loose">
            By continuing, you agree to Lumina's <br />
            Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
