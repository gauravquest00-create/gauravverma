import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { UploadApiOptions } from 'cloudinary';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary';
import { env } from '../config/env';

export interface UploadResult {
  url: string;
  publicId: string;
  bytes: number;
  width?: number;
  height?: number;
}

const LOCAL_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

function ensureLocalDir(sub: string): string {
  const dir = path.join(LOCAL_UPLOAD_DIR, sub);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export async function uploadBuffer(
  buffer: Buffer,
  options: {
    subfolder: string;
    resourceType: 'image' | 'raw';
    originalName: string;
  }
): Promise<UploadResult> {
  if (isCloudinaryConfigured) {
    const folder = `${env.cloudinary.folder}/${options.subfolder}`;
    return new Promise((resolve, reject) => {
      const uploadOpts: UploadApiOptions = {
        folder,
        resource_type: options.resourceType,
        access_mode: 'public',
        use_filename: true,
        unique_filename: true
      };
      if (options.resourceType === 'raw') {
        const baseName = path
          .basename(options.originalName || 'resume.pdf')
          .replace(/[^a-zA-Z0-9._-]/g, '_');
        uploadOpts.public_id = `${Date.now()}-${baseName.toLowerCase().endsWith('.pdf') ? baseName : baseName + '.pdf'}`;
        uploadOpts.unique_filename = false;
      }
      const stream = cloudinary.uploader.upload_stream(
        uploadOpts,
        (err, result) => {
          if (err || !result) {
            return reject(err || new Error('Cloudinary upload failed'));
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            bytes: result.bytes,
            width: result.width,
            height: result.height
          });
        }
      );
      stream.end(buffer);
    });
  }

  // Local filesystem fallback when Cloudinary credentials are not yet set in .env
  const dir = ensureLocalDir(options.subfolder);
  const ext = path.extname(options.originalName) || (options.resourceType === 'raw' ? '.pdf' : '.png');
  const id = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  const filename = `${id}${ext}`;
  fs.writeFileSync(path.join(dir, filename), buffer);

  const publicId = `local/${options.subfolder}/${filename}`;
  return {
    url: `/uploads/${options.subfolder}/${filename}`,
    publicId,
    bytes: buffer.length
  };
}

export async function deleteAsset(publicId: string, resourceType: 'image' | 'raw'): Promise<void> {
  if (!publicId) return;

  if (publicId.startsWith('local/')) {
    const rel = publicId.replace(/^local\//, '');
    const fullPath = path.join(LOCAL_UPLOAD_DIR, rel);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
    return;
  }

  if (isCloudinaryConfigured) {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  }
}
