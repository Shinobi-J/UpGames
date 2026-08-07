import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Search, Filter, Star, Clock } from 'lucide-react';

export default function Home() {
  const [games, setGames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('');
  const [year, setYear] = useState('');

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const q = query(collection(db, 'games'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const gamesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setGames(gamesData);
      } catch (error) {
        console.error("Error fetching games", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGames();
  }, []);

  const filteredGames = games.filter(game => {
    if (searchTerm && !game.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (category && game.category !== category) return false;
    if (type && game.type !== type) return false;
    if (year && game.releaseYear.toString() !== year) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tighter uppercase">Discover Games</h1>
          <p className="text-white/60 text-sm mt-2 font-bold tracking-widest uppercase text-[10px]">Find the latest releases, news, and reviews</p>
        </div>
        
        <div className="flex-1 w-full md:max-w-md relative group">
          <Search className="absolute left-0 top-1/2 transform -translate-y-1/2 text-white/40 w-4 h-4" />
          <input 
            type="text" 
            placeholder="SEARCH TITLES" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent border-b border-white/20 text-[10px] pl-6 pr-4 py-2 focus:outline-none focus:border-[#D1FF26] tracking-widest uppercase transition-colors"
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-64 flex-shrink-0 space-y-6">
          <div className="border border-white/10 p-6 flex flex-col">
            <h3 className="text-[10px] font-black text-white/40 tracking-[0.3em] uppercase mb-6 flex items-center">
              <Filter className="w-4 h-4 text-[#D1FF26] mr-2" /> Filters
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">Category</label>
                <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-[10px] text-white focus:outline-none focus:border-[#D1FF26] tracking-widest uppercase cursor-pointer transition-colors [&>option]:bg-[#0A0A0A]">
                  <option value="">All Categories</option>
                  <option value="3d">3D</option>
                  <option value="2d">2D</option>
                </select>
              </div>
              
              <div>
                <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">Type</label>
                <select value={type} onChange={e => setType(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-[10px] text-white focus:outline-none focus:border-[#D1FF26] tracking-widest uppercase cursor-pointer transition-colors [&>option]:bg-[#0A0A0A]">
                  <option value="">All Types</option>
                  <option value="action">Action</option>
                  <option value="horror">Horror</option>
                  <option value="shooting">Shooting</option>
                  <option value="rpg">RPG</option>
                  <option value="strategy">Strategy</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-white/60 tracking-widest uppercase mb-2">Release Year</label>
                <select value={year} onChange={e => setYear(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-2 text-[10px] text-white focus:outline-none focus:border-[#D1FF26] tracking-widest uppercase cursor-pointer transition-colors [&>option]:bg-[#0A0A0A]">
                  <option value="">Any Year</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                  <option value="2022">2022</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-video bg-zinc-800 border border-white/10 animate-pulse"></div>
              ))}
            </div>
          ) : filteredGames.length === 0 ? (
            <div className="border border-white/10 p-12 text-center flex flex-col items-center">
              <div className="text-[10px] font-black tracking-widest text-white/40 mb-2">NO GAMES FOUND</div>
              <p className="text-white/60 text-xs">Try adjusting your filters or search term.</p>
            </div>
          ) : (
            <>
              {/* Featured Headline */}
              {filteredGames.length > 0 && (
                <div className="relative h-[320px] bg-zinc-900 border border-white/10 overflow-hidden mb-8 group cursor-pointer" onClick={() => window.location.href = `/game/${filteredGames[0].id}`}>
                  {filteredGames[0].posterUrl && (
                    <div className="absolute inset-0 bg-cover bg-center opacity-60 grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" style={{backgroundImage: `url(${filteredGames[0].posterUrl})`}}></div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
                  <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end">
                    <div className="max-w-2xl">
                      <div className="flex items-center space-x-4 mb-4">
                        <span className="bg-white text-black px-3 py-1 text-[10px] font-black tracking-widest uppercase">FEATURED</span>
                        <span className="text-[10px] font-bold tracking-widest text-[#D1FF26] uppercase">{filteredGames[0].category} • {filteredGames[0].type}</span>
                      </div>
                      <h2 className="text-4xl sm:text-6xl font-black leading-[0.85] tracking-tighter mb-4 uppercase line-clamp-2">{filteredGames[0].title}</h2>
                      <p className="text-white/60 text-sm max-w-md line-clamp-2">{filteredGames[0].introduction}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Game Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredGames.slice(1).map(game => (
                  <Link key={game.id} to={`/game/${game.id}`} className="group cursor-pointer block">
                    <div className="aspect-video bg-zinc-800 border border-white/10 mb-3 relative overflow-hidden">
                      {game.posterUrl && (
                        <img src={game.posterUrl} alt={game.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500" />
                      )}
                      <div className="absolute top-2 right-2 px-2 py-1 bg-black/80 text-[9px] border border-white/20 tracking-widest font-black uppercase text-white">RATING 4.5</div>
                    </div>
                    <h5 className="text-[11px] font-black tracking-widest mb-1 group-hover:text-[#D1FF26] uppercase line-clamp-1">{game.title}</h5>
                    <p className="text-[9px] text-white/40 uppercase tracking-widest">{game.type} • {game.category} • RELEASED {game.releaseYear}</p>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
