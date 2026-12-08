const express = require('express');
const prisma = require('../db');
const { authenticate } = require('../middleware/auth');
const { postSchema, validate } = require('../utils/validation');

const router = express.Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    const posts = await prisma.post.findMany({
      include: { author: { select: { id: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ posts });
  } catch (e) { next(e); }
});

router.post('/', authenticate, async (req, res, next) => {
  try {
    const parsed = validate(postSchema, req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid data' });

    const post = await prisma.post.create({
      data: { ...parsed.data, authorId: req.user.id },
    });
    res.status(201).json({ post });
  } catch (e) { next(e); }
});

async function loadPostAndCheck(req, res) {
  const post = await prisma.post.findUnique({ where: { id: req.params.id } });
  if (!post) {
    res.status(404).json({ error: 'Post not found' });
    return null;
  }
  const isOwner = post.authorId === req.user.id;
  const isPrivileged = req.user.role === 'MODERATOR' || req.user.role === 'ADMIN';
  if (!isOwner && !isPrivileged) {
    res.status(403).json({ error: 'Forbidden' });
    return null;
  }
  return post;
}

router.patch('/:id', authenticate, async (req, res, next) => {
  try {
    const post = await loadPostAndCheck(req, res);
    if (!post) return;

    const parsed = validate(postSchema.partial(), req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid data' });

    const updated = await prisma.post.update({
      where: { id: post.id },
      data: parsed.data,
    });
    res.json({ post: updated });
  } catch (e) { next(e); }
});

router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const post = await loadPostAndCheck(req, res);
    if (!post) return;

    await prisma.post.delete({ where: { id: post.id } });
    res.status(204).end();
  } catch (e) { next(e); }
});

module.exports = router;