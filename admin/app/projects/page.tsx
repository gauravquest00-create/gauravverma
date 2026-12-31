'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, FileJson, Pencil, Plus, Star, Trash2, Upload } from 'lucide-react';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { apiRequest } from '@/lib/api';

const SAMPLE_JSON = JSON.stringify(
  [
    {
      name: 'New SaaS Platform',
      slug: 'new-saas-platform',
      number: '05',
      type: 'SaaS & AI',
      tagline: 'Automated workflow engine',
      description: 'Production SaaS platform built with Next.js and MongoDB.',
      overview: 'End-to-end architecture with secure APIs and real-time analytics.',
      features: ['Role-based access', 'Real-time analytics'],
      technologies: ['Next.js', 'TypeScript', 'Node.js', 'MongoDB'],
      categories: ['SaaS & AI'],
      liveUrl: 'https://example.com',
      githubUrl: '',
      featured: false,
      published: true,
      accentColor: '#3B82F6',
      stats: [
        { label: 'Stack', value: 'Full-Stack' },
        { label: 'Cycle', value: '7 Days' },
        { label: 'Status', value: 'Live' }
      ],
      highlights: ['Zero-downtime deployment']
    }
  ],
  null,
  2
);

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [jsonText, setJsonText] = useState('');
  const [importStatus, setImportStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [importing, setImporting] = useState(false);

  async function load() {
    const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    const data = await apiRequest(`/projects/admin${qs}`);
    setProjects(data.projects || []);
  }

  useEffect(() => {
    load().catch(() => {});
  }, [search]);

  async function toggleStatus(id: string, patch: { published?: boolean; featured?: boolean }) {
    await apiRequest(`/projects/admin/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(patch)
    });
    await load();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    await apiRequest(`/projects/admin/${deleteTarget._id}`, { method: 'DELETE' });
    setDeleteTarget(null);
    await load();
  }

  async function handleJsonImport() {
    setImportStatus(null);
    setImporting(true);
    try {
      const parsed = JSON.parse(jsonText);
      const res = await apiRequest('/projects/admin/import', {
        method: 'POST',
        body: JSON.stringify(Array.isArray(parsed) ? { projects: parsed } : parsed)
      });
      setImportStatus({
        type: 'ok',
        text: `Imported successfully: ${res.createdCount} created, ${res.updatedCount} updated.`
      });
      await load();
    } catch (err) {
      setImportStatus({ type: 'err', text: (err as Error).message });
    } finally {
      setImporting(false);
    }
  }

  function handleJsonFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => setJsonText(String(reader.result || ''));
    reader.readAsText(file);
  }

  return (
    <AdminShell>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>Projects</h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Add manually, import via JSON, inspect full details, and manage media
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setImportStatus(null);
              setImportOpen(true);
            }}
          >
            <FileJson size={15} /> Import JSON
          </button>
          <Link href="/projects/new" className="btn btn-primary">
            <Plus size={15} /> Add Project
          </Link>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <input
          className="input"
          style={{ maxWidth: 360 }}
          placeholder="Search projects by name or slug..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {projects.map((p) => (
          <div key={p._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ minWidth: 220, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="mono" style={{ fontSize: 11, color: '#60A5FA' }}>{p.number}</span>
                <Link href={`/projects/${p._id}/view`} style={{ fontSize: 16, fontWeight: 700 }}>
                  {p.name}
                </Link>
                <span className={`badge ${p.published ? 'live' : 'draft'}`}>{p.published ? 'Published' : 'Draft'}</span>
                {p.featured && <span className="badge featured">Featured</span>}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>{p.tagline || p.description}</div>
              <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
                /{p.slug} · {(p.categories || []).join(', ')}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link href={`/projects/${p._id}/view`} className="btn btn-primary">
                <Eye size={14} /> Details
              </Link>
              <Link href={`/projects/${p._id}`} className="btn">
                <Pencil size={14} /> Edit
              </Link>
              <button
                type="button"
                className="btn"
                onClick={() => toggleStatus(p._id, { published: !p.published })}
              >
                {p.published ? 'Unpublish' : 'Publish'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => toggleStatus(p._id, { featured: !p.featured })}
              >
                <Star size={14} /> {p.featured ? 'Featured' : 'Standard'}
              </button>
              <button type="button" className="btn btn-danger" onClick={() => setDeleteTarget(p)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* JSON Import Modal */}
      {importOpen && (
        <div className="modal-backdrop" onClick={() => setImportOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Import Projects (JSON)</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 14 }}>
              Upload a `.json` file or paste a JSON array/object. Matching slugs are updated idempotently.
            </p>

            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <label className="btn" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Choose .json File
                <input
                  type="file"
                  accept=".json,application/json"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleJsonFile(f);
                  }}
                />
              </label>
              <button type="button" className="btn" onClick={() => setJsonText(SAMPLE_JSON)}>
                Load Sample JSON
              </button>
            </div>

            <textarea
              className="textarea mono"
              rows={12}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder='[{"name": "Project Name", "slug": "project-name", ...}]'
            />

            {importStatus && (
              <div
                style={{
                  marginTop: 12,
                  padding: 10,
                  borderRadius: 10,
                  fontSize: 13,
                  background: importStatus.type === 'ok' ? 'rgba(16,185,129,0.14)' : 'rgba(239,68,68,0.14)',
                  color: importStatus.type === 'ok' ? '#6EE7B7' : '#FCA5A5'
                }}
              >
                {importStatus.text}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
              <button type="button" className="btn" onClick={() => setImportOpen(false)}>Close</button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={importing || !jsonText.trim()}
                onClick={handleJsonImport}
              >
                {importing ? 'Importing...' : 'Run JSON Import'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-backdrop" onClick={() => setDeleteTarget(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Delete Project?</h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 18 }}>
              Are you sure you want to permanently delete <strong>{deleteTarget.name}</strong>?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button type="button" className="btn btn-danger" onClick={confirmDelete}>Delete Project</button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
