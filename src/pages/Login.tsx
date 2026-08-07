import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../lib/firebase';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-24 px-4 sm:px-6">
      <div className="text-center mb-12">
        <div className="flex items-baseline justify-center space-x-1 mb-6">
          <span className="text-5xl font-black tracking-tighter uppercase italic">UpGames</span>
          <div className="w-3 h-3 bg-[#D1FF26] rounded-full"></div>
        </div>
        <h1 className="text-[10px] font-black tracking-[0.3em] uppercase text-white/40">WELCOME BACK</h1>
      </div>

      <div className="bg-zinc-900 border border-white/10 p-8 sm:p-10">
        {error && <div className="bg-rose-500/10 border border-rose-500/50 text-rose-500 p-3 mb-6 text-[10px] font-black tracking-widest uppercase text-center">{error}</div>}

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full bg-[#D1FF26] text-black text-[10px] font-black uppercase tracking-widest py-3 flex justify-center items-center hover:bg-white transition-colors"
        >
          {loading ? <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div> : 'SIGN IN WITH GOOGLE'}
        </button>

        <p className="text-center text-[9px] font-bold tracking-widest uppercase text-white/40 mt-8">
          DON'T HAVE AN ACCOUNT? <Link to="/register" className="text-[#D1FF26] hover:text-white transition-colors ml-1">REGISTER HERE</Link>
        </p>
      </div>
    </div>
  );
}
