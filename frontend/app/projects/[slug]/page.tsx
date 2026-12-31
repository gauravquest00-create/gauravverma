import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, CheckCircle2, Layers } from 'lucide-react';
import { fetchProjectBySlug, resolveMediaUrl } from '@/lib/api';
import { MarkdownRenderer } from '@/components/projects/MarkdownRenderer';
import { ProjectActionBar } from '@/components/projects/ProjectActionBar';
import { PageNav } from '@/components/PageNav';

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchProjectBySlug(slug);
  if (!data) return { title: 'Project Not Found' };

  const { project } = data;
  return {
    title: project.seoTitle || project.name,
    description: project.seoDescription || project.description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: project.seoTitle || `${project.name} — GAURAV`,
      description: project.seoDescription || project.description,
      images: project.coverImage ? [resolveMediaUrl(project.coverImage)] : undefined
    }
  };
}

export default async function ProjectDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchProjectBySlug(slug);
  if (!data) notFound();

  const { project, related } = data;
  const cover = resolveMediaUrl(project.coverImage);

  return (
    <div className="page-shell">
      <div className="container">
        <PageNav
          backHref="/projects"
          backLabel="Back to Projects"
          items={[
            { label: 'Projects', href: '/projects' },
            { label: project.name }
          ]}
        />

        <div className="detail-hero" data-gsap="reveal">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span className="status-pill">
                <span className="status-dot" />
                <span>Live</span>
              </span>
              <span className="mono" style={{ fontSize: 12, color: 'var(--primary)' }}>
                {project.number} · {project.categories.join(' / ')}
              </span>
            </div>

            <h1 className="page-title" style={{ marginTop: 14 }}>{project.name}</h1>
            {project.tagline && (
              <p style={{ fontSize: 18, color: 'var(--text)', marginTop: 8, fontWeight: 500 }}>
                {project.tagline}
              </p>
            )}
            <p className="page-desc">{project.description}</p>

            {/* Live Demo + Interactive README Preview + GitHub Repo Actions */}
            <ProjectActionBar
              projectName={project.name}
              liveUrl={project.liveUrl}
              githubUrl={project.githubUrl}
              readme={project.readme}
            />
          </div>

          <div className="carousel-cover" style={{ borderRadius: 18, borderColor: 'var(--border)' }}>
            {cover ? (
              <img src={cover} alt={project.name} />
            ) : (
              <div className="cover-fallback" style={{ padding: 28 }}>
                <span className="mono" style={{ fontSize: 12, color: 'var(--primary)' }}>
                  {project.number} // {project.type}
                </span>
                <div>
                  <div style={{ fontSize: 28, fontWeight: 800 }}>{project.name}</div>
                  <div style={{ fontSize: 14, color: '#94A3B8', marginTop: 4 }}>{project.tagline}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {project.stats && project.stats.length > 0 && (
          <div className="detail-section" data-gsap="reveal">
            <h2>Project Statistics</h2>
            <div className="stats-grid-3">
              {project.stats.slice(0, 3).map((st, idx) => (
                <div key={idx} className="stat-box">
                  <div className="mono" style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>
                    {st.value}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {project.overview && (
          <div className="detail-section" data-gsap="reveal">
            <h2>Overview</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>{project.overview}</p>
          </div>
        )}

        {(project.problem || project.solution) && (
          <div className="detail-section" data-gsap="reveal">
            <h2>Problem &amp; Solution</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18 }}>
              {project.problem && (
                <div className="stat-box">
                  <div className="mono" style={{ fontSize: 12, color: '#F87171', marginBottom: 8 }}>PROBLEM</div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{project.problem}</p>
                </div>
              )}
              {project.solution && (
                <div className="stat-box">
                  <div className="mono" style={{ fontSize: 12, color: '#34D399', marginBottom: 8 }}>SOLUTION</div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{project.solution}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {project.features && project.features.length > 0 && (
          <div className="detail-section" data-gsap="reveal">
            <h2>Core Features</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
              {project.features.map((feat, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', color: 'var(--text)', fontSize: 14 }}>
                  <CheckCircle2 size={16} color="#10B981" style={{ marginTop: 3, flexShrink: 0 }} />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {project.galleryImages && project.galleryImages.length > 0 && (
          <div className="detail-section" data-gsap="reveal">
            <h2>Project Screenshots</h2>
            <div className="gallery-grid">
              {project.galleryImages.map((img, i) => (
                <img
                  key={i}
                  src={resolveMediaUrl(img)}
                  alt={`${project.name} screenshot ${i + 1}`}
                  className="gallery-img"
                  loading="lazy"
                />
              ))}
            </div>
          </div>
        )}

        {project.architecture && (
          <div className="detail-section" data-gsap="reveal">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Layers size={18} color="#3B82F6" />
              <span>Architecture &amp; Engineering Details</span>
            </h2>
            <MarkdownRenderer content={project.architecture} />
          </div>
        )}

        {project.technologies && project.technologies.length > 0 && (
          <div className="detail-section" data-gsap="reveal">
            <h2>Technology Stack</h2>
            <div className="tag-row">
              {project.technologies.map((tech) => (
                <span key={tech} className="tag-chip mono" style={{ padding: '7px 14px', fontSize: 13 }}>
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        {project.highlights && project.highlights.length > 0 && (
          <div className="detail-section" data-gsap="reveal">
            <h2>Engineering Highlights</h2>
            <ul style={{ marginLeft: 20, color: 'var(--text-secondary)', display: 'grid', gap: 8 }}>
              {project.highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>
        )}

        {project.readme && (
          <div id="readme-docs" className="detail-section" data-gsap="reveal">
            <h2>README Documentation</h2>
            <MarkdownRenderer content={project.readme} />
          </div>
        )}

        {related.length > 0 && (
          <div style={{ marginTop: 42 }} data-gsap="reveal">
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 18 }}>Related Projects</h2>
            <div className="projects-grid">
              {related.map((rel) => (
                <Link key={rel._id || rel.slug} href={`/projects/${rel.slug}`} className="build-card">
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span className="mono" style={{ fontSize: 11, color: 'var(--primary)' }}>
                        {rel.categories[0]}
                      </span>
                      <ArrowUpRight size={15} color="#A1A1AA" />
                    </div>
                    <h3 style={{ fontSize: 17, fontWeight: 700 }}>{rel.name}</h3>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 6 }}>
                      {rel.tagline || rel.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
