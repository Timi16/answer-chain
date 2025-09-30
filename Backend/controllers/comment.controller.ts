// controllers/comment.controller.ts
// controllers/comment.controller.ts
import type { Request, Response } from 'express';
import { z } from 'zod';
import { Types } from 'mongoose';
import { Comment } from '../models/comment.model.js';
import { Question } from '../models/question.model.js';

const CreateCommentSchema = z.object({
  content: z.string().min(1).max(20000),
  parentCommentId: z.string().optional(), // for threading (optional)
});

export const addComment = async (req: Request, res: Response) => {
  const parsed = CreateCommentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const userId = (req as any).userId as string;
  const { id: questionId } = req.params;

  try {
    const q = await Question.findById(questionId);
    if (!q) return res.status(404).json({ error: 'Question not found' });

    let parent: any = null;
    if (parsed.data.parentCommentId) {
      parent = await Comment.findById(parsed.data.parentCommentId);
      if (!parent || parent.question.toString() !== q._id) {
        return res.status(400).json({ error: 'Invalid parentCommentId' });
      }
    }

    const c = await Comment.create({
      question: q._id,
      content: parsed.data.content,
      createdBy: new Types.ObjectId(userId),
      parentCommentId: parent ? parent._id : null,
    });

    // bump activity on question
    q.updatedAt = new Date();
    await q.save();

    return res.status(201).json(c);
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'Failed to add comment' });
  }
};

export const listComments = async (req: Request, res: Response) => {
  const { id: questionId } = req.params;
  try {
    const q = await Question.findById(questionId);
    if (!q) return res.status(404).json({ error: 'Question not found' });

    const comments = await Comment.find({ question: q._id }).sort({ createdAt: 1 });
    return res.json({ items: comments });
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'Failed to list comments' });
  }
};

const UpdateCommentSchema = z.object({
  content: z.string().min(1).max(20000),
});
export const updateComment = async (req: Request, res: Response) => {
  const parsed = UpdateCommentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const userId = (req as any).userId as string;
  try {
    const c = await Comment.findById(req.params.commentId);
    if (!c) return res.status(404).json({ error: 'Not found' });
    if (c.createdBy.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    c.content = parsed.data.content;
    await c.save();
    return res.json(c);
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'Failed to update comment' });
  }
};

export const deleteComment = async (req: Request, res: Response) => {
  const userId = (req as any).userId as string;
  try {
    const c = await Comment.findById(req.params.commentId);
    if (!c) return res.status(404).json({ error: 'Not found' });

    const q = await Question.findById(c.question);
    if (!q) return res.status(404).json({ error: 'Question missing' });

    const isAuthor = c.createdBy.toString() === userId;
    const isQuestionAuthor = q.createdBy.toString() === userId;
    if (!isAuthor && !isQuestionAuthor) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Option: also delete children comments
    await c.deleteOne();
    return res.json({ ok: true });
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'Failed to delete comment' });
  }
};
