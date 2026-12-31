'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, Trash2, Upload } from 'lucide-react';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { apiRequest, resolveMediaUrl } from '@/lib/api';

export default function MediaLibraryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [assignProjectId, setAssignProjectId] = useState('');
  const [assignRole, setAssignRole] = useState<'cover' | 'gallery'>('cover');

  async function load() {
    const [m, p] = await Promise.all([apiRequest('/media'), apiRequest('/projects/admin')]);
    setItems(m.items || []);
    setProjects(p.projects || []);
    if (!assignProjectId && p.projects?.[0]) {
      setAssignProjectId(p.projects[0]._id);
    }
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name);
      fd.append('kind', assignRole === 'cover' ? 'cover' : 'screenshot');
      await apiRequest('/media/upload', { method: 'POST', body: fd });
      await load();
    } finally {
      setUploading(false);
    }
  }

  async function handleAssign(mediaId: string) {
    if (!assignProjectId) return;
    await apiRequest(`/media/${mediaId}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ projectId: assignProjectId, role: assignRole })
    });
    await load();
  }

  async function handleDelete(mediaId: string) {
    await apiRequest(`/media/${mediaId}`, { method: 'DELETE' });
    await load();
  }

  return (
    <AdminShell>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>Media Library</h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>Upload covers &amp; screenshots and open details for any asset</p>
        </div>

        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          <Upload size={15} /> {uploading ? 'Uploading...' : 'Upload Image'}
          <input
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUpload(f);
            }}
          />
        </label>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Quick-assign target:</span>
        <select className="select" style={{ maxWidth: 260 }} value={assignProjectId} onChange={(e) => setAssignProjectId(e.target.value)}>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
        <select className="select" style={{ maxWidth: 160 }} value={assignRole} onChange={(e) => setAssignRole(e.target.value as 'cover' | 'gallery')}>
          <option value="cover">Cover Image</option>
          <option value="gallery">Gallery Image</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 14 }}>
        {items.map((item) => (
          <div key={item._id} className="card" style={{ padding: 12, display: 'grid', gap: 10 }}>
            <Link href={`/media/${item._id}`}>
              <img
                src={resolveMediaUrl(item.url)}
                alt={item.title}
                style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover', borderRadius: 10 }}
              />
            </Link>
            <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {item.title}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Link href={`/media/${item._id}`} className="btn" style={{ padding: '8px 10px' }} title="Details">
                <Eye size={14} />
              </Link>
              <button type="button" className="btn" style={{ flex: 1, fontSize: 12 }} onClick={() => handleAssign(item._id)}>
                Assign {assignRole}
              </button>
              <button type="button" className="btn btn-danger" style={{ padding: '8px 10px' }} onClick={() => handleDelete(item._id)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
