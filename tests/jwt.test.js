const { signAccessToken, verifyAccessToken } = require('../src/utils/jwt');

describe('JWT utils', () => {
  test('sign + verify access token', () => {
    const token = signAccessToken({ sub: 'u1', role: 'USER', email: 'x@x' });
    const payload = verifyAccessToken(token);
    expect(payload.sub).toBe('u1');
    expect(payload.role).toBe('USER');
  });

  test('verify падает на испорченном токене', () => {
    expect(() => verifyAccessToken('not-a-token')).toThrow();
  });
});
