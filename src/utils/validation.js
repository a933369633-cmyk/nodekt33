const { z } = require('zod');

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(72),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const postSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(5000),
});

const roleSchema = z.object({
  role: z.enum(['USER', 'MODERATOR', 'ADMIN']),
});

function validate(schema, data) {
  return schema.safeParse(data);
}

module.exports = {
  registerSchema,
  loginSchema,
  postSchema,
  roleSchema,
  validate,
};