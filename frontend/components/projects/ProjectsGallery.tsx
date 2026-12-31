'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { Project } from '@/lib/types';
import { resolveMediaUrl } from '@/lib/api';

interface ProjectsGalleryProps {
  projects: Project[];
  categories: string[];
}

export function ProjectsGallery({ projects, categories }: ProjectsGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [onlyFeatured, setOnlyFeatured] = useState<boolean>(false);
  const [query, setQuery] = useState<string>('');
  const [searchExpanded, setSearchExpanded] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allCategories = useMemo(() => {
    const base = new Set(['Real Estate', 'SaaS & AI', 'Business & E-com', ...categories]);
    return ['All', ...Array.from(base)];
  }, [categories]);

  const filtered = useMemo(() => {
    return projects.filter((project) => {
      if (onlyFeatured && !project.featured) return false;
      if (selectedCategory !== 'All' && !project.categories.includes(selectedCategory as never)) {
        return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${project.name} ${project.tagline} ${project.description} ${project.technologies.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, selectedCategory, onlyFeatured, query]);

  const openMobileSearch = () => {
    setSearchExpanded(true);
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  const clearOrCloseSearch = () => {
    if (query.trim()) {
      setQuery('');
      inputRef.current?.focus();
    } else {
      setSearchExpanded(false);
    }
  };

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-pills">
          {allCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill${selectedCategory === cat ? ' active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
          <button
            type="button"
            className={`filter-pill${onlyFeatured ? ' active' : ''}`}
            onClick={() => setOnlyFeatured((v) => !v)}
          >
            Featured Only
          </button>
        </div>

        <div className={`search-expand-wrap${searchExpanded || query ? ' expanded' : ''}`}>
          <button
            type="button"
            className="search-mobile-toggle"
            aria-label="Expand search"
            onClick={openMobileSearch}
          >
            <Search size={16} />
          </button>

          <div className="search-desktop-box">
            <Search size={15} className="search-icon-left" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects or tech..."
              className="search-input"
              aria-label="Search projects or technologies"
            />
            {(query || searchExpanded) && (
              <button
                type="button"
                className="search-clear-btn"
                aria-label={query ? 'Clear search' : 'Close search'}
                onClick={clearOrCloseSearch}
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-secondary)' }}>
          No matching projects found. Try clearing your filter or search query.
        </div>
      ) : (
        <div className="projects-grid">
          {filtered.map((project) => {
            const cover = resolveMediaUrl(project.coverImage);
            return (
              <Link
                key={project._id || project.slug}
                href={`/projects/${project.slug}`}
                className="project-card"
              >
                <div className="carousel-cover" style={{ borderRadius: 0 }}>
                  {cover ? (
                    <img src={cover} alt={project.name} loading="lazy" />
                  ) : (
                    <div className="cover-fallback">
                      <span className="mono" style={{ fontSize: 11, color: '#60A5FA' }}>
                        {project.number} // {project.type}
                      </span>
                      <div style={{ fontSize: 20, fontWeight: 700 }}>{project.name}</div>
                    </div>
                  )}
                  <span className="live-badge">
                    <span className="status-dot" style={{ width: 6, height: 6 }} />
                    Live
                  </span>
                </div>

                <div className="project-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="mono" style={{ fontSize: 11, color: '#60A5FA' }}>
                      {project.categories.join(' · ')}
                    </span>
                    <ArrowUpRight size={16} color="#A1A1AA" />
                  </div>
                  <h2 style={{ fontSize: 18, fontWeight: 700 }}>{project.name}</h2>
                  <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                    {project.tagline || project.description}
                  </p>
                  <div className="tag-row" style={{ marginTop: 'auto', paddingTop: 6 }}>
                    {project.technologies.slice(0, 4).map((tech) => (
                      <span key={tech} className="tag-chip mono">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
