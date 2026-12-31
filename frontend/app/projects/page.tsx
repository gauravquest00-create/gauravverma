import type { Metadata } from 'next';
import { fetchPublicProjects } from '@/lib/api';
import { ProjectsGallery } from '@/components/projects/ProjectsGallery';
import { PageNav } from '@/components/PageNav';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Explore production SaaS, AI, Real Estate, and Business & E-com platforms built by Gaurav Verma.',
  alternates: { canonical: '/projects' }
};

export default async function ProjectsPage() {
  const { projects, categories } = await fetchPublicProjects();

  return (
    <div className="page-shell">
      <div className="container">
        <PageNav backHref="/" backLabel="Back to Home" items={[{ label: 'Projects' }]} />

        <div className="page-header">
          <div className="status-pill">
            <span className="status-dot" />
            <span>Production Portfolio</span>
          </div>
          <h1 className="page-title">Featured &amp; Shipped Projects</h1>
          <p className="page-desc">
            Filter by category, featured flagship systems, or search across technologies.
          </p>
        </div>

        <ProjectsGallery projects={projects} categories={categories} />
      </div>
    </div>
  );
}
