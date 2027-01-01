import { Request, Response, NextFunction } from 'express';
import { Project, ProjectCategory } from '../models/Project';
import { triggerFrontendRevalidation } from '../services/revalidate.service';

const ALLOWED_CATEGORIES: ProjectCategory[] = ['Real Estate', 'SaaS & AI', 'Business & E-com'];

function toSlug(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function getPublicProjects(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { category, featured, search } = req.query;
    const filter: Record<string, unknown> = { published: true };

    if (category && typeof category === 'string' && category !== 'All') {
      filter.categories = category;
    }
    if (featured === 'true') {
      filter.featured = true;
    } else if (featured === 'false') {
      filter.featured = false;
    }
    if (search && typeof search === 'string' && search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: rx },
        { tagline: rx },
        { description: rx },
        { technologies: rx },
        { categories: rx }
      ];
    }

    const projects = await Project.find(filter)
      .sort({ featured: -1, sortOrder: 1, createdAt: -1 })
      .lean();

    const categories = await Project.distinct('categories', { published: true });

    res.json({ success: true, projects, categories });
  } catch (err) {
    next(err);
  }
}

export async function getPublicProjectBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const project = await Project.findOne({
      slug: String(req.params.slug || '').toLowerCase(),
      published: true
    }).lean();

    if (!project) {
      res.status(404).json({ success: false, message: 'Project not found' });
      return;
    }

    const related = await Project.find({
      _id: { $ne: project._id },
      published: true,
      categories: { $in: project.categories }
    })
      .sort({ featured: -1, sortOrder: 1 })
      .limit(3)
      .select('name slug tagline description categories coverImage accentColor liveUrl')
      .lean();

    res.json({ success: true, project, related });
  } catch (err) {
    next(err);
  }
}

export async function getAdminProjects(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { search, status, category } = req.query;
    const filter: Record<string, unknown> = {};

    if (status === 'published') filter.published = true;
    if (status === 'draft') filter.published = false;
    if (status === 'featured') filter.featured = true;
    if (category && typeof category === 'string' && category !== 'All') {
      filter.categories = category;
    }
    if (search && typeof search === 'string' && search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { slug: rx }, { description: rx }];
    }

    const projects = await Project.find(filter).sort({ sortOrder: 1, updatedAt: -1 }).lean();
    res.json({ success: true, projects });
  } catch (err) {
    next(err);
  }
}

export async function getAdminProjectById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const project = await Project.findById(req.params.id).lean();
    if (!project) {
      res.status(404).json({ success: false, message: 'Project not found' });
      return;
    }
    res.json({ success: true, project });
  } catch (err) {
    next(err);
  }
}

export async function createProject(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const project = await Project.create(req.body);
    await triggerFrontendRevalidation(['/', '/projects', '/builds', '/architecture', '/tech-stack', `/projects/${project.slug}`]);
    res.status(201).json({ success: true, project });
  } catch (err) {
    next(err);
  }
}

