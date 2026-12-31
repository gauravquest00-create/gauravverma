import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Briefcase,
  Building2,
  Cpu,
  Download,
  Github,
  Globe,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  Rocket,
  ShieldCheck,
  Workflow,
  Zap
} from 'lucide-react';
import { fetchActiveResume, fetchPublicProjects, fetchSiteSettings, resolveMediaUrl } from '@/lib/api';
import { HeroSection } from '@/components/hero/HeroSection';
import { FeaturedCarousel } from '@/components/featured-carousel/FeaturedCarousel';

const CAPABILITIES = [
  {
    icon: Layers,
    title: 'SaaS Applications',
    desc: 'Multi-user web platforms with clean auth, billing-ready structure, and scalable data flows.'
  },
  {
    icon: Briefcase,
    title: 'CRM & Business Systems',
    desc: 'Pipeline tracking, lead intake, role workflows, and operational dashboards built for daily use.'
  },
  {
    icon: Bot,
    title: 'AI-Powered Workflows',
    desc: 'Practical LLM integrations, sales qualification assistants, and automated intelligence pipelines.'
  },
  {
    icon: Building2,
    title: 'PropTech Platforms',
    desc: 'Buyer requirement networks, property discovery portals, and real estate intelligence systems.'
  },
  {
    icon: Workflow,
    title: 'Business Automation',
    desc: 'Webhook pipelines, QR-to-deal capture, form syncs, and automated reporting workflows.'
  },
  {
    icon: Globe,
    title: 'Full-Stack Web Applications',
    desc: 'Fast Next.js interfaces paired with validated Node.js/Express REST APIs and MongoDB.'
  }
];

const TECH_GROUPS = [
  {
    group: 'Frontend',
    items: ['Next.js', 'React', 'TypeScript', 'JavaScript', 'CSS Modules', 'Framer Motion']
  },
  {
    group: 'Backend',
    items: ['Node.js', 'Express.js', 'REST APIs', 'Zod Validation', 'Multer']
  },
  {
    group: 'Database',
    items: ['MongoDB', 'Mongoose', 'Schema Design', 'Indexing']
  },
  {
    group: 'APIs & Integrations',
    items: ['Cloudinary', 'Gemini / LLM APIs', 'Google Sheets API', 'Webhooks']
  },
  {
    group: 'Security',
    items: ['HttpOnly JWT', 'CSRF Protection', 'Rate Limiting', 'bcryptjs']
  },
  {
    group: 'Deployment',
    items: ['Vercel', 'Render', 'MongoDB Atlas', 'Git & GitHub', 'PWA']
  }
];

export default async function HomePage() {
  const [settings, allData, activeResume] = await Promise.all([
    fetchSiteSettings(),
    fetchPublicProjects(),
    fetchActiveResume()
  ]);

  const featuredProjects = allData.projects.filter((p) => p.featured && p.published);
  const resumeHref = activeResume?.url ? resolveMediaUrl(activeResume.url) : '/resume';
  const resumeExternal = Boolean(activeResume?.url);

  return (
    <>
      {/* SECTION 01 — HERO (Who is Gaurav?) */}
      <HeroSection settings={settings} activeResume={activeResume} />

      {/* SECTION 02 — ENGINEERING PROOF */}
      <section className="metrics-section" data-gsap="reveal">
        <div className="container">
          <div className="metrics-bar">
            <div className="metric-item">
              <Layers size={21} className="metric-icon" />
              <div>
                <div className="metric-value mono">5+ Systems</div>
                <div className="metric-label">End-to-End Builds</div>
              </div>
            </div>
            <div className="metric-item">
              <Cpu size={21} className="metric-icon" />
              <div>
                <div className="metric-value mono">Full-Stack</div>
                <div className="metric-label">Ownership</div>
              </div>
            </div>
            <div className="metric-item">
              <Rocket size={21} className="metric-icon emerald" />
              <div>
                <div className="metric-value mono">Live Projects</div>
                <div className="metric-label">Production Ready</div>
              </div>
            </div>
            <div className="metric-item">
              <ShieldCheck size={21} className="metric-icon purple" />
              <div>
                <div className="metric-value mono">Business-Driven</div>
                <div className="metric-label">Engineering</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03 — FEATURED PROJECTS (What has Gaurav built?) */}
      <div data-gsap="reveal">
        <FeaturedCarousel projects={featuredProjects} />
      </div>

      {/* SECTION 04 — WHAT I BUILD (What can Gaurav build?) */}
      <section className="founder-section" data-gsap="stagger">
        <div className="container">
          <div className="section-header-row">
            <div>
              <div className="status-pill blue">
                <span className="status-dot blue" />
                <span>Capabilities</span>
              </div>
              <h2 className="section-title">What I Build</h2>
            </div>
            <Link href="/architecture" className="btn-secondary">
              <span>System Architecture</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="capabilities-grid">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.title} className="pillar-card" data-gsap-item>
                  <div className="pillar-icon-wrap">
                    <Icon size={18} color="#60A5FA" />
                  </div>
                  <h3>{cap.title}</h3>
                  <p>{cap.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 05 — TECHNICAL STACK (What are Gaurav's technical skills?) */}
      <section className="tech-section" data-gsap="stagger">
        <div className="container">
          <div className="section-header-row">
            <div>
              <div className="status-pill blue">
                <span className="status-dot blue" />
                <span>Technical Stack</span>
              </div>
              <h2 className="section-title">Tools I Ship With</h2>
            </div>
            <Link href="/tech-stack" className="btn-secondary">
              <span>Full Stack View</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="tech-groups-grid">
            {TECH_GROUPS.map((g) => (
              <div key={g.group} className="tech-group-card" data-gsap-item>
                <div className="mono tech-group-title">
                  <Zap size={13} color="#3B82F6" />
                  <span>{g.group}</span>
                </div>
                <div className="tag-row">
                  {g.items.map((tech) => (
                    <span key={tech} className="tag-chip mono">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 06 — FINAL CONTACT CTA (Should we hire Gaurav?) */}
      <section className="cta-section" data-gsap="reveal">
        <div className="container">
          <div className="cta-card">
            <div className="gv-pedestal" aria-hidden="true">
              <div className="laptop-gv" style={{ fontSize: 48 }}>
                {settings.brandInitials || 'GV'}
              </div>
              <div className="gv-pedestal-base" />
            </div>

            <div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="status-pill">
                  <span className="status-dot" />
                  <span>Open to Full-Time Remote Roles</span>
                </span>
                <span className="status-pill blue">
                  <MapPin size={12} />
                  <span>Gurugram, India</span>
                </span>
              </div>

              <h2 className="section-title" style={{ marginTop: 16 }}>
                Looking for an engineer who can turn ideas into{' '}
                <span className="gradient-text">working products?</span>
              </h2>
              <p style={{ marginTop: 10, color: 'var(--text-secondary)', fontSize: 15, maxWidth: 600 }}>
                I&apos;m open to Full-Time Remote Product Engineering and Full-Stack opportunities.
              </p>

              <div className="cta-buttons">
                <Link href="/contact" className="btn-primary">
                  <span>Hire / Contact Me</span>
                  <ArrowRight size={15} />
                </Link>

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

                {settings.email && (
                  <a href={`mailto:${settings.email}`} className="btn-secondary">
                    <Mail size={15} />
                    <span>Email</span>
                  </a>
                )}
                {settings.githubUrl && (
                  <a href={settings.githubUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                    <Github size={15} />
                    <span>GitHub</span>
                  </a>
                )}
                {settings.linkedinUrl && (
                  <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                    <Linkedin size={15} />
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
