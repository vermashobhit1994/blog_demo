import { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, LogOut, PlusSquare, Search, Github, Twitter, Linkedin, Mail, Phone, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

export default function Layout({ children }: { children: ReactNode }) {
  const { user, signIn, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white font-sans text-stone-900 flex flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg rotate-3 transition-transform group-hover:rotate-6">
                <span>L</span>
              </div>
              <span className="text-2xl font-bold tracking-tight text-slate-800">Lumina<span className="text-indigo-600">Blog</span></span>
            </Link>

            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/" className="font-semibold text-slate-600 hover:text-indigo-600 transition-colors">Home</Link>
              {user && (user.role === 'admin' || user.role === 'author') && (
                <Link to="/create" className="flex items-center space-x-1 font-semibold text-slate-600 hover:text-indigo-600 transition-colors">
                  <PlusSquare className="w-5 h-5" />
                  <span>Write Post</span>
                </Link>
              )}
              {user ? (
                <div className="flex items-center space-x-4">
                  <div className="flex flex-col items-end mr-2">
                    <div className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter mb-1 ${
                      user.role === 'admin' ? 'bg-rose-100 text-rose-600' :
                      user.role === 'author' ? 'bg-indigo-100 text-indigo-600' :
                      'bg-slate-100 text-slate-500'
                    }`}>
                      {user.role}
                    </div>
                    <span className="text-sm font-black text-slate-800 leading-none">{user.name}</span>
                  </div>
                  <button onClick={logout} className="p-2.5 bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-all border border-slate-100">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <button onClick={() => navigate('/login')} className="px-5 py-2 rounded-full font-bold text-slate-700 bg-slate-100 hover:bg-slate-200">Login</button>
                  <button onClick={() => navigate('/login')} className="px-5 py-2 rounded-full font-bold text-white bg-indigo-600 shadow-md shadow-indigo-200 hover:scale-105 transition-transform">Get Started</button>
                </div>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.5 }}
        >
          {children}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 px-10 py-12 text-sm mt-auto border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2 text-center md:text-left">
            <p className="font-bold text-white text-lg">LuminaBlog HQ</p>
            <p>123 Innovation Drive, Silicon Valley, CA 94025</p>
            <p>+1 (555) 234-5678 • support@luminablog.com</p>
          </div>
          <div className="flex flex-col md:flex-row gap-12 items-center">
            <div className="text-center md:text-right space-y-2">
              <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Follow Us</p>
              <div className="flex gap-4">
                <a href="#" className="hover:text-white transition-colors">Twitter</a>
                <a href="#" className="hover:text-white transition-colors">Instagram</a>
                <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
              </div>
            </div>
            <div className="hidden md:block h-12 w-[1px] bg-slate-800"></div>
            <div className="text-xs max-w-[200px] text-center md:text-left">
              <p>© {new Date().getFullYear()} Lumina Media. Powered by Google Gemini and Modern Cloud Tech.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
