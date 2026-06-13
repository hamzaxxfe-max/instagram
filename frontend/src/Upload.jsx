import { useState, useRef } from 'react';
import { posts } from './lib/api';

export default function Upload({ onDone }) {
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      if (caption) fd.append('caption', caption);
      await posts.create(fd);
      onDone();
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="px-4 py-6 animate-fade-in">
      <div className="text-center mb-6">
        <h1 className="text-xl font-bold">New Post</h1>
      </div>

      {!preview ? (
        <div
          className={`border-2 border-dashed rounded-2xl p-12 text-center transition-colors cursor-pointer ${dragOver ? 'border-accent bg-accent/5' : 'border-ig hover:border-text-muted'}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <svg className="mx-auto mb-4" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="4"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
          <p className="text-text-secondary text-sm mb-1">Drag photos here</p>
          <p className="text-text-muted text-xs mb-4">or click to browse</p>
          <button className="ig-btn" onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}>
            Select from computer
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="animate-scale-in">
          <div className="relative rounded-2xl overflow-hidden bg-black mb-4">
            <img src={preview} className="w-full max-h-96 object-contain" alt="" />
            <button
              type="button"
              onClick={() => { setFile(null); setPreview(null); }}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center hover:bg-black/80 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <textarea
            className="ig-input w-full resize-none mb-4"
            rows={3}
            placeholder="Write a caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => { setFile(null); setPreview(null); }}
              className="ig-btn-outline flex-1"
            >
              Cancel
            </button>
            <button
              disabled={uploading}
              className="ig-btn flex-1 flex items-center justify-center gap-2"
            >
              {uploading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {uploading ? 'Uploading...' : 'Share'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
