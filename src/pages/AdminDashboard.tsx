import { useState, useEffect } from 'react';
import { useAuthState } from '../hooks/useAuthState';
import { collection, query, where, getDocs, doc, updateDoc, deleteDoc, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ShieldAlert, CheckCircle, XCircle, Trash2, Send } from 'lucide-react';

export default function AdminDashboard() {
  const { userData } = useAuthState();
  const [pendingDevs, setPendingDevs] = useState<any[]>([]);
  const [games, setGames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsImageUrl, setNewsImageUrl] = useState('');
  const [isPublishingNews, setIsPublishingNews] = useState(false);

  useEffect(() => {
    if (userData?.role !== 'admin') return;
    
    const fetchData = async () => {
      try {
        const qDevs = query(collection(db, 'users'), where('role', '==', 'pending_developer'));
        const snapDevs = await getDocs(qDevs);
        setPendingDevs(snapDevs.docs.map(d => ({ id: d.id, ...d.data() })));
        
        const qGames = query(collection(db, 'games'));
        const snapGames = await getDocs(qGames);
        setGames(snapGames.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (error) {
        console.error("Error fetching admin data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userData]);

  const handleApproveDev = async (id: string) => {
    try {
      await updateDoc(doc(db, 'users', id), { role: 'developer' });
      setPendingDevs(pendingDevs.filter(d => d.id !== id));
    } catch (e) {
      console.error(e);
      alert('Failed to approve developer');
    }
  };

  const handleRejectDev = async (id: string) => {
    try {
      await updateDoc(doc(db, 'users', id), { role: 'user' });
      setPendingDevs(pendingDevs.filter(d => d.id !== id));
    } catch (e) {
      console.error(e);
      alert('Failed to reject developer');
    }
  };

  const handleDeleteGame = async (id: string) => {
    if (!confirm('Are you sure you want to delete this game?')) return;
    try {
      await deleteDoc(doc(db, 'games', id));
      setGames(games.filter(g => g.id !== id));
    } catch (e) {
      console.error(e);
      alert('Failed to delete game');
    }
  };

  const handlePublishNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPublishingNews(true);
    try {
      await addDoc(collection(db, 'news'), {
        title: newsTitle,
        content: newsContent,
        imageUrl: newsImageUrl || null,
        createdAt: new Date()
      });
      setNewsTitle('');
      setNewsContent('');
      setNewsImageUrl('');
      alert('News published successfully');
    } catch (error) {
      console.error("Error publishing news", error);
      alert('Failed to publish news');
    } finally {
      setIsPublishingNews(false);
    }
  };

  if (userData?.role !== 'admin') {
    return <div className="p-8 text-center text-white/40 font-black tracking-[0.3em] uppercase text-[10px]">ADMIN ACCESS REQUIRED</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center space-x-3 mb-10 border-b border-white/10 pb-6">
        <ShieldAlert className="w-8 h-8 text-[#D1FF26]" />
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">ADMIN PORTAL</h1>
          <p className="text-white/40 mt-2 text-[10px] font-bold tracking-widest uppercase">Manage developers, users, and content across the platform.</p>
        </div>
      </div>

      <div className="space-y-12">
        <section>
          <h2 className="text-[10px] font-black text-white/40 tracking-[0.3em] uppercase mb-6">PENDING DEVELOPER APPROVALS ({pendingDevs.length})</h2>
          {loading ? (
            <div className="animate-pulse h-24 bg-zinc-900 border border-white/10"></div>
          ) : pendingDevs.length === 0 ? (
            <p className="text-[10px] font-black tracking-widest text-white/40 uppercase">NO PENDING DEVELOPER REQUESTS.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pendingDevs.map(dev => (
                <div key={dev.id} className="bg-zinc-900 border border-white/10 p-6">
                  <h3 className="font-black text-white uppercase tracking-widest mb-1 text-sm">{dev.developerDetails?.studioName || dev.username}</h3>
                  <p className="text-[10px] font-bold tracking-widest uppercase text-white/60 mb-4">{dev.email}</p>
                  
                  <div className="space-y-3 mb-6 text-[10px] font-bold tracking-widest uppercase">
                    <p><span className="text-white/40 mr-2">NAME:</span> <span className="text-white">{dev.developerDetails?.fullName}</span></p>
                    <p><span className="text-white/40 mr-2">COUNTRY:</span> <span className="text-white">{dev.developerDetails?.country}</span></p>
                    <p className="truncate"><span className="text-white/40 mr-2">PROOF:</span> <a href={dev.developerDetails?.proofUrl} target="_blank" rel="noreferrer" className="text-[#D1FF26] hover:underline">{dev.developerDetails?.proofUrl}</a></p>
                  </div>
                  
                  <div className="flex space-x-3">
                    <button onClick={() => handleApproveDev(dev.id)} className="flex-1 bg-[#D1FF26] text-black hover:bg-white py-2 text-[9px] font-black tracking-widest uppercase flex items-center justify-center transition-colors">
                      <CheckCircle className="w-3 h-3 mr-1.5" /> APPROVE
                    </button>
                    <button onClick={() => handleRejectDev(dev.id)} className="flex-1 bg-transparent border border-white/20 text-white hover:border-white py-2 text-[9px] font-black tracking-widest uppercase flex items-center justify-center transition-colors">
                      <XCircle className="w-3 h-3 mr-1.5" /> REJECT
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h2 className="text-[10px] font-black text-white/40 tracking-[0.3em] uppercase mb-6">MANAGE GAMES ({games.length})</h2>
            {loading ? (
              <div className="animate-pulse h-24 bg-zinc-900 border border-white/10"></div>
            ) : games.length === 0 ? (
              <p className="text-[10px] font-black tracking-widest text-white/40 uppercase">NO GAMES PUBLISHED YET.</p>
            ) : (
              <div className="overflow-x-auto bg-zinc-900 border border-white/10">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-[9px] text-white/40 uppercase tracking-[0.2em] font-black">
                      <th className="p-4">GAME TITLE</th>
                      <th className="p-4">CATEGORY</th>
                      <th className="p-4">DEVELOPER ID</th>
                      <th className="p-4 text-right">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="text-[10px] font-bold tracking-widest uppercase">
                    {games.map(game => (
                      <tr key={game.id} className="border-b border-white/5 hover:bg-white/5">
                        <td className="p-4 text-white">{game.title}</td>
                        <td className="p-4 text-white/60">{game.type} • {game.category}</td>
                        <td className="p-4 text-white/40 font-mono text-[9px] tracking-normal">{game.developerId}</td>
                        <td className="p-4 text-right">
                          <button onClick={() => handleDeleteGame(game.id)} className="text-white/40 hover:text-white transition-colors p-2" title="Delete Game">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          
          <div className="lg:col-span-1">
            <div className="bg-zinc-900 border border-white/10 p-6">
              <h2 className="text-[10px] font-black text-[#D1FF26] tracking-[0.3em] uppercase mb-6 flex items-center">
                PUBLISH NEWS
              </h2>
              <form onSubmit={handlePublishNews} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">TITLE</label>
                  <input type="text" required value={newsTitle} onChange={e=>setNewsTitle(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-sm font-bold text-white focus:outline-none focus:border-[#D1FF26] uppercase" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">CONTENT</label>
                  <textarea rows={4} required value={newsContent} onChange={e=>setNewsContent(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-[10px] text-white outline-none resize-none uppercase font-bold tracking-wider"></textarea>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">IMAGE URL (OPTIONAL)</label>
                  <input type="url" value={newsImageUrl} onChange={e=>setNewsImageUrl(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-[10px] text-white outline-none font-mono placeholder:text-white/20" placeholder="HTTPS://" />
                </div>
                <button type="submit" disabled={isPublishingNews} className="w-full mt-8 bg-[#D1FF26] text-black text-[10px] font-black uppercase tracking-widest py-3 flex justify-center items-center hover:bg-white transition-colors">
                  {isPublishingNews ? 'PUBLISHING...' : <><Send className="w-4 h-4 mr-2" /> PUBLISH NEWS</>}
                </button>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
