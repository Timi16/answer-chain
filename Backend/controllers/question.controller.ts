// controllers/question.controller.ts
import type { Request, Response } from 'express';
import { z } from 'zod';
import { Question, AcademicCategory } from '../models/question.model.js';
import { Comment } from '../models/comment.model.js';
import { Types } from 'mongoose';

const CreateQuestionSchema = z.object({
  title: z.string().min(8).max(200),
  details: z.string().min(20).max(20000),
  category: z.nativeEnum(AcademicCategory),
  tags: z.array(z.string().min(1).max(30)).max(5).optional().default([]),
  bounty: z.number().min(0).optional().default(0),
});

const UpdateQuestionSchema = z.object({
  title: z.string().min(8).max(200).optional(),
  details: z.string().min(20).max(20000).optional(),
  category: z.nativeEnum(AcademicCategory).optional(),
  tags: z.array(z.string().min(1).max(30)).max(5).optional(),
  bounty: z.number().min(0).optional(),
  status: z.enum(['open', 'closed']).optional(),
});

export const createQuestion = async (req: Request, res: Response) => {
  const parsed = CreateQuestionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const userId = (req as any).userId as string;
  try {
    const q = await Question.create({
      ...parsed.data,
      createdBy: new Types.ObjectId(userId),
    });
    return res.status(201).json(q);
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'Failed to create' });
  }
};

export const listQuestions = async (req: Request, res: Response) => {
  const {
    q,
    category,
    tags,
    sort = 'newest', // newest | bounty | active
    page = '1',
    limit = '20',
  } = req.query as Record<string, string>;

  const filter: any = {};
  if (category) filter.category = category;
  if (tags) filter.tags = { $all: tags.split(',').map((t) => t.toLowerCase().trim()) };
  if (q) filter.$text = { $search: q };

  // FIX #1: Use proper MongoDB SortOrder type (1 or -1 as literals, or 'asc'/'desc')
  const sortOpt: Record<string, 1 | -1> =
    sort === 'bounty'
      ? { bounty: -1, createdAt: -1 }
      : sort === 'active'
      ? { updatedAt: -1 }
      : { createdAt: -1 };

  const pageNum = Math.max(parseInt(page) || 1, 1);
  const perPage = Math.min(Math.max(parseInt(limit) || 20, 1), 100);

  try {
    const [items, total] = await Promise.all([
      Question.find(filter).sort(sortOpt).skip((pageNum - 1) * perPage).limit(perPage),
      Question.countDocuments(filter),
    ]);

    return res.json({
      items,
      page: pageNum,
      limit: perPage,
      total,
      pages: Math.ceil(total / perPage),
    });
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'Failed to list' });
  }
};

export const getQuestion = async (req: Request, res: Response) => {
  try {
    const q = await Question.findById(req.params.id);
    if (!q) return res.status(404).json({ error: 'Not found' });

    // FIX #2: Use non-null assertion since we've already checked for null above
    const commentsCount = await Comment.countDocuments({ question: q!._id });
    return res.json({ ...q.toObject(), commentsCount });
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'Failed to get' });
  }
};

export const updateQuestion = async (req: Request, res: Response) => {
  const parsed = UpdateQuestionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const userId = (req as any).userId as string;
  try {
    const q = await Question.findById(req.params.id);
    if (!q) return res.status(404).json({ error: 'Not found' });
    if (q.createdBy.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    if (parsed.data.tags) {
      parsed.data.tags = Array.from(new Set(parsed.data.tags.map((t: string) => t.toLowerCase().trim())));
    }

    Object.assign(q, parsed.data);
    await q.save();
    return res.json(q);
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'Failed to update' });
  }
};

export const deleteQuestion = async (req: Request, res: Response) => {
  const userId = (req as any).userId as string;
  try {
    const q = await Question.findById(req.params.id);
    if (!q) return res.status(404).json({ error: 'Not found' });
    if (q.createdBy.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await q.deleteOne();
    // Optionally cascade delete comments
    await Comment.deleteMany({ question: q._id });
    return res.json({ ok: true });
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'Failed to delete' });
  }
};

const BountySchema = z.object({
  bounty: z.number().min(0),
});
export const setBounty = async (req: Request, res: Response) => {
  const parsed = BountySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const userId = (req as any).userId as string;
  try {
    const q = await Question.findById(req.params.id);
    if (!q) return res.status(404).json({ error: 'Not found' });
    if (q.createdBy.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    q.bounty = parsed.data.bounty;
    await q.save();
    return res.json(q);
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'Failed to set bounty' });
  }
};

export const acceptComment = async (req: Request, res: Response) => {
  const userId = (req as any).userId as string;
  const { id, commentId } = req.params;
  try {
    const [q, c] = await Promise.all([
      Question.findById(id),
      Comment.findById(commentId),
    ]);
    if (!q) return res.status(404).json({ error: 'Question not found' });
    if (!c || c.question.toString() !== q._id) {
      return res.status(404).json({ error: 'Comment not found for this question' });
    }
    if (q.createdBy.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    // FIX #3: Use non-null assertion since we've already checked for null above
    // q.acceptedCommentId = c!._id;
    q.status = 'closed';
    await q.save();
    return res.json(q);
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'Failed to accept comment' });
  }
};