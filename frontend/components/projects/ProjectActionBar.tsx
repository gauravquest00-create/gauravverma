'use client';

import { useState, useEffect } from 'react';
import { BookOpen, ExternalLink, Github, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ProjectActionBarProps {
  projectName: string;
  liveUrl?: string;
  githubUrl?: string;
  readme?: string;
}

export function ProjectActionBar({
  projectName,
  liveUrl,
  githubUrl,
  readme
}: ProjectActionBarProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!previewOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [previewOpen]);

  return (
    <>
      <div className="cta-buttons" style={{ marginTop: 22 }}>
        {liveUrl ? (
          <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
            <span>Live Demo</span>
            <ExternalLink size={15} />
          </a>
        ) : (
          <span className="btn-secondary" style={{ opacity: 0.65, cursor: 'default' }}>
            <span>Live Demo Pending</span>
          </span>
        )}

        <button
          type="button"
          className="btn-secondary"
          onClick={() => setPreviewOpen(true)}
        >
          <BookOpen size={15} />
          <span>README Preview</span>
        </button>

        {githubUrl && (
          <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">
            <Github size={15} />
            <span>GitHub Repo</span>
            <ExternalLink size={13} />
          </a>
        )}
      </div>

      {previewOpen && (
        <div
          className="readme-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${projectName} README Preview`}
          onClick={() => setPreviewOpen(false)}
        >
          <div className="readme-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="readme-modal-head">
              <div>
                <span className="mono" style={{ fontSize: 11, color: '#60A5FA' }}>
                  DOCUMENTATION PREVIEW
                </span>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>
                  {projectName} — README.md
                </h3>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {readme && (
                  <a
                    href="#readme-docs"
                    className="btn-secondary"
                    style={{ padding: '7px 14px', fontSize: 12.5 }}
                    onClick={() => setPreviewOpen(false)}
                  >
                    Jump to Full Section
                  </a>
                )}
                <button
                  type="button"
                  className="icon-circle-btn"
                  aria-label="Close README preview"
                  onClick={() => setPreviewOpen(false)}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="readme-modal-body">
              {readme && readme.trim() ? (
                <div className="markdown-body">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{readme}</ReactMarkdown>
                </div>
              ) : (
                <div style={{ padding: 28, textAlign: 'center', color: 'var(--text-secondary)' }}>
                  No README documentation has been added for <strong>{projectName}</strong> yet. Upload or author a Markdown README in the Admin CMS to preview it here.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
