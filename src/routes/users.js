const express = require('express');
const prisma = require('../db');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { roleSchema, validate } = require('../utils/validation');

const router = express.Router();

router.get('/', authenticate, requireRole('MODERATOR', 'ADMIN'), async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ users });
  } catch (e) { next(e); }
});

router.patch('/:id/role', authenticate, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const parsed = validate(roleSchema, req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid role' });

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { role: parsed.data.role },
      select: { id: true, email: true, role: true },
    });
    res.json({ user });
  } catch (e) {
    if (e.code === 'P2025') return res.status(404).json({ error: 'User not found' });
    next(e);
  }
});

module.exports = router;