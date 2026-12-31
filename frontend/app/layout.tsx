import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import '@/styles/theme.css';
import '@/styles/layout.css';
import '@/styles/home.css';
import '@/styles/pages.css';
import { fetchActiveResume, fetchSiteSettings } from '@/lib/api';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ThreeAmbientCanvas } from '@/components/animations/ThreeAmbientCanvas';
import { GsapRevealProvider } from '@/components/animations/GsapRevealProvider';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans'
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display'
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono'
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Gaurav Verma — Full-Stack Product Engineer | SaaS & AI Systems',
    template: '%s | GAURAV'
  },
  description:
    'I architect and ship production SaaS & AI systems. Explore flagship full-stack platforms, system architectures, and engineering builds.',
  alternates: { canonical: '/' },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' }
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: '/favicon.ico'
  },
  openGraph: {
    type: 'website',
    title: 'Gaurav Verma — Full-Stack Product Engineer',
    description: 'Production SaaS & AI systems, architecture documentation, and live platforms.',
    siteName: 'GAURAV'
  }
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, activeResume] = await Promise.all([
    fetchSiteSettings(),
    fetchActiveResume()
  ]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: settings.name,
    jobTitle: settings.professionalRole,
    email: settings.email,
    sameAs: [settings.githubUrl, settings.linkedinUrl].filter(Boolean)
  };

  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThreeAmbientCanvas />
        <GsapRevealProvider />
        <div className="site-content-layer">
          <Navbar settings={settings} activeResume={activeResume} />
          <main>{children}</main>
          <Footer settings={settings} />
        </div>
      </body>
    </html>
  );
}
