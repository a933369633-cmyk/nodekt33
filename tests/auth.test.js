const request = require('supertest');
const createApp = require('../app');
const prisma = require('../src/db');

const app = createApp();

beforeEach(async () => {
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Auth', () => {
  test('POST /auth/register — успех', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ email: 'a@test.com', password: 'secret123' });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('a@test.com');
    expect(res.body.user.role).toBe('USER');
  });

  test('POST /auth/register — дублирующийся email', async () => {
    await request(app).post('/auth/register').send({ email: 'b@test.com', password: 'secret123' });
    const res = await request(app)
      .post('/auth/register')
      .send({ email: 'b@test.com', password: 'secret123' });
    expect(res.status).toBe(409);
  });

  test('POST /auth/login — успех', async () => {
    await request(app).post('/auth/register').send({ email: 'c@test.com', password: 'secret123' });
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'c@test.com', password: 'secret123' });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.headers['set-cookie'].join(';')).toContain('refreshToken');
  });

  test('POST /auth/login — неверный пароль', async () => {
    await request(app).post('/auth/register').send({ email: 'd@test.com', password: 'secret123' });
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'd@test.com', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  test('GET /auth/me — без токена → 401', async () => {
    const res = await request(app).get('/auth/me');
    expect(res.status).toBe(401);
  });

  test('GET /auth/me — с токеном → 200', async () => {
    await request(app).post('/auth/register').send({ email: 'e@test.com', password: 'secret123' });
    const login = await request(app)
      .post('/auth/login')
      .send({ email: 'e@test.com', password: 'secret123' });
    const res = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('e@test.com');
  });
});
