'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Upload, FileText, Settings } from 'lucide-react';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { apiRequest } from '@/lib/api';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    apiRequest('/dashboard/overview').then(setData).catch(() => {});
  }, []);

  const m = data?.metrics || {
    totalProjects: 0,
    publishedProjects: 0,
    featuredProjects: 0,
    draftProjects: 0,
    totalEnquiries: 0
  };

  return (
    <AdminShell>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>Dashboard</h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>Live portfolio metrics and quick actions</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link href="/projects/new" className="btn btn-primary"><Plus size={15} /> Add Project</Link>
          <Link href="/media" className="btn"><Upload size={15} /> Upload Media</Link>
          <Link href="/resume" className="btn"><FileText size={15} /> Resume</Link>
          <Link href="/settings" className="btn"><Settings size={15} /> Settings</Link>
        </div>
      </div>

      <div className="metrics-grid">
        {[
          { label: 'Total Projects', value: m.totalProjects },
          { label: 'Published', value: m.publishedProjects },
          { label: 'Featured', value: m.featuredProjects },
          { label: 'Drafts', value: m.draftProjects },
          { label: 'Total Enquiries', value: m.totalEnquiries }
        ].map((item) => (
          <div key={item.label} className="card">
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{item.label}</div>
            <div className="mono" style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>{item.value}</div>
          </div>
        ))}
      </div>

      <div className="two-col" style={{ marginBottom: 18 }}>
        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Recently Added Projects</h2>
          <div style={{ display: 'grid', gap: 10 }}>
            {(data?.recentlyAdded || []).map((p: any) => (
              <Link key={p._id} href={`/projects/${p._id}`} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--border)' }}>
                <span style={{ fontWeight: 500 }}>{p.name}</span>
                <span className={`badge ${p.published ? 'live' : 'draft'}`}>{p.published ? 'Published' : 'Draft'}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Recently Updated Projects</h2>
          <div style={{ display: 'grid', gap: 10 }}>
            {(data?.recentlyUpdated || []).map((p: any) => (
              <Link key={p._id} href={`/projects/${p._id}`} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--border)' }}>
                <span style={{ fontWeight: 500 }}>{p.name}</span>
                <span className={`badge ${p.featured ? 'featured' : 'draft'}`}>{p.featured ? 'Featured' : 'Standard'}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>Recent Enquiries</h2>
          <Link href="/enquiries" style={{ fontSize: 13, color: 'var(--primary)' }}>View all</Link>
        </div>
        {(data?.recentEnquiries || []).length === 0 ? (
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>No enquiries yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: 10 }}>
            {data.recentEnquiries.map((e: any) => (
              <div key={e._id} style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{e.subject}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{e.name} ({e.email})</div>
                </div>
                <span className={`badge ${e.isRead ? 'draft' : 'featured'}`}>{e.isRead ? 'Read' : 'Unread'}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
