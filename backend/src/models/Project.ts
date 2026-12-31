import mongoose, { Schema, Document } from 'mongoose';

export type ProjectCategory = 'Real Estate' | 'SaaS & AI' | 'Business & E-com';

export interface IProjectStat {
  label: string;
  value: string;
}

export interface IProject extends Document {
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
  stats: IProjectStat[];
  highlights: string[];
  coverImage?: string;
  galleryImages: string[];
  readme: string;
  architecture?: string;
  seoTitle?: string;
  seoDescription?: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectStatSchema = new Schema<IProjectStat>(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const ProjectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    number: { type: String, default: '01', trim: true },
    type: { type: String, default: 'Full-Stack Platform', trim: true },
    tagline: { type: String, default: '', trim: true },
    description: { type: String, required: true, trim: true },
    overview: { type: String, default: '', trim: true },
    problem: { type: String, default: '', trim: true },
    solution: { type: String, default: '', trim: true },
    features: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    categories: {
      type: [String],
      enum: ['Real Estate', 'SaaS & AI', 'Business & E-com'],
      default: ['SaaS & AI']
    },
    liveUrl: { type: String, default: '', trim: true },
    githubUrl: { type: String, default: '', trim: true },
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: true, index: true },
    accentColor: { type: String, default: '#3B82F6', trim: true },
    stats: { type: [ProjectStatSchema], default: [] },
    highlights: { type: [String], default: [] },
    coverImage: { type: String, default: '', trim: true },
    galleryImages: { type: [String], default: [] },
    readme: { type: String, default: '' },
    architecture: { type: String, default: '' },
    seoTitle: { type: String, default: '', trim: true },
    seoDescription: { type: String, default: '', trim: true },
    sortOrder: { type: Number, default: 0 }
  },
  { timestamps: true }
);

ProjectSchema.index({ published: 1, featured: 1, sortOrder: 1 });

export const Project = mongoose.model<IProject>('Project', ProjectSchema);
