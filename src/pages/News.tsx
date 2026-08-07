import { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Newspaper } from 'lucide-react';

export default function News() {
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const q = query(collection(db, 'news'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        setNews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching news", error);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex items-center space-x-3 mb-10 border-b border-white/10 pb-6">
        <Newspaper className="w-8 h-8 text-[#D1FF26]" />
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">GAMING NEWS</h1>
          <p className="text-white/40 mt-2 text-[10px] font-bold tracking-widest uppercase">Latest updates and announcements from the gaming world.</p>
        </div>
      </div>

      <div className="space-y-8">
        {loading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="animate-pulse h-48 bg-zinc-900 border border-white/10"></div>
          ))
        ) : news.length === 0 ? (
          <div className="border border-white/10 p-12 text-center text-white/40 text-[10px] font-black tracking-widest uppercase">
            NO NEWS ARTICLES PUBLISHED YET. CHECK BACK LATER!
          </div>
        ) : (
          news.map(article => (
            <article key={article.id} className="bg-zinc-900 border border-white/10 overflow-hidden hover:border-white/20 transition-colors">
              {article.imageUrl && (
                <div className="h-64 w-full bg-black border-b border-white/10">
                  <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" />
                </div>
              )}
              <div className="p-8">
                <span className="text-[10px] font-black tracking-widest uppercase text-[#D1FF26] mb-4 block">ANNOUNCEMENT</span>
                <h2 className="text-3xl font-black text-white mb-4 uppercase tracking-tighter">{article.title}</h2>
                <p className="text-white/80 leading-relaxed mb-6 font-bold">{article.content}</p>
                <div className="text-[9px] font-bold tracking-widest uppercase text-white/40">
                  PUBLISHED {article.createdAt?.toDate ? article.createdAt.toDate().toLocaleDateString() : 'RECENTLY'}
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
