'use client';

import { useState } from 'react';
import { Download, ExternalLink, FileText, RefreshCw } from 'lucide-react';

interface ResumeViewerProps {
  title: string;
  version: string;
  fileName?: string;
  previewUrl: string;
  downloadUrl: string;
}

export function ResumeViewer({
  title,
  version,
  fileName,
  previewUrl,
  downloadUrl
}: ResumeViewerProps) {
  const [viewerMode, setViewerMode] = useState<'native' | 'gdocs'>('native');
  const gdocsUrl = `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(previewUrl)}`;
  const activeSrc = viewerMode === 'native' ? previewUrl : gdocsUrl;

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="resume-toolbar">
        <div className="resume-toolbar-meta">
          <FileText size={16} color="var(--primary)" style={{ flexShrink: 0 }} />
          <span className="mono" style={{ fontSize: 12.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {fileName || `${title} (${version})`}
          </span>
        </div>
        <div className="resume-toolbar-actions">
          <button
            type="button"
            className="btn-secondary resume-tool-btn"
            onClick={() => setViewerMode((m) => (m === 'native' ? 'gdocs' : 'native'))}
          >
            <RefreshCw size={14} />
            <span>{viewerMode === 'native' ? 'Alt Viewer' : 'Direct PDF'}</span>
          </button>
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary resume-tool-btn"
          >
            <ExternalLink size={14} />
            <span>Open Tab</span>
          </a>
          <a
            href={downloadUrl}
            className="btn-primary btn-liquid btn-liquid-primary resume-tool-btn"
          >
            <Download size={14} />
            <span>Download</span>
          </a>
        </div>
      </div>

      <div className="surface-card resume-frame-card">
        <iframe
          key={viewerMode}
          src={activeSrc}
          title={title}
          className="resume-iframe"
          allow="fullscreen"
        />
        <div className="resume-mobile-fallback">
          <p>
            If your mobile browser doesn&apos;t display the PDF inline, switch to <strong>Alt Viewer</strong>, tap <strong>Open Tab</strong>, or download it directly.
          </p>
        </div>
      </div>
    </div>
  );
}
