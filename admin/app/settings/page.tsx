'use client';

import { useEffect, useState, FormEvent } from 'react';
import { Save } from 'lucide-react';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { apiRequest } from '@/lib/api';

export default function SettingsPage() {
  const [form, setForm] = useState<any>(null);
  const [saved, setSaved] = useState('');

  useEffect(() => {
    apiRequest('/settings').then((d) => setForm(d.settings)).catch(() => {});
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaved('');
    const res = await apiRequest('/settings', {
      method: 'PATCH',
      body: JSON.stringify(form)
    });
    setForm(res.settings);
    setSaved('Website settings saved and revalidated.');
  }

  if (!form) {
    return (
      <AdminShell>
        <p style={{ color: 'var(--text-secondary)' }}>Loading website settings...</p>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Website Configuration</h1>
      {saved && (
        <div style={{ marginBottom: 14, padding: 10, borderRadius: 10, background: 'rgba(16,185,129,0.14)', color: '#6EE7B7', fontSize: 13 }}>
          {saved}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card" style={{ display: 'grid', gap: 14 }}>
        <div className="two-col">
          <div className="field">
            <label>Display Name</label>
            <input className="input" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field">
            <label>Brand Initials</label>
            <input className="input mono" value={form.brandInitials || ''} onChange={(e) => setForm({ ...form, brandInitials: e.target.value })} />
          </div>
        </div>

        <div className="field">
          <label>Hero Headline</label>
          <input className="input" value={form.heroHeadline || ''} onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })} />
        </div>

        <div className="two-col">
          <div className="field">
            <label>Professional Role</label>
            <input className="input" value={form.professionalRole || ''} onChange={(e) => setForm({ ...form, professionalRole: e.target.value })} />
          </div>
          <div className="field">
            <label>Availability Status</label>
            <input className="input" value={form.availabilityStatus || ''} onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })} />
          </div>
        </div>

        <div className="field">
          <label>Profile Image URL</label>
          <input className="input" value={form.profileImage || ''} onChange={(e) => setForm({ ...form, profileImage: e.target.value })} />
        </div>

        <div className="two-col">
          <div className="field">
            <label>Contact Email</label>
            <input className="input" type="email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="field">
            <label>GitHub URL</label>
            <input className="input" value={form.githubUrl || ''} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} />
          </div>
        </div>

        <div className="two-col">
          <div className="field">
            <label>LinkedIn URL</label>
            <input className="input" value={form.linkedinUrl || ''} onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} />
          </div>
          <div className="field">
            <label>Footer Tagline</label>
            <input className="input" value={form.footerTagline || ''} onChange={(e) => setForm({ ...form, footerTagline: e.target.value })} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
            <input type="checkbox" checked={Boolean(form.isAvailable)} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} />
            Show availability badge
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
            <input type="checkbox" checked={Boolean(form.resumeDownloadEnabled)} onChange={(e) => setForm({ ...form, resumeDownloadEnabled: e.target.checked })} />
            Enable Resume Download button
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary">
            <Save size={15} /> Save Settings
          </button>
        </div>
      </form>
    </AdminShell>
  );
}
