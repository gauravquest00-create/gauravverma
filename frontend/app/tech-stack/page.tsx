import type { Metadata } from 'next';
import { fetchPublicProjects } from '@/lib/api';
import { PageNav } from '@/components/PageNav';

export const metadata: Metadata = {
  title: 'Tech Stack',
  description: 'Core engineering technologies used across production SaaS, AI, and full-stack platforms.',
  alternates: { canonical: '/tech-stack' }
};

export default async function TechStackPage() {
  const { projects } = await fetchPublicProjects();

  const counts = new Map<string, number>();
  for (const p of projects) {
    for (const tech of p.technologies) {
      counts.set(tech, (counts.get(tech) || 0) + 1);
    }
  }

  const stackEntries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);

  return (
    <div className="page-shell">
      <div className="container">
        <PageNav backHref="/" backLabel="Back to Home" items={[{ label: 'Tech Stack' }]} />

        <div className="page-header">
          <div className="status-pill blue">
            <span className="status-dot blue" />
            <span>Technology Matrix</span>
          </div>
          <h1 className="page-title">Modern Engineering Stack</h1>
          <p className="page-desc">
            Production technologies actively powering the systems in this portfolio.
          </p>
        </div>

        <div className="projects-grid">
          {stackEntries.map(([tech, count]) => (
            <div key={tech} className="surface-card" style={{ padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 16, fontWeight: 600 }}>{tech}</span>
              <span className="tag-chip mono">
                {count} {count === 1 ? 'system' : 'systems'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
