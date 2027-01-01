'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Upload, X } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '@/lib/api';
import { ConfirmModal } from '@/components/ConfirmModal';

const CATEGORIES = ['Real Estate', 'SaaS & AI', 'Business & E-com'] as const;

export interface ProjectFormData {
  _id?: string;
  name: string;
  slug: string;
  number: string;
  type: string;
  tagline: string;
  description: string;
  overview: string;
  problem: string;
  solution: string;
  features: string[];
  technologies: string[];
  categories: string[];
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  published: boolean;
  accentColor: string;
  stats: Array<{ label: string; value: string }>;
  highlights: string[];
  coverImage: string;
  galleryImages: string[];
  readme: string;
  architecture: string;
  seoTitle: string;
  seoDescription: string;
}

const EMPTY_FORM: ProjectFormData = {
  name: '',
  slug: '',
  number: '01',
  type: 'Full-Stack Platform',
  tagline: '',
  description: '',
  overview: '',
  problem: '',
  solution: '',
  features: [],
  technologies: [],
  categories: ['SaaS & AI'],
  liveUrl: '',
  githubUrl: '',
  featured: false,
  published: true,
  accentColor: '#3B82F6',
  stats: [
    { label: '', value: '' },
    { label: '', value: '' },
    { label: '', value: '' }
  ],
  highlights: [],
  coverImage: '',
  galleryImages: [],
  readme: '',
  architecture: '',
  seoTitle: '',
  seoDescription: ''
};

