'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Copy, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { apiRequest, resolveMediaUrl } from '@/lib/api';

export default function MediaDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [media, setMedia] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [projectId, setProjectId] = useState('');
  const [role, setRole] = useState<'cover' | 'gallery'>('cover');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    Promise.all([apiRequest(`/media/${params.id}`), apiRequest('/projects/admin')])
      .then(([m, p]) => {
        setMedia(m.media);
        setProjects(p.projects || []);
        if (p.projects?.[0]) setProjectId(p.projects[0]._id);
      })
      .catch(() => {});
  }, [params?.id]);

  async function assign() {
    if (!media || !projectId) return;
    const res = await apiRequest(`/media/${media._id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ projectId, role })
    });
    setMedia(res.media);
  }

  async function handleDelete() {
    if (!media || !confirm('Delete this media asset?')) return;
    await apiRequest(`/media/${media._id}`, { method: 'DELETE' });
    router.push('/media');
  }

  if (!media) {
    return (
      <AdminShell>
        <p style={{ color: 'var(--text-secondary)' }}>Loading media details...</p>
      </AdminShell>
    );
  }

  const fullUrl = resolveMediaUrl(media.url);

  return (
    <AdminShell>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
        <Link href="/media" className="btn"><ArrowLeft size={15} /> Back to Media</Link>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              navigator.clipboard?.writeText(fullUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            <Copy size={14} /> {copied ? 'Copied URL' : 'Copy URL'}
          </button>
          <button type="button" className="btn btn-danger" onClick={handleDelete}>
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <img src={fullUrl} alt={media.title} style={{ width: '100%', borderRadius: 12, display: 'block' }} />
        </div>

        <div className="card" style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          <h1 style={{ fontSize: 20, fontWeight: 700 }}>{media.title}</h1>
          <div className="mono" style={{ fontSize: 12.5, color: 'var(--text-secondary)', display: 'grid', gap: 6 }}>
            <div>Type: {media.mimeType}</div>
            <div>Kind: {media.kind}</div>
            <div>Size: {(media.bytes / 1024).toFixed(1)} KB</div>
            {media.width && media.height && <div>Dimensions: {media.width} × {media.height}</div>}
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'grid', gap: 10 }}>
            <strong>Assign to Project</strong>
            <select className="select" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
            <select className="select" value={role} onChange={(e) => setRole(e.target.value as 'cover' | 'gallery')}>
              <option value="cover">Set as Cover Image</option>
              <option value="gallery">Add to Gallery Screenshots</option>
            </select>
            <button type="button" className="btn btn-primary" onClick={assign}>Assign Media</button>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
