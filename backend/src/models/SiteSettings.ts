import mongoose, { Schema, Document } from 'mongoose';

export interface ISiteSettings extends Document {
  key: string;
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
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, unique: true, default: 'primary' },
    name: { type: String, default: 'Gaurav Verma', trim: true },
    brandInitials: { type: String, default: 'GV', trim: true },
    profileImage: { type: String, default: '', trim: true },
    heroHeadline: {
      type: String,
      default: 'I architect and ship production SaaS & AI systems.',
      trim: true
    },
    heroSubheadline: {
      type: String,
      default: 'Real-world systems solving real business problems.',
      trim: true
    },
    professionalRole: { type: String, default: 'Full-Stack Product Engineer', trim: true },
    availabilityStatus: { type: String, default: 'Open to Full-Time Remote Roles', trim: true },
    isAvailable: { type: Boolean, default: true },
    email: { type: String, default: 'gaurav@gauravverma.dev', trim: true },
    githubUrl: { type: String, default: 'https://github.com/gauravquest00-create', trim: true },
    linkedinUrl: { type: String, default: 'https://linkedin.com', trim: true },
    youtubeUrl: { type: String, default: '', trim: true },
    xUrl: { type: String, default: '', trim: true },
    footerTagline: { type: String, default: 'Build • Ship • Scale', trim: true },
    footerCopyright: { type: String, default: 'Gaurav Verma', trim: true },
    resumeDownloadEnabled: { type: Boolean, default: true },
    resumeButtonLabel: { type: String, default: 'Resume', trim: true }
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
