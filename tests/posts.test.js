const request = require('supertest');
const createApp = require('../app');
const prisma = require('../src/db');

const app = createApp();

async function makeUser(email, role = 'USER') {
  const reg = await request(app).post('/auth/register').send({ email, password: 'secret123' });
  if (role !== 'USER') {
    await prisma.user.update({ where: { id: reg.body.user.id }, data: { role } });
  }
  const login = await request(app).post('/auth/login').send({ email, password: 'secret123' });
  return { token: login.body.accessToken, id: reg.body.user.id };
}

beforeEach(async () => {
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Posts RBAC', () => {
  test('владелец удаляет свой пост', async () => {
    const u = await makeUser('owner@test.com');
    const create = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${u.token}`)
      .send({ title: 'T', content: 'C' });
    const res = await request(app)
      .delete(`/api/posts/${create.body.post.id}`)
      .set('Authorization', `Bearer ${u.token}`);
    expect(res.status).toBe(204);
  });

  test('другой пользователь получает 403', async () => {
    const owner = await makeUser('owner2@test.com');
    const other = await makeUser('other@test.com');
    const create = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'T', content: 'C' });
    const res = await request(app)
      .delete(`/api/posts/${create.body.post.id}`)
      .set('Authorization', `Bearer ${other.token}`);
    expect(res.status).toBe(403);
  });

  test('MODERATOR удаляет чужой пост', async () => {
    const owner = await makeUser('o3@test.com');
    const mod = await makeUser('mod@test.com', 'MODERATOR');
    const create = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'T', content: 'C' });
    const res = await request(app)
      .delete(`/api/posts/${create.body.post.id}`)
      .set('Authorization', `Bearer ${mod.token}`);
    expect(res.status).toBe(204);
  });

  test('GET /api/users — USER получает 403', async () => {
    const u = await makeUser('plain@test.com', 'USER');
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${u.token}`);
    expect(res.status).toBe(403);
  });

  test('GET /api/users — MODERATOR получает 200', async () => {
    const mod = await makeUser('m2@test.com', 'MODERATOR');
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${mod.token}`);
    expect(res.status).toBe(200);
  });
});
