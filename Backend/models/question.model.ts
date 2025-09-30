import { Schema, model, Document, Types } from 'mongoose';

export enum AcademicCategory {
  Mathematics = 'Mathematics',
  Physics = 'Physics',
  ComputerScience = 'Computer Science',
  Chemistry = 'Chemistry',
  Biology = 'Biology',
  Engineering = 'Engineering',
  Medicine = 'Medicine',
  SocialSciences = 'Social Sciences',
}

export interface IQuestion extends Document {
  title: string;
  details: string;
  category: AcademicCategory;
  tags: string[];
  bounty: number;
  createdBy: Types.ObjectId;
  acceptedCommentId?: Types.ObjectId | null;
  status: 'open' | 'closed';
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    details: {
      type: String,
      required: true,
      maxlength: 20000,
    },
    category: {
      type: String,
      enum: Object.values(AcademicCategory),
      required: true,
    },
    tags: {
      type: [String],
      validate: {
        validator: (arr: string[]) => arr.length <= 5,
        message: 'You can add up to 5 tags only.',
      },
      default: [],
      set: (arr: string[]) =>
        Array.from(new Set(arr.map((t) => t.trim().toLowerCase()))),
    },
    bounty: {
      type: Number,
      default: 0,
      min: 0,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    acceptedCommentId: {
      type: Schema.Types.ObjectId,
      ref: 'Comment',
      default: null,
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
  },
  { timestamps: true }
);

// Text + helpful indexes
QuestionSchema.index({ title: 'text', details: 'text' });
QuestionSchema.index({ tags: 1, category: 1, bounty: -1, createdAt: -1 });

export const Question = model<IQuestion>('Question', QuestionSchema);
