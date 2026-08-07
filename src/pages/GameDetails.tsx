import { useState, useEffect } from 'react';
import { useParams } from 'react-router';
import { doc, getDoc, collection, query, where, getDocs, addDoc, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuthState } from '../hooks/useAuthState';
import { Star, MessageSquare, Monitor, Save, Gamepad2, UserCircle } from 'lucide-react';

export default function GameDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthState();
  const [game, setGame] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    const fetchGame = async () => {
      try {
        const docRef = doc(db, 'games', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setGame({ id: docSnap.id, ...docSnap.data() });
        }
        
        const q = query(collection(db, 'reviews'), where('gameId', '==', id), orderBy('createdAt', 'desc'));
        const reviewsSnap = await getDocs(q);
        setReviews(reviewsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (error) {
        console.error("Error fetching game details", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGame();
  }, [id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;
    setSubmitting(true);
    try {
      const newReview = {
        gameId: id,
        userId: user.uid,
        rating,
        comment,
        createdAt: new Date()
      };
      const docRef = await addDoc(collection(db, 'reviews'), newReview);
      setReviews([{ id: docRef.id, ...newReview }, ...reviews]);
      setComment('');
    } catch (error) {
      console.error("Error submitting review", error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse"><div className="h-96 bg-zinc-900 border border-white/10 mb-8"></div></div>;
  }

  if (!game) {
    return <div className="max-w-7xl mx-auto px-4 py-12 text-center text-white/40 tracking-widest uppercase text-[10px] font-black">GAME NOT FOUND</div>;
  }

  const averageRating = reviews.length > 0 ? (reviews.reduce((a, b) => a + b.rating, 0) / reviews.length).toFixed(1) : 'No ratings';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col lg:flex-row gap-10 mb-12">
        <div className="w-full lg:w-1/3 flex-shrink-0">
          <div className="aspect-[3/4] bg-zinc-900 border border-white/10 overflow-hidden shadow-xl">
            {game.posterUrl ? (
              <img src={game.posterUrl} alt={game.title} className="w-full h-full object-cover grayscale" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-zinc-900"><Gamepad2 className="w-16 h-16 text-white/20" /></div>
            )}
          </div>
        </div>
        
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-4">
            <span className="text-[10px] font-black tracking-widest uppercase bg-white/5 border border-white/10 px-3 py-1 text-white/60">{game.category}</span>
            <span className="text-[10px] font-black tracking-widest uppercase bg-white/5 border border-white/10 px-3 py-1 text-white/60">{game.type}</span>
            <span className="text-[10px] font-black tracking-widest uppercase bg-white/5 border border-white/10 px-3 py-1 text-white/60">{game.releaseYear}</span>
          </div>
          
          <h1 className="text-5xl sm:text-7xl font-black leading-[0.85] tracking-tighter mb-6 uppercase">{game.title}</h1>
          
          <div className="flex items-center space-x-6 mb-8 text-white/40">
            <div className="flex items-center space-x-2">
              <Star className="w-4 h-4 text-[#D1FF26] fill-[#D1FF26]" />
              <span className="font-black text-[#D1FF26] text-lg tracking-widest">{averageRating}</span>
              <span className="text-[10px] font-bold tracking-widest uppercase ml-1">({reviews.length} reviews)</span>
            </div>
          </div>
          
          <div className="bg-zinc-900 border border-white/10 p-8 mb-8">
            <h2 className="text-[10px] font-black text-white/40 tracking-[0.3em] uppercase mb-4">ABOUT THIS GAME</h2>
            <p className="text-white/80 leading-relaxed whitespace-pre-wrap">{game.introduction}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-zinc-900 border border-white/10 p-8">
              <h3 className="text-[10px] font-black text-white/40 tracking-[0.3em] uppercase mb-4 flex items-center"><Monitor className="w-4 h-4 mr-2 text-[#D1FF26]" /> MIN. REQS</h3>
              <ul className="space-y-3 text-xs font-bold">
                <li className="flex"><span className="w-24 text-white/40 tracking-widest uppercase">OS</span> <span className="text-white">{game.sysReqMin?.os || 'N/A'}</span></li>
                <li className="flex"><span className="w-24 text-white/40 tracking-widest uppercase">CPU</span> <span className="text-white">{game.sysReqMin?.cpu || 'N/A'}</span></li>
                <li className="flex"><span className="w-24 text-white/40 tracking-widest uppercase">RAM</span> <span className="text-white">{game.sysReqMin?.ram || 'N/A'}</span></li>
                <li className="flex"><span className="w-24 text-white/40 tracking-widest uppercase">GPU</span> <span className="text-white">{game.sysReqMin?.videoCard || 'N/A'}</span></li>
                <li className="flex"><span className="w-24 text-white/40 tracking-widest uppercase">DIRECTX</span> <span className="text-white">{game.sysReqMin?.directX || 'N/A'}</span></li>
                <li className="flex"><span className="w-24 text-white/40 tracking-widest uppercase">DISK</span> <span className="text-white">{game.sysReqMin?.diskSpace || 'N/A'}</span></li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 pt-12">
        <h2 className="text-2xl font-black text-white mb-8 flex items-center uppercase tracking-tighter">
          <MessageSquare className="w-6 h-6 mr-3 text-[#D1FF26]" />
          REVIEWS
        </h2>

        {user ? (
          <div className="bg-zinc-900 border border-white/10 p-8 mb-10">
            <h3 className="text-[10px] font-black text-white/40 tracking-[0.3em] uppercase mb-4">WRITE A REVIEW</h3>
            <form onSubmit={handleSubmitReview}>
              <div className="flex items-center space-x-2 mb-6">
                <span className="text-[10px] font-bold tracking-widest text-white/40 mr-2 uppercase">RATING:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="focus:outline-none transition-transform hover:scale-110"
                  >
                    <Star className={`w-6 h-6 ${star <= rating ? 'text-[#D1FF26] fill-[#D1FF26]' : 'text-white/20'}`} />
                  </button>
                ))}
              </div>
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="WHAT DID YOU THINK ABOUT THIS GAME?"
                className="w-full bg-transparent border-b border-white/20 py-3 text-sm font-bold text-white focus:outline-none focus:border-[#D1FF26] resize-none mb-6 placeholder:text-white/20 uppercase"
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#D1FF26] text-black text-[10px] font-black uppercase tracking-widest px-8 py-3 hover:bg-white transition-colors disabled:opacity-50"
              >
                {submitting ? 'SUBMITTING...' : 'POST REVIEW'}
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-zinc-900 border border-white/10 p-8 mb-10 text-center">
            <p className="text-[10px] font-black tracking-widest uppercase text-white/40">PLEASE LOG IN TO WRITE A REVIEW.</p>
          </div>
        )}

        <div className="space-y-6">
          {reviews.length === 0 ? (
            <p className="text-[10px] font-black tracking-widest text-white/40 uppercase">NO REVIEWS YET. BE THE FIRST TO REVIEW!</p>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="bg-zinc-900 border border-white/10 p-8">
                <div className="flex justify-between items-start mb-4 border-b border-white/10 pb-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-white/5 flex items-center justify-center border border-white/10">
                      <UserCircle className="w-5 h-5 text-white/40" />
                    </div>
                    <div>
                      <p className="text-[11px] font-black tracking-widest text-white uppercase">User</p>
                      <div className="flex mt-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className={`w-3 h-3 ${star <= review.rating ? 'text-[#D1FF26] fill-[#D1FF26]' : 'text-white/20'}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold tracking-widest uppercase text-white/40">
                    {review.createdAt?.toDate ? review.createdAt.toDate().toLocaleDateString() : 'JUST NOW'}
                  </span>
                </div>
                <p className="text-white/80 text-sm font-bold leading-relaxed">{review.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
