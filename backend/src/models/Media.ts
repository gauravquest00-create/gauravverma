import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IMedia extends Document {
  title: string;
  url: string;
  publicId: string;
  folder: string;
  mimeType: string;
  bytes: number;
  width?: number;
  height?: number;
  kind: 'cover' | 'screenshot' | 'profile' | 'general';
  assignedProject?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema = new Schema<IMedia>(
  {
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, unique: true },
    folder: { type: String, default: 'gaurav-portfolio/media' },
    mimeType: { type: String, default: 'image/png' },
    bytes: { type: Number, default: 0 },
    width: { type: Number },
    height: { type: Number },
    kind: {
      type: String,
      enum: ['cover', 'screenshot', 'profile', 'general'],
      default: 'general'
    },
    assignedProject: { type: Schema.Types.ObjectId, ref: 'Project', default: null }
  },
  { timestamps: true }
);

export const Media = mongoose.model<IMedia>('Media', MediaSchema);
