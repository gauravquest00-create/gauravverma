import { Project, ResumeRecord, SiteSettings } from './types';

export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/$/, '');

export const BACKEND_ORIGIN = API_BASE.replace(/\/api$/, '');

export function resolveMediaUrl(url?: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads/')) return `${BACKEND_ORIGIN}${url}`;
  return url;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  name: 'Gaurav Verma',
  brandInitials: 'GV',
  profileImage: '',
  heroHeadline: 'I architect and ship production SaaS & AI systems.',
  heroSubheadline: 'Real-world systems solving real business problems.',
  professionalRole: 'Full-Stack Product Engineer',
  availabilityStatus: 'Open to Full-Time Remote Roles',
  isAvailable: true,
  email: 'gaurav@gauravverma.dev',
  githubUrl: 'https://github.com/gauravquest00-create',
  linkedinUrl: 'https://linkedin.com',
  youtubeUrl: '',
  xUrl: '',
  footerTagline: 'Build • Ship • Scale',
  footerCopyright: 'Gaurav Verma',
  resumeDownloadEnabled: true,
  resumeButtonLabel: 'Resume'
};

async function safeFetch<T>(path: string, revalidate = 60): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate }
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const data = await safeFetch<{ success: boolean; settings: SiteSettings }>('/settings', 60);
  return data?.settings || DEFAULT_SETTINGS;
}

export async function fetchActiveResume(): Promise<ResumeRecord | null> {
  const data = await safeFetch<{ success: boolean; resume: ResumeRecord | null }>('/resume/active', 60);
  return data?.resume || null;
}

export async function fetchPublicProjects(params?: {
  featured?: boolean;
  category?: string;
  search?: string;
}): Promise<{ projects: Project[]; categories: string[] }> {
  const qs = new URLSearchParams();
  if (params?.featured !== undefined) qs.set('featured', String(params.featured));
  if (params?.category && params.category !== 'All') qs.set('category', params.category);
  if (params?.search) qs.set('search', params.search);
  const suffix = qs.toString() ? `?${qs.toString()}` : '';

  const data = await safeFetch<{ success: boolean; projects: Project[]; categories: string[] }>(
    `/projects/public${suffix}`,
    60
  );
  return {
    projects: data?.projects || [],
    categories: data?.categories || ['Real Estate', 'SaaS & AI', 'Business & E-com']
  };
}

export async function fetchProjectBySlug(
  slug: string
): Promise<{ project: Project; related: Project[] } | null> {
  const data = await safeFetch<{ success: boolean; project: Project; related: Project[] }>(
    `/projects/public/${encodeURIComponent(slug)}`,
    60
  );
  if (!data?.project) return null;
  return { project: data.project, related: data.related || [] };
}
