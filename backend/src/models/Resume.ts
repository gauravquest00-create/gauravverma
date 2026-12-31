import mongoose, { Schema, Document } from 'mongoose';

export interface IResume extends Document {
  title: string;
  version: string;
  fileName: string;
  url: string;
  publicId: string;
  bytes: number;
  isActive: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ResumeSchema = new Schema<IResume>(
  {
    title: { type: String, required: true, trim: true },
    version: { type: String, required: true, trim: true },
    fileName: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, unique: true },
    bytes: { type: Number, default: 0 },
    isActive: { type: Boolean, default: false, index: true },
    notes: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

export const Resume = mongoose.model<IResume>('Resume', ResumeSchema);
