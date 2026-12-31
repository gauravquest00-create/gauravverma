'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Download, Eye, Trash2, Upload } from 'lucide-react';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { apiRequest, resolveMediaUrl } from '@/lib/api';

export default function ResumeManagerPage() {
  const [resumes, setResumes] = useState<any[]>([]);
  const [version, setVersion] = useState(`v${new Date().toISOString().slice(0, 10)}`);
  const [uploading, setUploading] = useState(false);

  async function load() {
    const data = await apiRequest('/resume');
    setResumes(data.resumes || []);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', 'Gaurav Verma Resume');
      fd.append('version', version);
      fd.append('isActive', 'true');
      await apiRequest('/resume/upload', { method: 'POST', body: fd });
      await load();
    } finally {
      setUploading(false);
    }
  }

  async function activate(id: string) {
    await apiRequest(`/resume/${id}/activate`, { method: 'PATCH' });
    await load();
  }

  async function remove(id: string) {
    await apiRequest(`/resume/${id}`, { method: 'DELETE' });
    await load();
  }

  return (
    <AdminShell>
      <div className="admin-card-head" style={{ marginBottom: 18 }}>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>Resume Manager</h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Upload PDF versions, preview details, and control the active public resume
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', maxWidth: '100%' }}>
          <input
            className="input mono"
            style={{ width: 140, minWidth: 0 }}
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            placeholder="Version"
          />
          <label className="btn btn-primary" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
            <Upload size={15} /> {uploading ? 'Uploading...' : 'Upload PDF'}
            <input
              type="file"
              accept="application/pdf,.pdf"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleUpload(f);
              }}
            />
          </label>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {resumes.map((r) => {
          const url = resolveMediaUrl(r.url);
          return (
            <div key={r._id} className="card admin-resume-row">
              <div className="admin-resume-meta">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Link href={`/resume/${r._id}`} style={{ fontWeight: 700 }}>
                    {r.title}
                  </Link>
                  <span className="badge">{r.version}</span>
                  {r.isActive && <span className="badge live">Active</span>}
                </div>
                <div className="mono admin-resume-filename">{r.fileName}</div>
              </div>

              <div className="admin-resume-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Link href={`/resume/${r._id}`} className="btn btn-primary">
                  <Eye size={14} /> Details
                </Link>
                {!r.isActive && (
                  <button type="button" className="btn" onClick={() => activate(r._id)}>
                    <CheckCircle2 size={14} /> Set Active
                  </button>
                )}
                <a href={url} target="_blank" rel="noopener noreferrer" className="btn">
                  <Download size={14} /> PDF
                </a>
                <button type="button" className="btn btn-danger" onClick={() => remove(r._id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </AdminShell>
  );
}
