import type { Metadata } from 'next';
import { Download, FileText } from 'lucide-react';
import { API_BASE, fetchActiveResume, fetchSiteSettings } from '@/lib/api';
import { PageNav } from '@/components/PageNav';
import { ResumeViewer } from '@/components/ResumeViewer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Resume',
  description: 'View and download the latest active resume for Gaurav Verma.',
  alternates: { canonical: '/resume' }
};

export default async function ResumePage() {
  const [resume, settings] = await Promise.all([fetchActiveResume(), fetchSiteSettings()]);
  const previewUrl = resume ? `${API_BASE}/resume/active/view` : '';
  const downloadUrl = resume ? `${API_BASE}/resume/active/download` : '';

  return (
    <div className="page-shell">
      <div className="container">
        <PageNav backHref="/" backLabel="Back to Home" items={[{ label: 'Resume' }]} />

        <div className="section-header-row" style={{ marginBottom: 22 }}>
          <div>
            <div className="status-pill">
              <span className="status-dot" />
              <span>Active Resume</span>
            </div>
            <h1 className="page-title">{settings.name} — Resume</h1>
          </div>

          {resume && (
            <a
              href={downloadUrl}
              className="btn-primary btn-liquid btn-liquid-primary"
            >
              <Download size={16} />
              <span>Download PDF ({resume.version})</span>
            </a>
          )}
        </div>

        {resume ? (
          <ResumeViewer
            title={resume.title || `${settings.name} Resume`}
            version={resume.version}
            fileName={resume.fileName}
            previewUrl={previewUrl}
            downloadUrl={downloadUrl}
          />
        ) : (
          <div className="surface-card" style={{ padding: 40, textAlign: 'center' }}>
            <FileText size={32} color="#60A5FA" style={{ margin: '0 auto 12px' }} />
            <h2 style={{ fontSize: 18, fontWeight: 600 }}>No Active Resume Uploaded Yet</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 8 }}>
              Upload and activate a PDF resume in the Admin CMS Resume Manager to publish it here automatically.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