export function ProjectForm({ initial }: { initial?: Partial<ProjectFormData> }) {
  const router = useRouter();
  const isEdit = Boolean(initial?._id);

  const mergedStats = [0, 1, 2].map((i) => initial?.stats?.[i] || { label: '', value: '' });
  const [form, setForm] = useState<ProjectFormData>({
    ...EMPTY_FORM,
    ...initial,
    stats: mergedStats
  });

  const [featuresText, setFeaturesText] = useState((initial?.features || []).join('\n'));
  const [techText, setTechText] = useState((initial?.technologies || []).join(', '));
  const [highlightsText, setHighlightsText] = useState((initial?.highlights || []).join('\n'));
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [removeTarget, setRemoveTarget] = useState<{ type: 'cover' } | { type: 'gallery'; index: number; url: string } | null>(null);

  function toggleCategory(cat: string) {
    setForm((prev) => {
      const exists = prev.categories.includes(cat);
      const next = exists
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat];
      return { ...prev, categories: next.length ? next : [cat] };
    });
  }

  function autoSlug(name: string) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  async function handleInlineUpload(file: File, role: 'cover' | 'gallery') {
    if (role === 'cover') setUploadingCover(true);
    else setUploadingGallery(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', `${form.name || 'project'}-${file.name}`);
      fd.append('kind', role === 'cover' ? 'cover' : 'screenshot');
      if (initial?._id) {
        fd.append('projectId', initial._id);
        fd.append('assignRole', role);
      }
      const res = await apiRequest('/media/upload', { method: 'POST', body: fd });
      const url = res.media?.url;
      if (url) {
        if (role === 'cover') {
          setForm((prev) => ({ ...prev, coverImage: url }));
        } else {
          setForm((prev) => ({ ...prev, galleryImages: [...prev.galleryImages, url] }));
        }
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploadingCover(false);
      setUploadingGallery(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      ...form,
      features: featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
      technologies: techText.split(',').map((s) => s.trim()).filter(Boolean),
      highlights: highlightsText.split('\n').map((s) => s.trim()).filter(Boolean),
      stats: form.stats.filter((s) => s.label.trim() && s.value.trim())
    };

    try {
      if (isEdit) {
        await apiRequest(`/projects/admin/${initial!._id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
        router.push(`/projects/${initial!._id}/view`);
      } else {
        const res = await apiRequest('/projects/admin', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        router.push(res.project?._id ? `/projects/${res.project._id}/view` : '/projects');
      }
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card" style={{ display: 'grid', gap: 18 }}>
      {error && (
        <div style={{ padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.14)', color: '#FCA5A5', fontSize: 13.5 }}>
          {error}
        </div>
      )}

      <div className="two-col">
        <div className="field">
          <label>Project Name *</label>
          <input
            className="input"
            required
            value={form.name}
            onChange={(e) => {
              const name = e.target.value;
              setForm((prev) => ({
                ...prev,
                name,
                slug: isEdit ? prev.slug : autoSlug(name)
              }));
            }}
          />
        </div>
        <div className="field">
          <label>Slug (unique) *</label>
          <input
            className="input mono"
            required
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
          />
        </div>
      </div>

      {/* Inline Cover & Gallery Media Upload */}
      <div className="two-col">
        <div className="field">
          <label>Cover Image (Upload or URL)</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              value={form.coverImage}
              onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
              placeholder="https://... or upload ->"
            />
            <label className="btn btn-primary" style={{ whiteSpace: 'nowrap', cursor: 'pointer' }}>
              <Upload size={14} /> {uploadingCover ? '...' : 'Upload'}
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleInlineUpload(f, 'cover');
                }}
              />
            </label>
          </div>
          {form.coverImage && (
            <div style={{ position: 'relative', marginTop: 8, borderRadius: 10, border: '1px solid var(--border)', background: 'rgba(9,9,11,0.55)', padding: 6 }}>
              <img
                src={resolveMediaUrl(form.coverImage)}
                alt="Cover preview"
                style={{ width: '100%', maxHeight: 180, objectFit: 'contain', borderRadius: 8, display: 'block' }}
              />
              <button
                type="button"
                onClick={() => setRemoveTarget({ type: 'cover' })}
                aria-label="Remove cover image"
                style={{ position: 'absolute', top: 10, right: 10, width: 24, height: 24, borderRadius: 99, border: 'none', background: '#EF4444', color: '#FFF', display: 'grid', placeItems: 'center' }}
              >
                <X size={13} />
              </button>
            </div>
          )}
        </div>

        <div className="field">
          <label>Gallery Screenshots ({form.galleryImages.length})</label>
          <label className="btn" style={{ cursor: 'pointer', width: 'fit-content' }}>
            <Upload size={14} /> {uploadingGallery ? 'Uploading...' : 'Add Screenshot'}
            <input
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleInlineUpload(f, 'gallery');
              }}
            />
          </label>
          {form.galleryImages.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              {form.galleryImages.map((img, i) => (
                <div key={i} style={{ position: 'relative' }}>
                  <img
                    src={resolveMediaUrl(img)}
                    alt={`Gallery ${i + 1}`}
                    style={{ width: 92, height: 60, objectFit: 'contain', background: 'rgba(9,9,11,0.55)', borderRadius: 8, border: '1px solid var(--border)' }}
                  />
                  <button
                    type="button"
                    onClick={() => setRemoveTarget({ type: 'gallery', index: i, url: img })}
                    style={{
                      position: 'absolute',
                      top: -6,
                      right: -6,
                      width: 20,
                      height: 20,
                      borderRadius: 99,
                      border: 'none',
                      background: '#EF4444',
                      color: '#FFF',
                      display: 'grid',
                      placeItems: 'center'
                    }}
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="two-col">
        <div className="field">
          <label>Number (e.g. 01)</label>
          <input className="input mono" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
        </div>
        <div className="field">
          <label>Type (e.g. Flagship Platform)</label>
          <input className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
        </div>
      </div>

      <div className="field">
        <label>Tagline</label>
        <input className="input" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
      </div>

      <div className="field">
        <label>Short Description *</label>
        <textarea className="textarea" rows={2} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>

      <div className="field">
        <label>Overview</label>
        <textarea className="textarea" rows={3} value={form.overview} onChange={(e) => setForm({ ...form, overview: e.target.value })} />
      </div>

      <div className="two-col">
        <div className="field">
          <label>Problem (optional)</label>
          <textarea className="textarea" rows={3} value={form.problem} onChange={(e) => setForm({ ...form, problem: e.target.value })} />
        </div>
        <div className="field">
          <label>Solution (optional)</label>
          <textarea className="textarea" rows={3} value={form.solution} onChange={(e) => setForm({ ...form, solution: e.target.value })} />
        </div>
      </div>

      <div className="field">
        <label>Categories *</label>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {CATEGORIES.map((cat) => {
            const active = form.categories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                className={`btn${active ? ' btn-primary' : ''}`}
                onClick={() => toggleCategory(cat)}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="two-col">
        <div className="field">
          <label>Features (one per line)</label>
          <textarea className="textarea" rows={4} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} />
        </div>
        <div className="field">
          <label>Engineering Highlights (one per line)</label>
          <textarea className="textarea" rows={4} value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} />
        </div>
      </div>

      <div className="two-col">
        <div className="field">
          <label>Technologies (comma-separated)</label>
          <input className="input" value={techText} onChange={(e) => setTechText(e.target.value)} placeholder="Next.js, React, Node.js, MongoDB" />
        </div>
        <div className="field">
          <label>Accent Color</label>
          <input className="input mono" value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} />
        </div>
      </div>

      <div className="two-col">
        <div className="field">
          <label>Live URL</label>
          <input className="input" value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} placeholder="https://..." />
        </div>
        <div className="field">
          <label>GitHub URL (only when available)</label>
          <input className="input" value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} placeholder="https://github.com/..." />
        </div>
      </div>

      <div>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>Three Project Statistics</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
          {form.stats.map((st, idx) => (
            <div key={idx} style={{ display: 'grid', gap: 6, padding: 10, borderRadius: 10, border: '1px solid var(--border)' }}>
              <input
                className="input"
                placeholder={`Stat ${idx + 1} Value`}
                value={st.value}
                onChange={(e) => {
                  const next = [...form.stats];
                  next[idx] = { ...next[idx], value: e.target.value };
                  setForm({ ...form, stats: next });
                }}
              />
              <input
                className="input"
                placeholder={`Stat ${idx + 1} Label`}
                value={st.label}
                onChange={(e) => {
                  const next = [...form.stats];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setForm({ ...form, stats: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="field">
        <label>Architecture &amp; Engineering Details (Markdown)</label>
        <textarea className="textarea mono" rows={4} value={form.architecture} onChange={(e) => setForm({ ...form, architecture: e.target.value })} />
      </div>

      <div className="field">
        <label>README Documentation (Markdown)</label>
        <textarea className="textarea mono" rows={6} value={form.readme} onChange={(e) => setForm({ ...form, readme: e.target.value })} />
      </div>

      <div className="two-col">
        <div className="field">
          <label>SEO Title</label>
          <input className="input" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
        </div>
        <div className="field">
          <label>SEO Description</label>
          <input className="input" value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
          Published (visible on public website)
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
          <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
          Featured (appears in Homepage 3D Carousel when Published)
        </label>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <button type="button" className="btn" onClick={() => router.push('/projects')}>
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn btn-primary">
          <Save size={15} />
          <span>{saving ? 'Saving...' : isEdit ? 'Update Project' : 'Create Project'}</span>
        </button>
      </div>

      <ConfirmModal
        open={Boolean(removeTarget)}
        title={removeTarget?.type === 'cover' ? 'Remove Cover Image?' : 'Remove Screenshot?'}
        description={
          removeTarget?.type === 'cover'
            ? 'Remove this cover image from the project form?'
            : 'Remove this screenshot from the project gallery?'
        }
        confirmLabel="Remove Image"
        previewImageUrl={
          removeTarget?.type === 'cover'
            ? resolveMediaUrl(form.coverImage)
            : removeTarget?.type === 'gallery'
              ? resolveMediaUrl(removeTarget.url)
              : undefined
        }
        onConfirm={() => {
          if (removeTarget?.type === 'cover') {
            setForm((prev) => ({ ...prev, coverImage: '' }));
          } else if (removeTarget?.type === 'gallery') {
            setForm((prev) => ({
              ...prev,
              galleryImages: prev.galleryImages.filter((_, idx) => idx !== removeTarget.index)
            }));
          }
          setRemoveTarget(null);
        }}
        onCancel={() => setRemoveTarget(null)}
      />
    </form>
  );
}
