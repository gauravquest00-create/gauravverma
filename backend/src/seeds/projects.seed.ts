import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { Project, ProjectCategory } from '../models/Project';
import { AdminUser } from '../models/AdminUser';
import { SiteSettings } from '../models/SiteSettings';
import { env } from '../config/env';
import { hashPassword } from '../services/auth.service';

export interface ProjectItem {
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
  published?: boolean;
  accentColor: string;
  stats: Array<{ label: string; value: string }>;
  highlights: string[];
  coverImage?: string;
  galleryImages?: string[];
  readme?: string;
  architecture?: string;
}

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Real Estate',
  'SaaS & AI',
  'Business & E-com'
];

/**
 * Baseline flagship records matching the supplied design reference screenshots.
 * To seed your complete 12-project dataset verbatim, place your `projects.txt`
 * file inside `backend/src/seeds/projects.txt` and run `npm run seed`.
 * The seeder automatically detects and parses `PROJECTS` from `projects.txt`
 * without altering any field, URL, description, or featured flag.
 */
export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    name: 'BUYIN',
    slug: 'buyin',
    number: '01',
    type: 'Flagship Platform',
    tagline: 'Real Estate Buyer Network',
    description: 'Real Estate Buyer Network connecting verified buyer requirements directly with inventory.',
    overview: 'BUYIN is a production real estate buyer requirement network designed for structured matching and verified demand workflows.',
    features: [
      'Buyer requirement publishing and matching',
      'Structured property discovery',
      'Verified lead and role workflows'
    ],
    technologies: ['Next.js', 'React', 'Node.js', 'MongoDB'],
    categories: ['Real Estate'],
    featured: true,
    published: true,
    accentColor: '#3B82F6',
    stats: [
      { label: 'Category', value: 'Real Estate' },
      { label: 'Architecture', value: 'Full-Stack' },
      { label: 'Status', value: 'Live' }
    ],
    highlights: [
      'End-to-end buyer requirement platform',
      'Database-driven filtering and structured workflows'
    ]
  },
  {
    name: 'REVA ASSISTE',
    slug: 'reva-assiste',
    number: '02',
    type: 'AI Platform',
    tagline: 'AI Sales Intelligence',
    description: 'AI Sales Intelligence system built for automated qualification and sales workflows.',
    overview: 'REVA ASSISTE brings AI-assisted sales intelligence and structured lead handling into a single production interface.',
    features: [
      'AI-powered sales qualification',
      'Structured conversation and lead intelligence',
      'Real-time dashboard insights'
    ],
    technologies: ['Next.js', 'TypeScript', 'Node.js', 'AI'],
    categories: ['SaaS & AI'],
    featured: true,
    published: true,
    accentColor: '#6366F1',
    stats: [
      { label: 'Category', value: 'SaaS & AI' },
      { label: 'Architecture', value: 'AI Workflow' },
      { label: 'Status', value: 'Live' }
    ],
    highlights: [
      'Production AI sales intelligence workflow',
      'Designed for speed and clarity'
    ]
  },
  {
    name: 'Deal Desk',
    slug: 'deal-desk',
    number: '03',
    type: 'SaaS Application',
    tagline: 'QR to Deal',
    description: 'QR to Deal workflow platform for rapid deal capture and structured handoffs.',
    overview: 'Deal Desk streamlines the path from QR capture to active deal management with minimal friction.',
    features: [
      'Instant QR-to-deal intake',
      'Pipeline stage tracking',
      'Mobile-first field usability'
    ],
    technologies: ['Next.js', 'React', 'Node.js', 'MongoDB'],
    categories: ['Real Estate', 'Business & E-com'],
    featured: true,
    published: true,
    accentColor: '#3B82F6',
    stats: [
      { label: 'Category', value: 'Real Estate' },
      { label: 'Flow', value: 'QR to Deal' },
      { label: 'Status', value: 'Live' }
    ],
    highlights: [
      'Fast QR capture to deal pipeline',
      'Built for real-world field conversion'
    ]
  },
  {
    name: 'DealNexis',
    slug: 'dealnexis',
    number: '04',
    type: 'CRM Platform',
    tagline: 'CRM & PropIntel',
    description: 'CRM & PropIntel platform built for real estate pipeline visibility and property intelligence.',
    overview: 'DealNexis combines CRM pipeline tracking with property intelligence for real estate teams.',
    features: [
      'Deal pipeline and contact CRM',
      'Property intelligence organization',
      'Activity and follow-up tracking'
    ],
    technologies: ['Next.js', 'React', 'Node.js', 'MongoDB'],
    categories: ['Real Estate', 'SaaS & AI'],
    featured: true,
    published: true,
    accentColor: '#8B5CF6',
    stats: [
      { label: 'Category', value: 'CRM & PropIntel' },
      { label: 'Architecture', value: 'Full-Stack' },
      { label: 'Status', value: 'Live' }
    ],
    highlights: [
      'Unified CRM and property intelligence workspace',
      'Built for daily operational reliability'
    ]
  }
];

