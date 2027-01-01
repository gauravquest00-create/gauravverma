import Link from 'next/link';
import { ArrowUpRight, Github, Linkedin, Mail, Youtube } from 'lucide-react';
import { SiteSettings } from '@/lib/types';

export function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer-wide">
      <div className="footer-wide-container">
        <div className="footer-grid">
          <div className="footer-col-brand">
            <Link href="/" className="brand-link" style={{ fontSize: 18 }}>
              <span className="brand-mark" style={{ fontSize: 24 }}>{settings.brandInitials || 'GV'}</span>
              <span>{settings.name}</span>
            </Link>
            <p className="footer-mission">
              Architecting and shipping production SaaS, AI, and full-stack platforms built for clarity, reliability, and scale.
            </p>
            {settings.isAvailable && (
              <div className="status-pill" style={{ marginTop: 14 }}>
                <span className="status-dot" />
                <span>{settings.availabilityStatus}</span>
              </div>
            )}
          </div>

          <div>
            <div className="footer-heading mono">NAVIGATION</div>
            <div className="footer-col-links">
              <Link href="/">Home</Link>
              <Link href="/projects">Projects</Link>
              <Link href="/architecture">Architecture</Link>
              <Link href="/tech-stack">Tech Stack</Link>
              <Link href="/builds">Other Builds</Link>
            </div>
          </div>

          <div>
            <div className="footer-heading mono">FOR FOUNDERS &amp; TEAMS</div>
            <div className="footer-col-links">
              <Link href="/resume">Active Resume</Link>
              <Link href="/contact">Send Job Invitation</Link>
              <Link href="/contact">Start a SaaS / AI Build</Link>
              {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
            </div>
          </div>

          <div>
            <div className="footer-heading mono">CONNECT</div>
            <div className="footer-col-links">
              {settings.githubUrl && (
                <a href={settings.githubUrl} target="_blank" rel="noopener noreferrer" className="footer-ext">
                  <Github size={15} /> GitHub <ArrowUpRight size={13} />
                </a>
              )}
              {settings.linkedinUrl && (
                <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer" className="footer-ext">
                  <Linkedin size={15} /> LinkedIn <ArrowUpRight size={13} />
                </a>
              )}
              {settings.youtubeUrl && (
                <a href={settings.youtubeUrl} target="_blank" rel="noopener noreferrer" className="footer-ext">
                  <Youtube size={15} /> YouTube <ArrowUpRight size={13} />
                </a>
              )}
              {settings.email && (
                <a href={`mailto:${settings.email}`} className="footer-ext">
                  <Mail size={15} /> Direct Email <ArrowUpRight size={13} />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="footer-bottom-meta">
          <span>© {year} {settings.footerCopyright || settings.name}. All rights reserved.</span>
          <span className="mono">{settings.footerTagline || 'Build • Ship • Scale'}</span>
        </div>
      </div>

      {/* Wide typographic GAURAV VERMA watermark + infinite animated wave line */}
      <div className="footer-watermark-wrap" aria-hidden="true">
        <span className="footer-watermark-text">GAURAV VERMA</span>
        <div className="footer-wave-wrap">
          <svg
            className="footer-wave-svg"
            viewBox="0 0 1440 44"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="gvWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.1" />
                <stop offset="30%" stopColor="#38BDF8" stopOpacity="0.7" />
                <stop offset="65%" stopColor="#8B5CF6" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.1" />
              </linearGradient>
            </defs>
            <path
              className="footer-wave-track"
              d="M0,22 C120,6 240,38 360,22 C480,6 600,38 720,22 C840,6 960,38 1080,22 C1200,6 1320,38 1440,22"
            />
            <path
              className="footer-wave-line"
              d="M0,22 C120,6 240,38 360,22 C480,6 600,38 720,22 C840,6 960,38 1080,22 C1200,6 1320,38 1440,22"
            />
            <path
              className="footer-wave-line-secondary"
              d="M0,24 C120,38 240,10 360,24 C480,38 600,10 720,24 C840,38 960,10 1080,24 C1200,38 1320,10 1440,24"
            />
          </svg>
        </div>
      </div>
    </footer>
  );
}
