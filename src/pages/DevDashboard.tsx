import { useState, useEffect } from 'react';
import { useAuthState } from '../hooks/useAuthState';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Upload, Plus, Gamepad2 } from 'lucide-react';

export default function DevDashboard() {
  const { user, userData } = useAuthState();
  const [games, setGames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('3d');
  const [type, setType] = useState('action');
  const [releaseYear, setReleaseYear] = useState(new Date().getFullYear());
  const [introduction, setIntroduction] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [photoUrls, setPhotoUrls] = useState('');
  const [videoUrls, setVideoUrls] = useState('');
  const [characterUrls, setCharacterUrls] = useState('');
  const [buildingUrls, setBuildingUrls] = useState('');
  const [mapUrls, setMapUrls] = useState('');
  const [model3dUrls, setModel3dUrls] = useState('');
  
  // Sys Req
  const [minCpu, setMinCpu] = useState('');
  const [minRam, setMinRam] = useState('');
  const [minGpu, setMinGpu] = useState('');
  const [minOs, setMinOs] = useState('');
  const [minDx, setMinDx] = useState('');
  const [minDisk, setMinDisk] = useState('');

  useEffect(() => {
    if (!user) return;
    const fetchMyGames = async () => {
      try {
        const q = query(collection(db, 'games'), where('developerId', '==', user.uid));
        const snapshot = await getDocs(q);
        setGames(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching games", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyGames();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsUploading(true);
    try {
      const newGame = {
        developerId: user.uid,
        title,
        category,
        type,
        releaseYear: Number(releaseYear),
        introduction,
        posterUrl,
        photoUrls: photoUrls.split(',').map(s => s.trim()).filter(Boolean),
        videoUrls: videoUrls.split(',').map(s => s.trim()).filter(Boolean),
        characterUrls: characterUrls.split(',').map(s => s.trim()).filter(Boolean),
        buildingUrls: buildingUrls.split(',').map(s => s.trim()).filter(Boolean),
        mapUrls: mapUrls.split(',').map(s => s.trim()).filter(Boolean),
        model3dUrls: model3dUrls.split(',').map(s => s.trim()).filter(Boolean),
        sysReqMin: {
          cpu: minCpu,
          ram: minRam,
          videoCard: minGpu,
          os: minOs,
          directX: minDx,
          diskSpace: minDisk
        },
        sysReqRec: {
          cpu: minCpu, // Mocked to same for simplicity in this demo
          ram: minRam,
          videoCard: minGpu,
          os: minOs,
          directX: minDx,
          diskSpace: minDisk
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const docRef = await addDoc(collection(db, 'games'), newGame);
      setGames([{ id: docRef.id, ...newGame }, ...games]);
      
      // Reset form
      setTitle(''); setIntroduction(''); setPosterUrl('');
    } catch (error) {
      console.error("Error adding game", error);
      alert("Failed to add game");
    } finally {
      setIsUploading(false);
    }
  };

  if (userData?.role === 'pending_developer') {
    return (
      <div className="max-w-3xl mx-auto py-24 px-4 text-center">
        <h1 className="text-[10px] font-black tracking-[0.3em] uppercase mb-4 text-white/40">APPLICATION PENDING</h1>
        <p className="text-white/60 text-sm font-bold uppercase tracking-widest">Your developer application is currently under review by our admins. Please check back later.</p>
      </div>
    );
  }

  if (userData?.role !== 'developer') {
    return <div className="p-8 text-center text-white/40 font-black tracking-[0.3em] uppercase text-[10px]">ACCESS DENIED</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-end mb-8 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Dev Portal</h1>
          <p className="text-white/40 mt-2 text-[10px] font-bold tracking-widest uppercase">Manage your games and assets.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-zinc-900 border border-white/10 p-6 sticky top-24">
            <h2 className="text-[10px] font-black text-[#D1FF26] tracking-[0.3em] uppercase mb-6 flex items-center">
              <Plus className="w-4 h-4 mr-2" /> PUBLISH NEW GAME
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">TITLE</label>
                <input type="text" required value={title} onChange={e=>setTitle(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-sm font-bold text-white focus:outline-none focus:border-[#D1FF26] uppercase" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">CATEGORY</label>
                  <select value={category} onChange={e=>setCategory(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-[10px] text-white outline-none uppercase tracking-widest [&>option]:bg-[#0A0A0A]">
                    <option value="3d">3D</option>
                    <option value="2d">2D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">TYPE</label>
                  <input type="text" value={type} onChange={e=>setType(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-[10px] text-white outline-none uppercase tracking-widest placeholder:text-white/20" placeholder="E.G. ACTION" />
                </div>
              </div>
              
              <div>
                <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">INTRODUCTION</label>
                <textarea rows={3} required value={introduction} onChange={e=>setIntroduction(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-[10px] text-white outline-none resize-none uppercase font-bold tracking-wider"></textarea>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">POSTER URL</label>
                <input type="url" required value={posterUrl} onChange={e=>setPosterUrl(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-[10px] text-white outline-none font-mono placeholder:text-white/20" placeholder="HTTPS://" />
              </div>

              <div className="border-t border-white/10 pt-6 mt-6">
                <h3 className="text-[10px] font-black text-white/40 tracking-[0.3em] uppercase mb-4">MIN. REQUIREMENTS</h3>
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" placeholder="OS" value={minOs} onChange={e=>setMinOs(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-1.5 text-[9px] font-bold tracking-widest uppercase text-white outline-none placeholder:text-white/20" />
                  <input type="text" placeholder="CPU" value={minCpu} onChange={e=>setMinCpu(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-1.5 text-[9px] font-bold tracking-widest uppercase text-white outline-none placeholder:text-white/20" />
                  <input type="text" placeholder="RAM" value={minRam} onChange={e=>setMinRam(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-1.5 text-[9px] font-bold tracking-widest uppercase text-white outline-none placeholder:text-white/20" />
                  <input type="text" placeholder="GPU" value={minGpu} onChange={e=>setMinGpu(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-1.5 text-[9px] font-bold tracking-widest uppercase text-white outline-none placeholder:text-white/20" />
                  <input type="text" placeholder="DIRECTX" value={minDx} onChange={e=>setMinDx(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-1.5 text-[9px] font-bold tracking-widest uppercase text-white outline-none placeholder:text-white/20" />
                  <input type="text" placeholder="STORAGE" value={minDisk} onChange={e=>setMinDisk(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-1.5 text-[9px] font-bold tracking-widest uppercase text-white outline-none placeholder:text-white/20" />
                </div>
              </div>

              <button type="submit" disabled={isUploading} className="w-full mt-8 bg-[#D1FF26] text-black text-[10px] font-black uppercase tracking-widest py-3 flex justify-center items-center hover:bg-white transition-colors">
                {isUploading ? <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div> : <> <Upload className="w-4 h-4 mr-2" /> PUBLISH GAME </>}
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-[10px] font-black text-white/40 tracking-[0.3em] uppercase mb-6">YOUR PUBLISHED GAMES</h2>
          {loading ? (
            <div className="animate-pulse space-y-4">
              {[1, 2].map(i => <div key={i} className="h-32 bg-zinc-900 border border-white/10"></div>)}
            </div>
          ) : games.length === 0 ? (
            <div className="border border-white/10 p-12 text-center text-white/40 text-[10px] font-black tracking-widest uppercase">
              NO GAMES PUBLISHED YET.
            </div>
          ) : (
            <div className="space-y-4">
              {games.map(game => (
                <div key={game.id} className="bg-zinc-900 border border-white/10 p-4 flex space-x-6 hover:bg-white/5 transition-colors">
                  <div className="w-32 h-20 bg-black overflow-hidden flex-shrink-0 border border-white/10">
                    {game.posterUrl ? <img src={game.posterUrl} alt="" className="w-full h-full object-cover grayscale" /> : <div className="w-full h-full flex items-center justify-center text-white/10 text-[9px] font-black tracking-widest">NO IMG</div>}
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white uppercase tracking-tighter mb-1">{game.title}</h3>
                    <p className="text-[9px] font-bold tracking-widest uppercase text-[#D1FF26] mb-2">{game.category} • {game.type} • {game.releaseYear}</p>
                    <p className="text-[10px] font-bold tracking-wider text-white/60 line-clamp-2 uppercase">{game.introduction}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
