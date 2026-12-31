'use client';

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion, PanInfo } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { Project } from '@/lib/types';
import { resolveMediaUrl } from '@/lib/api';

interface FeaturedCarouselProps {
  projects: Project[];
}

export function FeaturedCarousel({ projects }: FeaturedCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReduced = useReducedMotion();
  const router = useRouter();

  const total = projects.length;

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goPrev, goNext]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -45 || info.velocity.x < -300) {
      goNext();
    } else if (info.offset.x > 45 || info.velocity.x > 300) {
      goPrev();
    }
  };

  if (total === 0) {
    return (
      <section id="featured-projects" className="featured-section">
        <div className="container">
          <div className="surface-card" style={{ padding: 32, textAlign: 'center', color: 'var(--text-secondary)' }}>
            No featured projects published yet. Publish and mark projects as featured in the Admin CMS.
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="featured-projects" className="featured-section">
      <div className="container featured-layout">
        <div>
          <div className="status-pill">
            <span className="status-dot" />
            <span>Featured Work</span>
          </div>
          <h2 className="section-title">Featured Projects</h2>
          <p className="section-sub">
            Real production systems built end-to-end to solve concrete business problems.
          </p>

          <div className="carousel-controls-row">
            <button
              type="button"
              onClick={goPrev}
              className="icon-circle-btn"
              aria-label="Previous featured project"
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="icon-circle-btn"
              aria-label="Next featured project"
            >
              <ArrowRight size={16} />
            </button>
            <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 6 }}>
              {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>

          <div style={{ marginTop: 18 }}>
            <Link href="/projects" className="btn-secondary" style={{ padding: '9px 16px', fontSize: 13 }}>
              <span>View All Projects</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div>
          <div className="carousel-stage" role="region" aria-label="Featured projects carousel">
            <motion.div
              className="carousel-track"
              drag={total > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={handleDragEnd}
            >
              {projects.map((project, idx) => {
                let offset = idx - activeIndex;
                if (offset > total / 2) offset -= total;
                if (offset < -total / 2) offset += total;

                const absOffset = Math.abs(offset);
                const isVisible = absOffset <= 2;
                const isActive = offset === 0;

                if (!isVisible) return null;

                const translateX = offset * 220;
                const rotateY = prefersReduced ? 0 : offset * -18;
                const scale = isActive ? 1 : absOffset === 1 ? 0.87 : 0.74;
                const opacity = isActive ? 1 : absOffset === 1 ? 0.68 : 0.34;
                const zIndex = 30 - absOffset * 10;
                const cover = resolveMediaUrl(project.coverImage);

                return (
                  <motion.article
                    key={project._id || project.slug}
                    className={`carousel-card${isActive ? ' is-active' : ''}`}
                    initial={false}
                    animate={{
                      x: translateX,
                      scale,
                      rotateY,
                      opacity,
                      zIndex
                    }}
                    transition={
                      prefersReduced
                        ? { duration: 0.15 }
                        : { type: 'spring', stiffness: 260, damping: 28 }
                    }
                    whileHover={isActive && !prefersReduced ? { y: -4 } : undefined}
                    onClick={() => {
                      if (isActive) {
                        router.push(`/projects/${project.slug}`);
                      } else {
                        setActiveIndex(idx);
                      }
                    }}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <div className="carousel-cover">
                      {cover ? (
                        <img src={cover} alt={project.name} loading="lazy" />
                      ) : (
                        <div className="cover-fallback">
                          <span className="mono" style={{ fontSize: 11, color: '#60A5FA' }}>
                            {project.number || '01'} // {project.categories[0] || 'SYSTEM'}
                          </span>
                          <div>
                            <div style={{ fontSize: 20, fontWeight: 700, color: '#FFFFFF' }}>
                              {project.name}
                            </div>
                            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>
                              {project.tagline || project.type}
                            </div>
                          </div>
                        </div>
                      )}
                      <span className="live-badge">
                        <span className="status-dot" style={{ width: 6, height: 6 }} />
                        Live
                      </span>
                    </div>

                    <div className="carousel-card-body-stack">
                      <div>
                        <span className="mono" style={{ fontSize: 11, color: '#60A5FA' }}>
                          {project.categories[0] || project.type}
                        </span>
                        <h3 className="carousel-card-title">{project.name}</h3>
                        <p className="carousel-card-sub">
                          {project.tagline || project.description}
                        </p>
                      </div>

                      {project.technologies?.length > 0 && (
                        <div className="tag-row" style={{ marginTop: 8 }}>
                          {project.technologies.slice(0, 3).map((tech) => (
                            <span key={tech} className="tag-chip mono">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="carousel-card-actions">
                        <Link
                          href={`/projects/${project.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="carousel-action-primary"
                        >
                          <span>View Details</span>
                          <ArrowRight size={13} />
                        </Link>
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="carousel-action-live"
                          >
                            <span>Live</span>
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          </div>

          <div className="carousel-dots" role="tablist" aria-label="Select featured project">
            {projects.map((p, idx) => (
              <button
                key={p._id || p.slug}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Show ${p.name}`}
                className={`carousel-dot${idx === activeIndex ? ' active' : ''}`}
                onClick={() => setActiveIndex(idx)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
