'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, ExternalLink, Github, Pencil, Star, Trash2, Upload } from 'lucide-react';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { apiRequest, FRONTEND_URL, resolveMediaUrl } from '@/lib/api';

export default function ProjectDetailAdminPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [project, setProject] = useState<any>(null);
  const [uploading, setUploading] = useState(false);

  async function load() {
    if (!params?.id) return;
    const data = await apiRequest(`/projects/admin/${params.id}`);
    setProject(data.project);
  }

  useEffect(() => {
    load().catch(() => {});
  }, [params?.id]);

  async function handleQuickUpload(file: File, role: 'cover' | 'gallery') {
    if (!project) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', `${project.name}-${file.name}`);
      fd.append('kind', role === 'cover' ? 'cover' : 'screenshot');
      fd.append('projectId', project._id);
      fd.append('assignRole', role);
      await apiRequest('/media/upload', { method: 'POST', body: fd });
      await load();
    } finally {
      setUploading(false);
    }
  }

  async function handleRemoveGalleryImage(urlToRemove: string) {
    if (!project || !confirm('Remove this screenshot from the gallery?')) return;
    const nextGallery = (project.galleryImages || []).filter((u: string) => u !== urlToRemove);
    await apiRequest(`/projects/admin/${project._id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...project, galleryImages: nextGallery })
    });
    await load();
  }

  async function toggleStatus(patch: { published?: boolean; featured?: boolean }) {
    if (!project) return;
    await apiRequest(`/projects/admin/${project._id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(patch)
    });
    await load();
  }

  async function handleDelete() {
    if (!project || !confirm(`Delete ${project.name}?`)) return;
    await apiRequest(`/projects/admin/${project._id}`, { method: 'DELETE' });
    router.push('/projects');
  }

  if (!project) {
    return (
      <AdminShell>
        <p style={{ color: 'var(--text-secondary)' }}>Loading project details...</p>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
        <Link href="/projects" className="btn">
          <ArrowLeft size={15} /> All Projects
        </Link>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn" onClick={() => toggleStatus({ published: !project.published })}>
            {project.published ? 'Unpublish' : 'Publish'}
          </button>
          <button type="button" className="btn" onClick={() => toggleStatus({ featured: !project.featured })}>
            <Star size={14} /> {project.featured ? 'Featured ON' : 'Featured OFF'}
          </button>
          <a href={`${FRONTEND_URL}/projects/${project.slug}`} target="_blank" rel="noopener noreferrer" className="btn">
            <ExternalLink size={14} /> Public Page
          </a>
          <Link href={`/projects/${project._id}`} className="btn btn-primary">
            <Pencil size={14} /> Edit Full Project
          </Link>
          <button type="button" className="btn btn-danger" onClick={handleDelete}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="two-col" style={{ marginBottom: 18 }}>
        <div className="card" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="mono" style={{ fontSize: 12, color: '#60A5FA' }}>{project.number} · {project.type}</span>
            <span className={`badge ${project.published ? 'live' : 'draft'}`}>{project.published ? 'Published' : 'Draft'}</span>
            {project.featured && <span className="badge featured">Featured</span>}
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 700 }}>{project.name}</h1>
          <p style={{ color: '#E4E4E7', fontSize: 15 }}>{project.tagline}</p>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{project.description}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(project.technologies || []).map((t: string) => (
              <span key={t} className="badge mono">{t}</span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                <ExternalLink size={14} /> Live Demo
              </a>
            )}
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn">
                <Github size={14} /> GitHub Repo
              </a>
            )}
          </div>
        </div>

        <div className="card" style={{ display: 'grid', gap: 12 }}>
          <div className="admin-card-head">
            <strong>Cover Media</strong>
            <label className="btn btn-primary" style={{ cursor: 'pointer', padding: '7px 12px', fontSize: 12.5 }}>
              <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload / Replace Cover'}
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleQuickUpload(f, 'cover');
                }}
              />
            </label>
          </div>
          {project.coverImage ? (
            <img
              src={resolveMediaUrl(project.coverImage)}
              alt={project.name}
              style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover', borderRadius: 12, border: '1px solid var(--border)' }}
            />
          ) : (
            <div style={{ padding: 36, textAlign: 'center', border: '1px dashed var(--border)', borderRadius: 12, color: 'var(--text-muted)' }}>
              No cover image uploaded yet.
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="admin-card-head" style={{ marginBottom: 12 }}>
          <strong>Project Gallery ({(project.galleryImages || []).length})</strong>
          <label className="btn" style={{ cursor: 'pointer', padding: '7px 12px', fontSize: 12.5 }}>
            <Upload size={14} /> Add Screenshot
            <input
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleQuickUpload(f, 'gallery');
              }}
            />
          </label>
        </div>
        {(project.galleryImages || []).length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
            {project.galleryImages.map((url: string, idx: number) => (
              <div
                key={`${url}-${idx}`}
                style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)' }}
              >
                <img
                  src={resolveMediaUrl(url)}
                  alt={`Screenshot ${idx + 1}`}
                  style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover', display: 'block' }}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveGalleryImage(url)}
                  aria-label="Remove screenshot"
                  title="Remove screenshot"
                  style={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    border: '1px solid rgba(239, 68, 68, 0.6)',
                    background: 'rgba(15, 15, 20, 0.85)',
                    color: '#FCA5A5',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>No gallery screenshots uploaded yet.</p>
        )}
      </div>

      <div className="card">
        <div className="admin-card-head" style={{ marginBottom: 12 }}>
          <strong>README Documentation Preview</strong>
          <Link href="/readme" className="btn" style={{ padding: '6px 12px', fontSize: 12.5 }}>Open README Editor</Link>
        </div>
        <div style={{ fontSize: 14, lineHeight: 1.7, color: '#D4D4D8' }}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {project.readme || '*No README documentation yet.*'}
          </ReactMarkdown>
        </div>
      </div>
    </AdminShell>
  );
}
