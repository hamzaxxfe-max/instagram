import { useState, useEffect } from 'react';
import { users, posts as postsApi } from './lib/api';

function ProfileSkeleton() {
  return (
    <div className="px-4 py-6 animate-fade-in">
      <div className="flex items-center gap-6 mb-8">
        <div className="w-20 h-20 rounded-full skeleton shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="w-24 h-4 skeleton rounded" />
          <div className="w-48 h-3 skeleton rounded" />
          <div className="flex gap-4">
            <div className="w-12 h-3 skeleton rounded" />
            <div className="w-12 h-3 skeleton rounded" />
            <div className="w-12 h-3 skeleton rounded" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-square skeleton" />
        ))}
      </div>
    </div>
  );
}

export default function Profile({ username, onProfile, isSelf }) {
  const [profile, setProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [p, ps] = await Promise.all([users.profile(username), users.posts(username)]);
        setProfile(p);
        setUserPosts(ps);
      } catch {} finally {
        setLoading(false);
      }
    })();
  }, [username]);

  if (loading) return <ProfileSkeleton />;
  if (!profile) return (
    <div className="text-center py-20 animate-fade-in">
      <svg className="mx-auto mb-4" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
        <circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>
      </svg>
      <p className="text-text-secondary text-sm">User not found</p>
    </div>
  );

  return (
    <div className="animate-fade-in">
      {/* Profile header */}
      <div className="px-4 py-8">
        <div className="flex items-center gap-6">
          <div className="story-ring shrink-0">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-3xl font-bold">
              {profile.username[0].toUpperCase()}
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h1 className="text-xl font-bold truncate">{profile.username}</h1>
              {isSelf && (
                <button className="ig-btn-outline text-xs py-1 px-3">Edit profile</button>
              )}
              {!isSelf && (
                <button className={`ig-btn text-xs py-1 px-4 ${profile.is_following ? 'ig-btn-outline text-text' : ''}`}>
                  {profile.is_following ? 'Following' : 'Follow'}
                </button>
              )}
            </div>
            <div className="flex gap-6 text-sm mb-2">
              <span><strong className="text-text">{profile.post_count}</strong> <span className="text-text-secondary">posts</span></span>
              <span><strong className="text-text">{profile.follower_count}</strong> <span className="text-text-secondary">followers</span></span>
              <span><strong className="text-text">{profile.following_count}</strong> <span className="text-text-secondary">following</span></span>
            </div>
            {profile.display_name && <p className="text-sm font-semibold">{profile.display_name}</p>}
            {profile.bio && <p className="text-sm text-text-secondary mt-0.5">{profile.bio}</p>}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t ig-border" />

      {/* Posts grid */}
      {userPosts.length === 0 ? (
        <div className="text-center py-20">
          <svg className="mx-auto mb-4" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="4"/>
          </svg>
          <p className="text-text-secondary text-sm">No posts yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1">
          {userPosts.map((p, i) => (
            <button
              key={p.id}
              className={`aspect-square overflow-hidden bg-surface group animate-fade-in-up stagger-${(i % 9) + 1}`}
              onClick={() => window.open(p.image_url, '_blank')}
            >
              <img
                src={p.image_url}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                alt=""
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