function tryLoadProjectsTxt(): ProjectItem[] | null {
  const candidates = [
    path.resolve(__dirname, 'projects.txt'),
    path.resolve(process.cwd(), 'projects.txt'),
    path.resolve(process.cwd(), '..', 'projects.txt')
  ];

  const foundPath = candidates.find((p) => fs.existsSync(p));
  if (!foundPath) return null;

  console.log(`[Seed] Found projects.txt at ${foundPath} — parsing authoritative dataset...`);
  const raw = fs.readFileSync(foundPath, 'utf-8');

  const match = raw.match(/export\s+const\s+PROJECTS[^=]*=\s*(\[[\s\S]*\]);?/);
  if (!match) {
    console.warn('[Seed] Could not locate `export const PROJECTS = [...]` in projects.txt. Falling back to DEFAULT_PROJECTS.');
    return null;
  }

  try {
    const evaluated = vm.runInNewContext(`(${match[1]})`) as ProjectItem[];
    if (Array.isArray(evaluated) && evaluated.length > 0) {
      console.log(`[Seed] Parsed ${evaluated.length} project records from projects.txt.`);
      return evaluated;
    }
  } catch (err) {
    console.warn('[Seed] Failed to evaluate PROJECTS array from projects.txt:', (err as Error).message);
  }
  return null;
}

export async function seedAdminUser(): Promise<void> {
  const { username, name, email, password } = env.adminSeed;
  const existing = await AdminUser.findOne({ $or: [{ username }, { email }] });

  if (existing) {
    console.log(`[Seed] Admin user '${existing.username}' already exists — preserved.`);
    return;
  }

  const passwordHash = await hashPassword(password);
  await AdminUser.create({
    username,
    name,
    email,
    passwordHash,
    role: 'superadmin'
  });
  console.log(`[Seed] Created initial admin user '${username}' (${email}).`);
}

export async function seedSiteSettings(): Promise<void> {
  const existing = await SiteSettings.findOne({ key: 'primary' });
  if (existing) {
    console.log('[Seed] SiteSettings already exists — preserved.');
    return;
  }

  await SiteSettings.create({
    key: 'primary',
    name: 'Gaurav Verma',
    brandInitials: 'GV',
    heroHeadline: 'I architect and ship production SaaS & AI systems.',
    heroSubheadline: 'Real-world systems solving real business problems.',
    professionalRole: 'Full-Stack Product Engineer',
    availabilityStatus: 'Open to Full-Time Remote Roles',
    isAvailable: true,
    email: env.adminSeed.email,
    githubUrl: 'https://github.com/gauravquest00-create',
    linkedinUrl: 'https://linkedin.com',
    footerTagline: 'Build • Ship • Scale',
    footerCopyright: 'Gaurav Verma',
    resumeDownloadEnabled: true,
    resumeButtonLabel: 'Resume'
  });
  console.log('[Seed] Created default SiteSettings.');
}

export async function seedProjects(): Promise<void> {
  const dataset = tryLoadProjectsTxt() || DEFAULT_PROJECTS;

  let upserted = 0;
  for (let i = 0; i < dataset.length; i++) {
    const item = dataset[i];
    const slug = item.slug.trim().toLowerCase();

    await Project.findOneAndUpdate(
      { slug },
      {
        $set: {
          name: item.name,
          slug,
          number: item.number || String(i + 1).padStart(2, '0'),
          type: item.type || 'Full-Stack Platform',
          tagline: item.tagline || '',
          description: item.description,
          overview: item.overview || '',
          problem: item.problem || '',
          solution: item.solution || '',
          features: item.features || [],
          technologies: item.technologies || [],
          categories: item.categories?.length ? item.categories : ['SaaS & AI'],
          liveUrl: item.liveUrl || '',
          githubUrl: item.githubUrl || '',
          featured: Boolean(item.featured),
          published: item.published !== undefined ? Boolean(item.published) : true,
          accentColor: item.accentColor || '#3B82F6',
          stats: item.stats || [],
          highlights: item.highlights || [],
          sortOrder: i + 1
        },
        $setOnInsert: {
          coverImage: item.coverImage || '',
          galleryImages: item.galleryImages || [],
          readme: item.readme || '',
          architecture: item.architecture || ''
        }
      },
      { upsert: true, new: true }
    );
    upserted++;
  }

  console.log(`[Seed] Idempotently synced ${upserted} project records by slug.`);
}
