import { useState, useEffect, useCallback } from 'react';
import { feed as feedApi } from './lib/api';
import PostCard from './PostCard';

const STORIES = [
  { id: '1', username: 'picflow', bg: 'from-purple-500 to-pink-500' },
  { id: '2', username: 'design', bg: 'from-cyan-500 to-blue-500' },
  { id: '3', username: 'dev', bg: 'from-orange-500 to-red-500' },
  { id: '4', username: 'art', bg: 'from-green-500 to-teal-500' },
  { id: '5', username: 'photo', bg: 'from-yellow-500 to-orange-500' },
  { id: '6', username: 'code', bg: 'from-violet-500 to-purple-500' },
];

function StorySkeleton() {
  return (
    <div className="flex flex-col items-center gap-1 shrink-0">
      <div className="w-16 h-16 rounded-full skeleton" />
      <div className="w-12 h-3 skeleton rounded" />
    </div>
  );
}

function PostSkeleton() {
  return (
    <div className="bg-surface rounded-xl border ig-border mb-4 overflow-hidden">
      <div className="flex items-center gap-3 px-4 h-12">
        <div className="w-8 h-8 rounded-full skeleton" />
        <div className="w-24 h-3 skeleton rounded" />
      </div>
      <div className="h-96 skeleton" />
      <div className="p-4 space-y-2">
        <div className="flex gap-3">
          <div className="w-6 h-6 skeleton rounded" />
          <div className="w-6 h-6 skeleton rounded" />
          <div className="w-6 h-6 skeleton rounded" />
        </div>
        <div className="w-20 h-3 skeleton rounded" />
        <div className="w-48 h-3 skeleton rounded" />
      </div>
    </div>
  );
}

export default function Feed({ onProfile }) {
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await feedApi.get(cursor);
      setPosts((prev) => cursor ? [...prev, ...data.posts] : data.posts);
      setCursor(data.next_cursor);
    } catch {} finally {
      setLoading(false);
    }
  }, [cursor]);

  useEffect(() => { load(); }, []);

  const handleDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  return (
    <div className="px-0 md:px-4">
      {/* Stories */}
      <div className="overflow-x-auto scroll-smooth py-4 px-4 md:px-0">
        <div className="flex gap-4 min-w-max">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => <StorySkeleton key={i} />)
          ) : (
            STORIES.map((s, i) => (
              <div key={s.id} className={`flex flex-col items-center gap-1 shrink-0 animate-fade-in-up stagger-${i + 1}`}>
                <div className="story-ring">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${s.bg} flex items-center justify-center text-white text-lg font-bold`}>
                    {s.username[0].toUpperCase()}
                  </div>
                </div>
                <span className="text-xs text-text-secondary truncate w-14 text-center">{s.username}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Feed posts */}
      <div className="px-4 md:px-0">
        {loading ? (
          Array.from({ length: 2 }).map((_, i) => <PostSkeleton key={i} />)
        ) : posts.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <svg className="mx-auto mb-4" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="4"/>
            </svg>
            <p className="text-text-secondary text-sm mb-1">No posts yet</p>
            <p className="text-text-muted text-xs">Follow users to see their posts</p>
          </div>
        ) : (
          posts.map((p, i) => (
            <PostCard key={p.id} post={p} onProfile={onProfile} onDeleted={() => handleDeleted(p.id)} stagger={(i % 4) + 1} />
          ))
        )}

        {cursor && !loading && (
          <div className="flex justify-center py-6">
            <button
              onClick={() => { setLoading(true); load(); }}
              className="ig-btn-outline px-8"
            >
              Load more
            </button>
          </div>
        )}

        {loading && cursor && (
          <div className="flex justify-center py-6">
            <div className="w-6 h-6 border-2 border-text-muted border-t-text rounded-full animate-spin" />
          </div>
        )}
      </div>
    </div>
  );
}
