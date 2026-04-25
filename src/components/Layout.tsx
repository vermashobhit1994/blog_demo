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
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-[0_8px_16px_-4px_rgba(79,70,229,0.4)] rotate-3 transition-transform group-hover:rotate-6">
                <span>L</span>
              </div>
              <span className="text-2xl font-black tracking-tighter text-stone-900 uppercase">
                Lumina<span className="text-indigo-600 italic">Blog</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-xs font-black uppercase tracking-widest text-stone-500 hover:text-indigo-600 transition-colors">Home</Link>
              {user && (user.role === 'admin' || user.role === 'author') && (
                <>
                  <Link to="/dashboard" className="text-xs font-black uppercase tracking-widest text-stone-500 hover:text-indigo-600 transition-colors">Dashboard</Link>
                  <Link to="/create" className="flex items-center space-x-1 text-xs font-black uppercase tracking-widest text-stone-500 hover:text-indigo-600 transition-colors">
                    <PlusSquare className="w-4 h-4" />
                    <span>Write</span>
                  </Link>
                </>
              )}
              
              <div className="h-6 w-px bg-stone-100 mx-2"></div>

              {user ? (
                <div className="flex items-center space-x-4">
                  <div className="flex flex-col items-end mr-2">
                    <div className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tighter mb-1 border ${
                      user.role === 'admin' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                      user.role === 'author' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                      'bg-stone-50 text-stone-500 border-stone-100'
                    }`}>
                      {user.role}
                    </div>
                    <span className="text-sm font-black text-stone-900 leading-none">{user.name}</span>
                  </div>
                  <button onClick={logout} className="p-2.5 bg-stone-50 hover:bg-rose-50 text-stone-400 hover:text-rose-600 rounded-xl transition-all border border-stone-100 group">
                    <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <button onClick={() => navigate('/login')} className="px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest text-stone-600 hover:bg-stone-50 transition-all active:scale-95">Login</button>
                  <button onClick={() => navigate('/login')} className="px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest text-white bg-indigo-600 shadow-[0_8px_20px_-6px_rgba(79,70,229,0.4)] hover:bg-indigo-700 transition-all active:scale-95">Get Started</button>
                </div>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ duration: 0.5 }}
        >
          {children}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-stone-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-1">
              <Link to="/" className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-sm">
                  <span>L</span>
                </div>
                <span className="text-lg font-black tracking-tighter text-stone-900 uppercase">Lumina</span>
              </Link>
              <p className="text-stone-400 text-sm leading-relaxed mb-6">
                Designing the future of digital expression through AI-powered narratives and architectural elegance.
              </p>
              <div className="flex space-x-4">
                {[Twitter, Linkedin, Github, Mail].map((Icon, i) => (
                  <a key={i} href="#" className="w-8 h-8 rounded-lg bg-stone-50 border border-stone-100 flex items-center justify-center text-stone-400 hover:text-indigo-600 hover:bg-white transition-all">
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-black uppercase tracking-[0.2em] text-stone-900 mb-6">Platform</h4>
              <ul className="space-y-4">
                {['Intelligence', 'Editorial', 'Governance', 'Security'].map((item) => (
                  <li key={item}><a href="#" className="text-sm text-stone-500 hover:text-indigo-600 transition-colors font-medium">{item}</a></li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-black uppercase tracking-[0.2em] text-stone-900 mb-6">Collective</h4>
              <ul className="space-y-4">
                {['Authors', 'Curators', 'Admins', 'Partners'].map((item) => (
                  <li key={item}><a href="#" className="text-sm text-stone-500 hover:text-indigo-600 transition-colors font-medium">{item}</a></li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-black uppercase tracking-[0.2em] text-stone-900 mb-6">Newsletter</h4>
              <p className="text-stone-400 text-sm mb-4">Get the latest narratives delivered to your terminal.</p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="name@domain.com" 
                  className="flex-grow bg-stone-50 border border-stone-100 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-600 outline-none transition-all"
                />
                <button className="bg-indigo-600 text-white px-3 py-2 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-all">Join</button>
              </div>
            </div>
          </div>

          <div className="border-t border-stone-100 pt-10 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-[10px] font-black uppercase tracking-widest text-stone-400">
              © {new Date().getFullYear()} Lumina Media Group. All Systems Nominal.
            </p>
            <div className="flex space-x-8">
              {['Terms', 'Privacy', 'Cookies'].map((item) => (
                <a key={item} href="#" className="text-[10px] font-black uppercase tracking-widest text-stone-400 hover:text-stone-900 transition-colors">{item}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
