import { useState, useEffect, useRef } from 'react';
import { auth, users } from './lib/api';
import Feed from './Feed';
import Explore from './Explore';
import Profile from './Profile';
import Upload from './Upload';

function SearchBar({ onResult }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!q.trim()) { setResults([]); return; }
    const t = setTimeout(async () => {
      try { setResults((await users.search(q)).users || []); } catch { setResults([]); }
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const click = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', click);
    return () => document.removeEventListener('mousedown', click);
  }, []);

  return (
    <div ref={ref} className="relative max-w-xs w-full">
      <svg className="absolute left-3 top-1/2 -translate-y-1/2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
      <input
        className="ig-input w-full pl-9"
        placeholder="Search"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
      />
      {open && results.length > 0 && (
        <div className="absolute top-full mt-1 left-0 right-0 bg-surface border ig-border rounded-xl shadow-xl z-50 py-1 animate-scale-in">
          {results.map((u) => (
            <button key={u.id} className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-surface-hover transition-colors text-left" onClick={() => { onResult(u.username); setOpen(false); setQ(''); }}>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-xs font-bold shrink-0">
                {u.username[0].toUpperCase()}
              </div>
              <span className="text-sm font-medium">{u.username}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Login({ onAuth }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const fn = isRegister ? auth.register : auth.login;
      const data = isRegister
        ? { username, email: `${username}@picflow.local`, password }
        : { username, password };
      const res = await fn(data);
      localStorage.setItem('token', res.access_token);
      localStorage.setItem('username', res.username);
      localStorage.setItem('user_id', res.user_id || '');
      onAuth();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-bg flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xs animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 mb-4">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.5" fill="#fff"/></svg>
          </div>
          <h1 className="text-2xl font-bold">picflow</h1>
          <p className="text-text-secondary text-sm mt-1">{isRegister ? 'Create your account' : 'Sign in to continue'}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input className="ig-input w-full" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" />
          <input type="password" className="ig-input w-full" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete={isRegister ? 'new-password' : 'current-password'} />
          {error && <p className="text-heart text-xs animate-fade-in">{error}</p>}
          <button disabled={loading} className="ig-btn w-full py-2.5 flex items-center justify-center gap-2">
            {loading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {isRegister ? 'Sign Up' : 'Log In'}
          </button>
        </form>
        <div className="mt-6 text-center text-sm text-text-secondary">
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <button className="text-accent font-semibold hover:underline" onClick={() => { setIsRegister(!isRegister); setError(''); }}>
            {isRegister ? 'Log In' : 'Sign Up'}
          </button>
        </div>
      </div>
    </div>
  );
}

function NavIcon({ path, active }) {
  const common = { width: 24, height: 24, fill: active ? 'var(--text)' : 'none', stroke: 'var(--text)', strokeWidth: active ? 0 : 1.5 };
  if (path === 'feed') return <svg {...common} viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>;
  if (path === 'explore') return <svg {...common} viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polygon points="16.5 7.5 12 16.5 7.5 12" fill={active ? 'var(--text)' : 'none'} stroke={active ? 'none' : 'var(--text)'} strokeWidth="1.5"/></svg>;
  if (path === 'upload') return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text)" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="4"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>;
  if (path === 'profile') return <svg {...common} viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>;
  return null;
}

export default function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('token'));
  const [page, setPage] = useState('feed');
  const [profileUser, setProfileUser] = useState('');
  const [prevPage, setPrevPage] = useState('');

  useEffect(() => {
    if (authed) setPage('feed');
  }, [authed]);

  if (!authed) return <Login onAuth={() => setAuthed(true)} />;

  const navigate = (p, user) => {
    setPrevPage(page);
    if (p === 'profile') setProfileUser(user || localStorage.getItem('username'));
    setPage(p);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('user_id');
    setAuthed(false);
  };

  const tabs = [
    { key: 'feed', label: 'Feed' },
    { key: 'explore', label: 'Explore' },
    { key: 'upload', label: '' },
    { key: 'profile', label: '' },
  ];

  const currentUser = localStorage.getItem('username');

  return (
    <div className="min-h-dvh bg-bg">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 h-14 bg-bg border-b ig-border flex items-center px-4 z-40 gap-3">
        <h1 className="text-xl font-bold tracking-tight shrink-0">
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">picflow</span>
        </h1>
        <div className="flex-1 flex justify-center">
          <SearchBar onResult={(u) => navigate('profile', u)} />
        </div>
        <button onClick={handleLogout} className="shrink-0 text-sm text-text-secondary hover:text-text transition-colors" title="Logout">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        </button>
      </header>

      {/* Main content */}
      <main className="pt-14 pb-16 md:pb-0 page-enter" key={page}>
        <div className="max-w-2xl mx-auto">
          {page === 'feed' && <Feed onProfile={(u) => navigate('profile', u)} />}
          {page === 'explore' && <Explore onProfile={(u) => navigate('profile', u)} />}
          {page === 'upload' && <Upload onDone={() => navigate('feed')} />}
          {page === 'profile' && <Profile username={profileUser} onProfile={(u) => navigate('profile', u)} isSelf={profileUser === currentUser} />}
        </div>
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-bg border-t ig-border flex justify-around items-center h-12 z-40 md:hidden">
        {tabs.map((t) => {
          const active = page === t.key;
          return (
            <button
              key={t.key}
              onClick={() => navigate(t.key, t.key === 'profile' ? currentUser : undefined)}
              className={`flex items-center justify-center h-full px-5 transition-transform active:scale-90 ${t.key === 'upload' ? 'relative -top-1' : ''}`}
            >
              {t.key === 'upload' ? (
                <div className="w-10 h-10 rounded-full border-2 border-text flex items-center justify-center">
                  <NavIcon path={t.key} active={active} />
                </div>
              ) : (
                <NavIcon path={t.key} active={active} />
              )}
            </button>
          );
        })}
      </nav>

      {/* Desktop sidebar nav */}
      <nav className="fixed left-0 top-14 bottom-0 w-16 border-r ig-border hidden md:flex flex-col items-center py-4 gap-4 bg-bg z-40">
        {tabs.map((t) => {
          const active = page === t.key;
          return (
            <button
              key={t.key}
              onClick={() => navigate(t.key, t.key === 'profile' ? currentUser : undefined)}
              className="w-12 h-12 flex items-center justify-center rounded-xl hover:bg-surface transition-colors active:scale-90"
              title={t.key.charAt(0).toUpperCase() + t.key.slice(1)}
            >
              {t.key === 'upload' ? (
                <div className="w-9 h-9 rounded-full border-2 border-text flex items-center justify-center">
                  <NavIcon path={t.key} active={active} />
                </div>
              ) : (
                <NavIcon path={t.key} active={active} />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