export async function importProjectsJson(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const raw = req.body?.projects ?? req.body;
    const list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? [raw] : [];

    if (!list.length) {
      res.status(400).json({
        success: false,
        message: 'Provide a JSON array of projects or a single project object.'
      });
      return;
    }

    let createdCount = 0;
    let updatedCount = 0;
    const savedSlugs: string[] = [];

    for (let i = 0; i < list.length; i++) {
      const item = list[i] as Record<string, any>;
      if (!item || typeof item !== 'object' || !item.name) continue;

      const slug = toSlug(String(item.slug || item.name));
      if (!slug) continue;

      const rawCats = Array.isArray(item.categories)
        ? item.categories
        : item.category
          ? [item.category]
          : ['SaaS & AI'];
      const validCats = rawCats.filter((c: string) =>
        ALLOWED_CATEGORIES.includes(c as ProjectCategory)
      ) as ProjectCategory[];

      const payload = {
        name: String(item.name).trim(),
        slug,
        number: String(item.number || String(i + 1).padStart(2, '0')),
        type: String(item.type || 'Full-Stack Platform'),
        tagline: String(item.tagline || ''),
        description: String(item.description || item.tagline || item.name),
        overview: String(item.overview || ''),
        problem: String(item.problem || ''),
        solution: String(item.solution || ''),
        features: Array.isArray(item.features) ? item.features.map(String) : [],
        technologies: Array.isArray(item.technologies) ? item.technologies.map(String) : [],
        categories: validCats.length ? validCats : ['SaaS & AI'],
        liveUrl: String(item.liveUrl || ''),
        githubUrl: String(item.githubUrl || ''),
        featured: Boolean(item.featured),
        published: item.published !== undefined ? Boolean(item.published) : true,
        accentColor: String(item.accentColor || '#3B82F6'),
        stats: Array.isArray(item.stats)
          ? item.stats
              .filter((s: any) => s && s.label && s.value)
              .map((s: any) => ({ label: String(s.label), value: String(s.value) }))
          : [],
        highlights: Array.isArray(item.highlights) ? item.highlights.map(String) : [],
        coverImage: String(item.coverImage || ''),
        galleryImages: Array.isArray(item.galleryImages) ? item.galleryImages.map(String) : [],
        readme: String(item.readme || ''),
        architecture: String(item.architecture || ''),
        seoTitle: String(item.seoTitle || ''),
        seoDescription: String(item.seoDescription || ''),
        sortOrder: typeof item.sortOrder === 'number' ? item.sortOrder : i + 1
      };

      const existing = await Project.findOne({ slug });
      if (existing) {
        Object.assign(existing, payload);
        await existing.save();
        updatedCount++;
      } else {
        await Project.create(payload);
        createdCount++;
      }
      savedSlugs.push(`/projects/${slug}`);
    }

    await triggerFrontendRevalidation(['/', '/projects', '/builds', '/architecture', '/tech-stack', ...savedSlugs]);

    res.status(200).json({
      success: true,
      createdCount,
      updatedCount,
      totalProcessed: createdCount + updatedCount
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProject(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const existing = await Project.findById(req.params.id);
    if (!existing) {
      res.status(404).json({ success: false, message: 'Project not found' });
      return;
    }
    const oldSlug = existing.slug;
    Object.assign(existing, req.body);
    await existing.save();

    await triggerFrontendRevalidation([
      '/',
      '/projects',
      '/builds',
      '/architecture',
      '/tech-stack',
      `/projects/${oldSlug}`,
      `/projects/${existing.slug}`
    ]);

    res.json({ success: true, project: existing });
  } catch (err) {
    next(err);
  }
}

export async function deleteProject(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ success: false, message: 'Project not found' });
      return;
    }
    await triggerFrontendRevalidation(['/', '/projects', '/builds', `/projects/${deleted.slug}`]);
    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (err) {
    next(err);
  }
}

export async function toggleProjectStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      res.status(404).json({ success: false, message: 'Project not found' });
      return;
    }

    if (typeof req.body.published === 'boolean') {
      project.published = req.body.published;
    }
    if (typeof req.body.featured === 'boolean') {
      project.featured = req.body.featured;
    }
    await project.save();

    await triggerFrontendRevalidation(['/', '/projects', '/builds', `/projects/${project.slug}`]);
    res.json({ success: true, project });
  } catch (err) {
    next(err);
  }
}

export async function updateProjectReadme(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { readme: req.body.readme },
      { new: true }
    );
    if (!project) {
      res.status(404).json({ success: false, message: 'Project not found' });
      return;
    }
    await triggerFrontendRevalidation([`/projects/${project.slug}`]);
    res.json({ success: true, project });
  } catch (err) {
    next(err);
  }
}

export async function uploadProjectReadmeFile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No Markdown file uploaded' });
      return;
    }
    const content = req.file.buffer.toString('utf-8');
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { readme: content },
      { new: true }
    );
    if (!project) {
      res.status(404).json({ success: false, message: 'Project not found' });
      return;
    }
    await triggerFrontendRevalidation([`/projects/${project.slug}`]);
    res.json({ success: true, project });
  } catch (err) {
    next(err);
  }
}
