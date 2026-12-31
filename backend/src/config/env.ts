import dotenv from 'dotenv';

dotenv.config();

const requiredInProd = ['MONGODB_URI', 'JWT_SECRET'];

if (process.env.NODE_ENV === 'production') {
  for (const key of requiredInProd) {
    if (!process.env[key]) {
      throw new Error(`Missing required environment variable in production: ${key}`);
    }
  }
}

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gaurav_portfolio',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-jwt-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieDomain: process.env.COOKIE_DOMAIN || undefined,
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, ''),
  adminUrl: (process.env.ADMIN_URL || 'http://localhost:3001').replace(/\/$/, ''),
  revalidateSecret: process.env.REVALIDATE_SECRET || 'dev-revalidate-secret',
  adminSeed: {
    username: (process.env.ADMIN_USERNAME || 'gaurav').trim().toLowerCase(),
    name: process.env.ADMIN_NAME || 'Gaurav Verma',
    email: (process.env.ADMIN_EMAIL || 'gaurav@gauravverma.dev').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'ChangeMe@Gaurav2026!'
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    folder: process.env.CLOUDINARY_FOLDER || 'gaurav-portfolio'
  }
};
