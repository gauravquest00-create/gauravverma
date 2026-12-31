export type ProjectCategory = 'Real Estate' | 'SaaS & AI' | 'Business & E-com';

export interface ProjectStat {
  label: string;
  value: string;
}

export interface Project {
  _id: string;
  name: string;
  slug: string;
  number: string;
  type: string;
  tagline: string;
  description: string;
  overview: string;
  problem?: string;
  solution?: string;
  features: string[];
  technologies: string[];
  categories: ProjectCategory[];
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  published: boolean;
  accentColor: string;
  stats: ProjectStat[];
  highlights: string[];
  coverImage?: string;
  galleryImages: string[];
  readme: string;
  architecture?: string;
  seoTitle?: string;
  seoDescription?: string;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface SiteSettings {
  name: string;
  brandInitials: string;
  profileImage: string;
  heroHeadline: string;
  heroSubheadline: string;
  professionalRole: string;
  availabilityStatus: string;
  isAvailable: boolean;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  xUrl: string;
  footerTagline: string;
  footerCopyright: string;
  resumeDownloadEnabled: boolean;
  resumeButtonLabel: string;
}

export interface ResumeRecord {
  _id: string;
  title: string;
  version: string;
  fileName: string;
  url: string;
  bytes: number;
  isActive: boolean;
  notes?: string;
  updatedAt?: string;
}
