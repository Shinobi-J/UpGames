import { Outlet, Link, useNavigate } from 'react-router';
import { useAuthState } from '../hooks/useAuthState';
import { Gamepad2, LogOut, Menu, UserCircle } from 'lucide-react';
import { auth } from '../lib/firebase';

export default function Layout() {
  const { user, userData, loading } = useAuthState();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white font-sans flex flex-col">
      <header className="sticky top-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-sm border-b border-white/10 px-4 sm:px-8 py-6">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-baseline space-x-1">
            <span className="text-3xl font-black tracking-tighter uppercase italic">UpGames</span>
            <div className="w-2 h-2 bg-[#D1FF26] rounded-full"></div>
          </Link>
          
          <nav className="hidden md:flex space-x-12 text-[11px] font-bold tracking-[0.2em] uppercase text-white/60">
            <Link to="/" className="hover:text-[#D1FF26] transition-colors">Games</Link>
            <Link to="/news" className="hover:text-[#D1FF26] transition-colors">News</Link>
            {userData?.role === 'developer' && (
              <Link to="/developer/dashboard" className="hover:text-[#D1FF26] transition-colors">Dev Portal</Link>
            )}
            {userData?.role === 'admin' && (
              <Link to="/admin/dashboard" className="hover:text-[#D1FF26] transition-colors">Admin Portal</Link>
            )}
          </nav>

          <div className="flex items-center space-x-6">
            {loading ? (
              <div className="w-8 h-8 rounded-full bg-white/10 animate-pulse"></div>
            ) : user ? (
              <div className="flex items-center space-x-6 text-[11px] font-bold tracking-[0.2em] uppercase">
                <div className="flex items-center space-x-2 text-white/60">
                  <UserCircle className="w-4 h-4" />
                  <span className="hidden sm:block">{userData?.username || user.email}</span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="hover:text-[#D1FF26] transition-colors text-white/60"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-6">
                <Link to="/login" className="text-[10px] font-black uppercase tracking-widest text-white hover:text-[#D1FF26] transition-colors">Log In</Link>
                <Link to="/register" className="px-6 py-2 border border-white/20 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-colors hidden sm:block">Join as Dev</Link>
              </div>
            )}
            
            <button className="md:hidden p-2 text-white/40 hover:text-white">
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>

      <footer className="px-8 py-4 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-[9px] font-bold tracking-[0.3em] uppercase text-white/40 gap-4">
        <div>Platform: Windows / macOS / Linux</div>
        <div className="flex space-x-6 md:space-x-12">
          <span className="hidden sm:inline">DirectX v12.0 Certified</span>
          <span className="text-white">&copy; {new Date().getFullYear()} UpGames</span>
        </div>
        <div className="text-[#D1FF26]">Status: Operational</div>
      </footer>
    </div>
  );
}
