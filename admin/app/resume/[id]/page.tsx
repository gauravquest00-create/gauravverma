'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Download, ExternalLink, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { ConfirmModal } from '@/components/ConfirmModal';
import { API_BASE, apiRequest } from '@/lib/api';

export default function ResumeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [resume, setResume] = useState<any>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    if (!params?.id) return;
    const data = await apiRequest(`/resume/${params.id}`);
    setResume(data.resume);
  }

  useEffect(() => {
    load().catch(() => {});
  }, [params?.id]);

  async function activate() {
    if (!resume) return;
    await apiRequest(`/resume/${resume._id}/activate`, { method: 'PATCH' });
    await load();
  }

  async function handleDelete() {
    if (!resume) return;
    setDeleting(true);
    try {
      await apiRequest(`/resume/${resume._id}`, { method: 'DELETE' });
      router.push('/resume');
    } finally {
      setDeleting(false);
    }
  }

  if (!resume) {
    return (
      <AdminShell>
        <p style={{ color: 'var(--text-secondary)' }}>Loading resume version...</p>
      </AdminShell>
    );
  }

  const previewUrl = `${API_BASE}/resume/${resume._id}/view`;
  const downloadUrl = `${API_BASE}/resume/${resume._id}/download`;

  return (
    <AdminShell>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
        <Link href="/resume" className="btn"><ArrowLeft size={15} /> Back to Resumes</Link>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {!resume.isActive && (
            <button type="button" className="btn btn-primary" onClick={activate}>
              <CheckCircle2 size={14} /> Set Active
            </button>
          )}
          <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="btn">
            <ExternalLink size={14} /> Open Tab
          </a>
          <a href={downloadUrl} className="btn btn-primary">
            <Download size={14} /> Download PDF
          </a>
          <button type="button" className="btn btn-danger" onClick={() => setConfirmOpen(true)}>
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>{resume.title}</h1>
          <span className="badge mono">{resume.version}</span>
          {resume.isActive && <span className="badge live">Active Public Resume</span>}
        </div>
        <div className="mono" style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 6, overflowWrap: 'anywhere' }}>
          {resume.fileName} · {(resume.bytes / 1024).toFixed(1)} KB
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden', height: '72vh', background: '#FFFFFF' }}>
        <iframe src={previewUrl} title={resume.title} style={{ width: '100%', height: '100%', border: 'none' }} />
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Delete Resume Version?"
        description={`Permanently delete ${resume.title} (${resume.version})?`}
        confirmLabel="Delete Resume"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </AdminShell>
  );
}
