'use client';

import { useRef, MouseEvent } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ArrowDown, Download, ExternalLink, Github } from 'lucide-react';
import { ResumeRecord, SiteSettings } from '@/lib/types';
import { resolveMediaUrl } from '@/lib/api';

const DEFAULT_HEADLINE = 'I turn business problems into working software systems.';

function renderHeadline(headline: string) {
  const parts = headline.split(/(working software systems|SaaS\s*&\s*AI|SaaS|AI)/gi);
  return parts.map((part, idx) => {
    if (/^(working software systems|SaaS\s*&\s*AI|SaaS|AI)$/i.test(part)) {
      return (
        <span key={idx} className="gradient-text">
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function HeroSection({
  settings,
  activeResume
}: {
  settings: SiteSettings;
  activeResume?: ResumeRecord | null;
}) {
  const prefersReduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const avatarUrl = resolveMediaUrl(settings.profileImage);
  const resumeHref = activeResume?.url ? resolveMediaUrl(activeResume.url) : '/resume';
  const resumeExternal = Boolean(activeResume?.url);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const smoothRotateX = useSpring(rotateX, { stiffness: 180, damping: 20, mass: 0.5 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 180, damping: 20, mass: 0.5 });

  const handleTiltMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(px * 14);
    rotateX.set(-py * 11);
  };

  const handleTiltLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const headline =
    settings.heroHeadline &&
    settings.heroHeadline !== 'I architect and ship production SaaS & AI systems.'
      ? settings.heroHeadline
      : DEFAULT_HEADLINE;

  return (
    <section className="hero-section">
      <div className="container hero-grid">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          {settings.isAvailable && (
            <div className="status-pill">
              <span className="status-dot" />
              <span>{settings.availabilityStatus}</span>
            </div>
          )}

          <h1 className="hero-headline">{renderHeadline(headline)}</h1>

          <p className="hero-support-text">
            I&apos;m <strong>{settings.name}</strong>, a {settings.professionalRole} building
            production-ready applications, SaaS platforms, CRMs, and AI-powered systems.
          </p>

          <div className="hero-identity">
            <div className="hero-profile">
              <div className="hero-avatar">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={settings.name} />
                ) : (
                  <span className="gradient-text">{settings.brandInitials || 'GV'}</span>
                )}
              </div>
              <div>
                <div className="hero-name">{settings.name}</div>
                <div className="hero-role">{settings.professionalRole}</div>
              </div>
            </div>

            <div className="hero-divider" aria-hidden="true" />

            <div className="hero-mini-stack" aria-label="Core stack">
              <span className="mini-tech-dot mono" style={{ color: '#38BDF8' }} title="React">
                Re
              </span>
              <span className="mini-tech-dot mono" style={{ color: '#FAFAFA' }} title="Next.js">
                N
              </span>
              <span className="mini-tech-dot mono" style={{ color: '#4ADE80' }} title="Node.js">
                JS
              </span>
              <span className="mini-tech-dot mono" style={{ color: '#10B981' }} title="MongoDB">
                DB
              </span>
            </div>
          </div>

          <div className="hero-ctas">
            <a href="#featured-projects" className="btn-primary">
              <span>Explore Projects</span>
              <ArrowDown size={15} />
            </a>

            {settings.resumeDownloadEnabled && (
              <Link
                href={resumeHref}
                target={resumeExternal ? '_blank' : undefined}
                rel={resumeExternal ? 'noopener noreferrer' : undefined}
                className="btn-secondary"
              >
                <Download size={15} />
                <span>Download Resume</span>
              </Link>
            )}

            {settings.githubUrl && (
              <a
                href={settings.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Github size={15} />
                <span>GitHub</span>
                <ExternalLink size={13} />
              </a>
            )}
          </div>
        </motion.div>

        <motion.div
          ref={stageRef}
          className="hero-visual-stage"
          onMouseMove={handleTiltMove}
          onMouseLeave={handleTiltLeave}
          initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{ perspective: 1100 }}
        >
          <motion.div
            style={{
              width: '100%',
              height: '100%',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              rotateX: smoothRotateX,
              rotateY: smoothRotateY,
              transformStyle: 'preserve-3d'
            }}
          >
            <div className="hero-orb" aria-hidden="true" />
            <div className="hero-ring" aria-hidden="true" />

            <div className="floating-card-bg" aria-hidden="true" style={{ transform: 'translateZ(-18px)' }}>
              <div style={{ display: 'flex', gap: 5, marginBottom: 12 }}>
                <span style={{ width: 6, height: 6, borderRadius: 99, background: '#3B82F6' }} />
                <span style={{ width: 6, height: 6, borderRadius: 99, background: '#10B981' }} />
                <span style={{ width: 6, height: 6, borderRadius: 99, background: '#8B5CF6' }} />
              </div>
              <div style={{ height: 6, width: '70%', background: 'rgba(59,130,246,0.35)', borderRadius: 4, marginBottom: 8 }} />
              <div style={{ height: 6, width: '48%', background: 'rgba(255,255,255,0.12)', borderRadius: 4, marginBottom: 18 }} />
              <div style={{ height: 34, borderRadius: 8, background: 'linear-gradient(90deg, rgba(59,130,246,0.22), rgba(139,92,246,0.16))' }} />
            </div>

            <div className="laptop-3d" style={{ transform: 'translateZ(26px)' }}>
              <div className="laptop-screen">
                <div className="laptop-gv">{settings.brandInitials || 'GV'}</div>
                <span className="mono" style={{ fontSize: 10, color: '#64748B', marginTop: 6 }}>
                  PRODUCTION SYSTEMS
                </span>
              </div>
              <div className="laptop-base" />
            </div>

            <div className="floating-badge" style={{ transform: 'translateZ(42px)' }}>
              <span className="status-dot" />
              <span className="mono">Build. Ship. Scale.</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
