import type { Metadata } from 'next';
import { Github, Linkedin, Mail } from 'lucide-react';
import { fetchSiteSettings } from '@/lib/api';
import { ContactForm } from '@/components/ContactForm';
import { PageNav } from '@/components/PageNav';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Reach out to Gaurav Verma for full-time remote engineering roles or SaaS/AI architecture.',
  alternates: { canonical: '/contact' }
};

export default async function ContactPage() {
  const settings = await fetchSiteSettings();

  return (
    <div className="page-shell">
      <div className="container">
        <PageNav backHref="/" backLabel="Back to Home" items={[{ label: 'Contact' }]} />

        <div className="page-header">
          <div className="status-pill">
            <span className="status-dot" />
            <span>{settings.availabilityStatus}</span>
          </div>
          <h1 className="page-title">
            Let&apos;s build something <span className="gradient-text">production-ready.</span>
          </h1>
          <p className="page-desc">
            Direct inquiries go straight into the admin inbox. Expect a fast, focused response.
          </p>
        </div>

        <div className="contact-grid">
          <div className="surface-card" style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>Direct Channels</h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              {settings.name} · {settings.professionalRole}
            </p>

            {settings.email && (
              <a href={`mailto:${settings.email}`} className="btn-secondary btn-liquid" style={{ justifyContent: 'flex-start' }}>
                <Mail size={16} />
                <span>{settings.email}</span>
              </a>
            )}
            {settings.githubUrl && (
              <a href={settings.githubUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary btn-liquid" style={{ justifyContent: 'flex-start' }}>
                <Github size={16} />
                <span>GitHub Profile</span>
              </a>
            )}
            {settings.linkedinUrl && (
              <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary btn-liquid" style={{ justifyContent: 'flex-start' }}>
                <Linkedin size={16} />
                <span>LinkedIn Profile</span>
              </a>
            )}
          </div>

          <ContactForm />
        </div>
      </div>
    </div>
  );
}
