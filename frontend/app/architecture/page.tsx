import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Layers, ShieldCheck, Server } from 'lucide-react';
import { fetchPublicProjects } from '@/lib/api';
import { PageNav } from '@/components/PageNav';

export const metadata: Metadata = {
  title: 'Architecture',
  description: 'System design principles and production architectures powering Gaurav Verma’s SaaS and AI platforms.',
  alternates: { canonical: '/architecture' }
};

export default async function ArchitecturePage() {
  const { projects } = await fetchPublicProjects();

  return (
    <div className="page-shell">
      <div className="container">
        <PageNav backHref="/" backLabel="Back to Home" items={[{ label: 'Architecture' }]} />

        <div className="page-header">
          <div className="status-pill blue">
            <span className="status-dot blue" />
            <span>System Design</span>
          </div>
          <h1 className="page-title">End-to-End Architecture</h1>
          <p className="page-desc">
            Modular API layers, database-driven state, secure authentication boundaries, and scalable deployment topologies.
          </p>
        </div>

        <div className="stats-grid-3" style={{ marginBottom: 32 }}>
          <div className="surface-card" style={{ padding: 22 }}>
            <Server size={20} color="#3B82F6" />
            <h2 style={{ fontSize: 17, marginTop: 12 }}>Centralized REST APIs</h2>
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 6 }}>
              Clean separation between public frontends, admin portals, and validated backend services.
            </p>
          </div>
          <div className="surface-card" style={{ padding: 22 }}>
            <ShieldCheck size={20} color="#10B981" />
            <h2 style={{ fontSize: 17, marginTop: 12 }}>Security by Default</h2>
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 6 }}>
              HttpOnly cookies, CSRF checks, rate limiting, and strict schema validation across endpoints.
            </p>
          </div>
          <div className="surface-card" style={{ padding: 22 }}>
            <Layers size={20} color="#8B5CF6" />
            <h2 style={{ fontSize: 17, marginTop: 12 }}>Fast Delivery Cycles</h2>
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 6 }}>
              7-day MVP architecture engineered to scale cleanly into multi-tenant production systems.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 16 }}>
          {projects.map((p) => (
            <Link key={p._id || p.slug} href={`/projects/${p.slug}`} className="surface-card" style={{ padding: 22, display: 'block' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span className="mono" style={{ fontSize: 11, color: '#60A5FA' }}>{p.number} · {p.type}</span>
                  <h3 style={{ fontSize: 19, fontWeight: 700, marginTop: 4 }}>{p.name}</h3>
                </div>
                <ArrowUpRight size={18} color="#A1A1AA" />
              </div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 8 }}>
                {p.architecture || p.overview || p.description}
              </p>
              <div className="tag-row" style={{ marginTop: 14 }}>
                {p.technologies.map((t) => (
                  <span key={t} className="tag-chip mono">{t}</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
