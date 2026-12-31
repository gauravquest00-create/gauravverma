import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { fetchPublicProjects } from '@/lib/api';
import { PageNav } from '@/components/PageNav';

export const metadata: Metadata = {
  title: 'Builds',
  description: 'Additional production builds, tools, and engineering projects shipped by Gaurav Verma.',
  alternates: { canonical: '/builds' }
};

export default async function BuildsPage() {
  const { projects } = await fetchPublicProjects({ featured: false });

  return (
    <div className="page-shell">
      <div className="container">
        <PageNav backHref="/" backLabel="Back to Home" items={[{ label: 'Builds' }]} />

        <div className="page-header">
          <div className="status-pill blue">
            <span className="status-dot blue" />
            <span>Shipped Builds</span>
          </div>
          <h1 className="page-title">Additional Builds</h1>
          <p className="page-desc">
            Non-featured published systems, vertical tools, and specialized applications.
          </p>
        </div>

        {projects.length === 0 ? (
          <div className="surface-card" style={{ padding: 32, color: 'var(--text-secondary)' }}>
            No additional non-featured builds published yet. View flagship systems on the{' '}
            <Link href="/projects" style={{ color: '#60A5FA', textDecoration: 'underline' }}>
              Projects page
            </Link>.
          </div>
        ) : (
          <div className="compact-builds-grid">
            {projects.map((p) => (
              <Link key={p._id || p.slug} href={`/projects/${p.slug}`} className="build-card">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span className="mono" style={{ fontSize: 11, color: '#60A5FA' }}>{p.categories[0]}</span>
                    <ArrowUpRight size={15} color="#A1A1AA" />
                  </div>
                  <h2 style={{ fontSize: 18, fontWeight: 700 }}>{p.name}</h2>
                  <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 6 }}>
                    {p.tagline || p.description}
                  </p>
                </div>
                <div className="tag-row">
                  {p.technologies.slice(0, 4).map((t) => (
                    <span key={t} className="tag-chip mono">{t}</span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
