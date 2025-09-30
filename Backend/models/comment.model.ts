import { Schema, model, Document, Types } from 'mongoose';

export interface IComment extends Document {
  question: Types.ObjectId;
  content: string;
  createdBy: Types.ObjectId;
  parentCommentId?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    question: {
      type: Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
      maxlength: 20000,
      trim: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    parentCommentId: {
      type: Schema.Types.ObjectId,
      ref: 'Comment',
      default: null,
    },
  },
  { timestamps: true }
);

CommentSchema.index({ question: 1, createdAt: -1 });

export const Comment = model<IComment>('Comment', CommentSchema);
