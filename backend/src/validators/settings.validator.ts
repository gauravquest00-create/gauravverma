import { z } from 'zod';

export const settingsUpdateSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  brandInitials: z.string().trim().min(1).max(6).optional(),
  profileImage: z.string().trim().max(1000).optional(),
  heroHeadline: z.string().trim().min(4).max(200).optional(),
  heroSubheadline: z.string().trim().max(240).optional(),
  professionalRole: z.string().trim().max(120).optional(),
  availabilityStatus: z.string().trim().max(120).optional(),
  isAvailable: z.boolean().optional(),
  email: z.string().trim().email().optional(),
  githubUrl: z.string().trim().max(300).optional(),
  linkedinUrl: z.string().trim().max(300).optional(),
  youtubeUrl: z.string().trim().max(300).optional(),
  xUrl: z.string().trim().max(300).optional(),
  footerTagline: z.string().trim().max(120).optional(),
  footerCopyright: z.string().trim().max(120).optional(),
  resumeDownloadEnabled: z.boolean().optional(),
  resumeButtonLabel: z.string().trim().max(40).optional()
});
