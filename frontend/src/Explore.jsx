import { useState, useEffect } from 'react';
import { feed } from './lib/api';

function ExploreSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-1">
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="aspect-square skeleton" />
      ))}
    </div>
  );
}

export default function Explore({ onProfile }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await feed.explore();
        setPosts(data.posts);
      } catch {} finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="animate-fade-in">
      {loading ? (
        <ExploreSkeleton />
      ) : posts.length === 0 ? (
        <div className="text-center py-20">
          <svg className="mx-auto mb-4" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
            <circle cx="12" cy="12" r="9"/><polygon points="16.5 7.5 12 16.5 7.5 12" fill="none" stroke="var(--text-muted)" strokeWidth="1.5"/>
          </svg>
          <p className="text-text-secondary text-sm">Nothing to explore yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1">
          {posts.map((p, i) => (
            <button
              key={p.id}
              className={`group relative aspect-square overflow-hidden bg-surface animate-fade-in-up stagger-${(i % 9) + 1}`}
              onClick={() => setSelected(p)}
            >
              <img
                src={p.image_url}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                alt=""
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                <div className="flex gap-6 text-white text-sm font-semibold">
                  <span className="flex items-center gap-1">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                    {p.like_count || 0}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Modal */}
      {selected && (
        <div className="modal-backdrop flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="modal-content max-w-lg w-full bg-surface rounded-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <img src={selected.image_url} className="w-full max-h-[70vh] object-contain bg-black" alt="" />
            <div className="p-4">
              <button onClick={() => onProfile(selected.username)} className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-xs font-bold">
                  {selected.username?.[0]?.toUpperCase() || '?'}
                </div>
                <span className="text-sm font-semibold">{selected.username}</span>
              </button>
              {selected.caption && <p className="text-sm text-text-secondary">{selected.caption}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
