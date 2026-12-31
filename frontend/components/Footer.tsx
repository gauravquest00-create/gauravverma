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

      {/* Wide typographic GAURAV VERMA watermark */}
      <div className="footer-watermark-wrap" aria-hidden="true">
        <span className="footer-watermark-text">GAURAV VERMA</span>
      </div>
    </footer>
  );
}
