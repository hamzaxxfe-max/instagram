import { useState, useRef, useEffect } from 'react';
import { posts } from './lib/api';

function HeartIcon({ filled, animated }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" className={animated ? 'animate-heart-pop' : ''}>
      {filled ? (
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#ed4956" />
      ) : (
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="none" stroke="var(--text)" strokeWidth="1.5" />
      )}
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text)" strokeWidth="1.5">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text)" strokeWidth="1.5">
      <line x1="12" y1="4" x2="12" y2="15" /><polyline points="9 11 12 14 15 11" /><path d="M20 17v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3" />
    </svg>
  );
}

function SaveIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text)" strokeWidth="1.5">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--text)">
      <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
    </svg>
  );
}

export default function PostCard({ post, onProfile, onDeleted, stagger }) {
  const [liked, setLiked] = useState(post.is_liked);
  const [likeCount, setLikeCount] = useState(post.like_count);
  const [deleting, setDeleting] = useState(false);
  const [heartAnimated, setHeartAnimated] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.unobserve(el); } },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const toggleLike = async () => {
    try {
      if (liked) {
        await posts.unlike(post.id);
        setLiked(false);
        setLikeCount((c) => c - 1);
      } else {
        await posts.like(post.id);
        setLiked(true);
        setLikeCount((c) => c + 1);
        setHeartAnimated(true);
        setTimeout(() => setHeartAnimated(false), 400);
      }
    } catch {}
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await posts.delete(post.id);
      onDeleted?.();
    } catch { setDeleting(false); }
  };

  const isOwner = post.user_id === localStorage.getItem('user_id');

  if (!visible) return <div ref={ref} className="h-96 skeleton rounded-xl mb-4" />;

  return (
    <article ref={ref} className={`bg-surface rounded-xl border ig-border mb-4 overflow-hidden animate-fade-in-up ${stagger ? `stagger-${stagger}` : ''}`}>
      <div className="flex items-center justify-between px-4 h-12">
        <button onClick={() => onProfile?.(post.username)} className="flex items-center gap-3">
          <div className="story-ring">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-xs font-bold">
              {post.username?.[0]?.toUpperCase() || '?'}
            </div>
          </div>
          <span className="text-sm font-semibold hover:underline">{post.username || 'user'}</span>
        </button>
        {isOwner && !deleting && (
          <button onClick={handleDelete} className="opacity-50 hover:opacity-100 transition-opacity">
            <DotsIcon />
          </button>
        )}
      </div>
      <div className="relative bg-black">
        <img
          src={post.image_url}
          className="w-full max-h-[600px] object-contain bg-black select-none"
          alt=""
          draggable="false"
          onDoubleClick={() => { if (!liked) toggleLike(); else { setHeartAnimated(true); setTimeout(() => setHeartAnimated(false), 400); } }}
        />
        {heartAnimated && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <svg width="120" height="120" viewBox="0 0 24 24" className="animate-heart-pop">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#fff" />
            </svg>
          </div>
        )}
      </div>
      <div className="px-4 pt-3 pb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <button onClick={toggleLike} className="transition-transform active:scale-90">
              <HeartIcon filled={liked} animated={heartAnimated} />
            </button>
            <button className="transition-transform active:scale-90">
              <CommentIcon />
            </button>
            <button className="transition-transform active:scale-90">
              <ShareIcon />
            </button>
          </div>
          <button className="transition-transform active:scale-90">
            <SaveIcon />
          </button>
        </div>
        <p className="text-sm font-semibold mb-1">{likeCount.toLocaleString()} likes</p>
        {post.caption && (
          <p className="text-sm">
            <button onClick={() => onProfile?.(post.username)} className="font-semibold hover:underline mr-1">{post.username}</button>
            {post.caption}
          </p>
        )}
        <p className="text-xs text-text-muted mt-1.5">
          {new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </p>
      </div>
    </article>
  );
}
