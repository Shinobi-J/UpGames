import { useState } from 'react';
import { useNavigate } from 'react-router';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export default function Register() {
  const [role, setRole] = useState<'user' | 'developer'>('user');
  const [username, setUsername] = useState('');
  
  // Developer fields
  const [fullName, setFullName] = useState('');
  const [studioName, setStudioName] = useState('');
  const [country, setCountry] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [socialLink, setSocialLink] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [bio, setBio] = useState('');
  const [terms1, setTerms1] = useState(false);
  const [terms2, setTerms2] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (role === 'developer' && (!terms1 || !terms2)) {
      setError('You must agree to all terms and conditions.');
      return;
    }

    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;

      const userData: any = {
        email: user.email,
        username,
        role: role === 'developer' ? 'pending_developer' : 'user',
        createdAt: new Date()
      };

      if (role === 'developer') {
        userData.developerDetails = {
          fullName,
          studioName: studioName || null,
          country,
          websiteUrl: websiteUrl || null,
          socialLink: socialLink || null,
          proofUrl,
          bio
        };
      }

      await setDoc(doc(db, 'users', user.uid), userData);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-12 px-4 sm:px-6">
      <div className="text-center mb-12">
        <div className="flex items-baseline justify-center space-x-1 mb-6">
          <span className="text-5xl font-black tracking-tighter uppercase italic">UpGames</span>
          <div className="w-3 h-3 bg-[#D1FF26] rounded-full"></div>
        </div>
        <h1 className="text-[10px] font-black tracking-[0.3em] uppercase text-white/40">JOIN UPGAMES</h1>
      </div>

      <div className="bg-zinc-900 border border-white/10 p-8 sm:p-10">
        <div className="flex space-x-4 mb-10">
          <button
            onClick={() => setRole('user')}
            className={`flex-1 py-3 px-4 text-[10px] font-black tracking-widest uppercase transition-colors ${role === 'user' ? 'bg-[#D1FF26] text-black' : 'bg-transparent border border-white/20 text-white/60 hover:text-white hover:border-white'}`}
          >
            GAMER
          </button>
          <button
            onClick={() => setRole('developer')}
            className={`flex-1 py-3 px-4 text-[10px] font-black tracking-widest uppercase transition-colors ${role === 'developer' ? 'bg-[#D1FF26] text-black' : 'bg-transparent border border-white/20 text-white/60 hover:text-white hover:border-white'}`}
          >
            DEVELOPER
          </button>
        </div>

        {error && <div className="bg-rose-500/10 border border-rose-500/50 text-rose-500 p-3 mb-6 text-[10px] font-black tracking-widest uppercase text-center">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-6">
            <h2 className="text-[10px] font-black text-white/40 tracking-[0.3em] uppercase border-b border-white/10 pb-4 mb-6">ACCOUNT INFO</h2>
            <div>
              <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">
                {role === 'developer' ? 'USERNAME / STUDIO NAME *' : 'USERNAME *'}
              </label>
              <input type="text" required value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-sm font-bold text-white focus:outline-none focus:border-[#D1FF26] uppercase" />
              {role === 'developer' && <p className="text-[9px] font-bold tracking-widest uppercase text-white/40 mt-2">THIS SHOWS PUBLICLY ON GAME PAGES.</p>}
            </div>
          </div>

          {role === 'developer' && (
            <>
              <div className="space-y-6 pt-6">
                <h2 className="text-[10px] font-black text-white/40 tracking-[0.3em] uppercase border-b border-white/10 pb-4 mb-6">STUDIO DETAILS</h2>
                <div>
                  <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">FULL NAME *</label>
                  <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-sm font-bold text-white focus:outline-none focus:border-[#D1FF26] uppercase" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">STUDIO / COMPANY NAME</label>
                  <input type="text" value={studioName} onChange={e => setStudioName(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-sm font-bold text-white focus:outline-none focus:border-[#D1FF26] uppercase" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">COUNTRY *</label>
                  <select required value={country} onChange={e => setCountry(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-[10px] text-white focus:outline-none focus:border-[#D1FF26] uppercase tracking-widest [&>option]:bg-[#0A0A0A]">
                    <option value="">SELECT A COUNTRY</option>
                    <option value="US">UNITED STATES</option>
                    <option value="UK">UNITED KINGDOM</option>
                    <option value="CA">CANADA</option>
                    <option value="AU">AUSTRALIA</option>
                    <option value="OT">OTHER</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">WEBSITE / PORTFOLIO URL</label>
                  <input type="url" value={websiteUrl} onChange={e => setWebsiteUrl(e.target.value)} placeholder="HTTPS://" className="w-full bg-transparent border-b border-white/20 py-2 text-[10px] text-white focus:outline-none focus:border-[#D1FF26] font-mono placeholder:text-white/20" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">DISCORD / SOCIAL LINK</label>
                  <input type="text" value={socialLink} onChange={e => setSocialLink(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-sm font-bold text-white focus:outline-none focus:border-[#D1FF26] uppercase" />
                </div>
              </div>

              <div className="space-y-6 pt-6">
                <h2 className="text-[10px] font-black text-white/40 tracking-[0.3em] uppercase border-b border-white/10 pb-4 mb-6">VERIFICATION</h2>
                <div>
                  <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">PROOF OF DEVELOPER STATUS *</label>
                  <p className="text-[9px] font-bold tracking-widest uppercase text-white/40 mb-3">PROVIDE A STEAM DEV ID, EPIC PUBLISHER ID, ITCH.IO PAGE, COMPANY REGISTRATION, OR GAME TRAILER LINK TO VERIFY YOUR IDENTITY.</p>
                  <input type="text" required value={proofUrl} onChange={e => setProofUrl(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-sm font-bold text-white focus:outline-none focus:border-[#D1FF26]" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">SHORT BIO *</label>
                  <textarea required maxLength={200} value={bio} onChange={e => setBio(e.target.value)} rows={3} placeholder="TELL US ABOUT YOUR STUDIO/GAMES (MAX 200 CHARS)" className="w-full bg-transparent border-b border-white/20 py-2 text-[10px] font-bold text-white focus:outline-none focus:border-[#D1FF26] uppercase resize-none placeholder:text-white/20" />
                  <p className="text-[9px] font-bold tracking-widest uppercase text-white/40 mt-2 text-right">{bio.length}/200</p>
                </div>
              </div>

              <div className="space-y-4 pt-6">
                <h2 className="text-[10px] font-black text-white/40 tracking-[0.3em] uppercase border-b border-white/10 pb-4 mb-6">TERMS</h2>
                <label className="flex items-start space-x-3 cursor-pointer group">
                  <input type="checkbox" required checked={terms1} onChange={e => setTerms1(e.target.checked)} className="mt-0.5 w-4 h-4" />
                  <span className="text-[9px] font-bold tracking-widest uppercase text-white/60 group-hover:text-white transition-colors">I AGREE TO UPLOAD ONLY CONTENT I OWN RIGHTS TO</span>
                </label>
                <label className="flex items-start space-x-3 cursor-pointer group">
                  <input type="checkbox" required checked={terms2} onChange={e => setTerms2(e.target.checked)} className="mt-0.5 w-4 h-4" />
                  <span className="text-[9px] font-bold tracking-widest uppercase text-white/60 group-hover:text-white transition-colors">I AGREE TO COMMUNITY GUIDELINES</span>
                </label>
              </div>
            </>
          )}

          <div className="pt-8">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#D1FF26] text-black text-[10px] font-black uppercase tracking-widest py-4 flex justify-center items-center hover:bg-white transition-colors disabled:opacity-50"
            >
              {loading ? <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div> : role === 'developer' ? 'CONTINUE WITH GOOGLE' : 'CREATE ACCOUNT WITH GOOGLE'}
            </button>
            {role === 'developer' && <p className="text-[9px] font-bold tracking-widest uppercase text-white/40 mt-4 text-center">ADMIN WILL REVIEW YOUR APPLICATION IN 1-2 BUSINESS DAYS.</p>}
          </div>
        </form>
      </div>
    </div>
  );
}
