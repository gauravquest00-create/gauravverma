'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, ExternalLink, Github, Pencil, Star, Trash2, Upload } from 'lucide-react';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { ConfirmModal } from '@/components/ConfirmModal';
import { apiRequest, FRONTEND_URL, resolveMediaUrl } from '@/lib/api';

type PendingAction =
  | { type: 'remove-gallery'; url: string }
  | { type: 'remove-cover' }
  | { type: 'delete-project' }
  | null;

export default function ProjectDetailAdminPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [project, setProject] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [actionLoading, setActionLoading] = useState(false);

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

  async function executePendingAction() {
    if (!project || !pendingAction) return;
    setActionLoading(true);
    try {
      if (pendingAction.type === 'remove-gallery') {
        const nextGallery = (project.galleryImages || []).filter((u: string) => u !== pendingAction.url);
        await apiRequest(`/projects/admin/${project._id}`, {
          method: 'PUT',
          body: JSON.stringify({ ...project, galleryImages: nextGallery })
        });
        await load();
      } else if (pendingAction.type === 'remove-cover') {
        await apiRequest(`/projects/admin/${project._id}`, {
          method: 'PUT',
          body: JSON.stringify({ ...project, coverImage: '' })
        });
        await load();
      } else if (pendingAction.type === 'delete-project') {
        await apiRequest(`/projects/admin/${project._id}`, { method: 'DELETE' });
        router.push('/projects');
      }
      setPendingAction(null);
    } finally {
      setActionLoading(false);
    }
  }

  async function toggleStatus(patch: { published?: boolean; featured?: boolean }) {
    if (!project) return;
    await apiRequest(`/projects/admin/${project._id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(patch)
    });
    await load();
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
          <button type="button" className="btn btn-danger" onClick={() => setPendingAction({ type: 'delete-project' })}>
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
          <p style={{ color: 'var(--text)', fontSize: 15 }}>{project.tagline}</p>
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
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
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
              {project.coverImage && (
                <button
                  type="button"
                  className="btn btn-danger"
                  style={{ padding: '7px 10px', fontSize: 12.5 }}
                  onClick={() => setPendingAction({ type: 'remove-cover' })}
                  aria-label="Remove cover image"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
          {project.coverImage ? (
            <div
              style={{
                width: '100%',
                borderRadius: 12,
                border: '1px solid var(--border)',
                background: 'rgba(9, 9, 11, 0.55)',
                padding: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <img
                src={resolveMediaUrl(project.coverImage)}
                alt={project.name}
                style={{ width: '100%', height: 'auto', maxHeight: 280, objectFit: 'contain', borderRadius: 8, display: 'block' }}
              />
            </div>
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {project.galleryImages.map((url: string, idx: number) => (
              <div
                key={`${url}-${idx}`}
                style={{
                  position: 'relative',
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: '1px solid var(--border)',
                  background: 'rgba(9, 9, 11, 0.55)',
                  padding: 4
                }}
              >
                <img
                  src={resolveMediaUrl(url)}
                  alt={`Screenshot ${idx + 1}`}
                  style={{ width: '100%', aspectRatio: '16/10', objectFit: 'contain', display: 'block', borderRadius: 6 }}
                />
                <button
                  type="button"
                  onClick={() => setPendingAction({ type: 'remove-gallery', url })}
                  aria-label="Remove screenshot"
                  title="Remove screenshot"
                  style={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    border: '1px solid rgba(239, 68, 68, 0.65)',
                    background: 'rgba(15, 15, 20, 0.88)',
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
        <div style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {project.readme || '*No README documentation yet.*'}
          </ReactMarkdown>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(pendingAction)}
        title={
          pendingAction?.type === 'delete-project'
            ? `Delete ${project.name}?`
            : pendingAction?.type === 'remove-cover'
              ? 'Remove Cover Image?'
              : 'Remove Screenshot?'
        }
        description={
          pendingAction?.type === 'delete-project'
            ? 'This will permanently delete this project from your portfolio.'
            : pendingAction?.type === 'remove-cover'
              ? 'This cover image will be detached from the project.'
              : 'This screenshot will be removed from the project gallery.'
        }
        confirmLabel={pendingAction?.type === 'delete-project' ? 'Delete Project' : 'Remove Image'}
        previewImageUrl={
          pendingAction?.type === 'remove-gallery'
            ? resolveMediaUrl(pendingAction.url)
            : pendingAction?.type === 'remove-cover' && project.coverImage
              ? resolveMediaUrl(project.coverImage)
              : undefined
        }
        loading={actionLoading}
        onConfirm={executePendingAction}
        onCancel={() => setPendingAction(null)}
      />
    </AdminShell>
  );
}
