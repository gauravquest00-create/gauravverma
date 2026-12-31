import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import '@/styles/admin.css';
import { PwaRegistrar } from '@/components/PwaRegistrar';
import { AdminLayoutWrapper } from '@/components/sidebar/AdminLayoutWrapper';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'GAURAV Admin CMS',
  description: 'Secure Mobile-First Engineering Portfolio CMS',
  manifest: '/gavracadminportal/manifest.json',
  robots: { index: false, follow: false }
};

export const viewport: Viewport = {
  themeColor: '#3B82F6',
  width: 'device-width',
  initialScale: 1
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body>
        <PwaRegistrar />
        <AdminLayoutWrapper>{children}</AdminLayoutWrapper>
      </body>
    </html>
  );
}
