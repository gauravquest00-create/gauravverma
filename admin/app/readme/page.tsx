'use client';

import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Save, Upload } from 'lucide-react';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { apiRequest } from '@/lib/api';

export default function ReadmeEditorPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [markdown, setMarkdown] = useState('');
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    apiRequest('/projects/admin').then((d) => {
      const list = d.projects || [];
      setProjects(list);
      if (list[0]) {
        setSelectedId(list[0]._id);
        setMarkdown(list[0].readme || '');
      }
    });
  }, []);

  function onSelectProject(id: string) {
    setSelectedId(id);
    const found = projects.find((p) => p._id === id);
    setMarkdown(found?.readme || '');
    setMsg('');
  }

  async function handleSave() {
    if (!selectedId) return;
    setMsg('');
    await apiRequest(`/projects/admin/${selectedId}/readme`, {
      method: 'PATCH',
      body: JSON.stringify({ readme: markdown })
    });
    setProjects((prev) => prev.map((p) => (p._id === selectedId ? { ...p, readme: markdown } : p)));
    setMsg('README saved and public page revalidated.');
  }

  async function handleFileUpload(file: File) {
    if (!selectedId) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await apiRequest(`/projects/admin/${selectedId}/readme/upload`, {
      method: 'POST',
      body: fd
    });
    setMarkdown(res.project?.readme || '');
    setMsg('Markdown file uploaded and saved.');
  }

  return (
    <AdminShell>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>README Documentation Editor</h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>Edit or upload Markdown documentation per project</p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <label className="btn" style={{ cursor: 'pointer' }}>
            <Upload size={15} /> Upload .md
            <input
              type="file"
              accept=".md,.markdown,text/markdown"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileUpload(f);
              }}
            />
          </label>
          <button type="button" className="btn btn-primary" onClick={handleSave}>
            <Save size={15} /> Save README
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <select className="select" style={{ maxWidth: 320 }} value={selectedId} onChange={(e) => onSelectProject(e.target.value)}>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>{p.name} (/{p.slug})</option>
          ))}
        </select>

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={`btn${tab === 'edit' ? ' btn-primary' : ''}`} onClick={() => setTab('edit')}>Editor</button>
          <button type="button" className={`btn${tab === 'preview' ? ' btn-primary' : ''}`} onClick={() => setTab('preview')}>Preview</button>
        </div>
      </div>

      {msg && (
        <div style={{ marginBottom: 14, padding: 10, borderRadius: 10, background: 'rgba(16,185,129,0.14)', color: '#6EE7B7', fontSize: 13 }}>
          {msg}
        </div>
      )}

      <div className="card">
        {tab === 'edit' ? (
          <textarea
            className="textarea mono"
            rows={20}
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="# Project Architecture\n\nWrite Markdown with tables, headings, lists, and fenced code blocks..."
          />
        ) : (
          <div style={{ lineHeight: 1.7, fontSize: 14 }}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {markdown || '*No README content yet.*'}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
