'use client';

import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  previewImageUrl?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Remove',
  cancelLabel = 'Cancel',
  previewImageUrl,
  loading = false,
  onConfirm,
  onCancel
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={() => !loading && onCancel()}
    >
      <div
        className="modal-box"
        style={{ maxWidth: 440, width: '100%' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'rgba(239, 68, 68, 0.16)',
                color: '#F87171',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <AlertTriangle size={18} />
            </span>
            <h2 style={{ fontSize: 17.5, fontWeight: 700, margin: 0 }}>{title}</h2>
          </div>
          <button
            type="button"
            className="btn"
            style={{ width: 32, height: 32, padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
            onClick={() => !loading && onCancel()}
            aria-label="Close modal"
          >
            <X size={15} />
          </button>
        </div>

        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 12, lineHeight: 1.55 }}>
          {description}
        </p>

        {previewImageUrl && (
          <div
            style={{
              marginTop: 12,
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'rgba(9, 9, 11, 0.55)',
              padding: 6,
              display: 'flex',
              justifyContent: 'center'
            }}
          >
            <img
              src={previewImageUrl}
              alt="Item to remove"
              style={{ maxWidth: '100%', maxHeight: 180, objectFit: 'contain', borderRadius: 6 }}
            />
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
          <button type="button" className="btn" disabled={loading} onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className="btn btn-danger" disabled={loading} onClick={onConfirm}>
            {loading ? 'Removing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
