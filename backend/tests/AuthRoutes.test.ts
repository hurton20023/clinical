import request from 'supertest';
import app from '../src/index';

// We need to mock the DB and repositories
jest.mock('../src/shared/infrastructure/db', () => ({
  raw: jest.fn().mockResolvedValue(true),
  __esModule: true,
  default: jest.fn()
}));

jest.mock('../src/modules/auth/infrastructure/UserRepository', () => {
  return {
    UserRepository: jest.fn().mockImplementation(() => {
      return {
        findByEmail: jest.fn().mockImplementation(async (email) => {
          if (email === 'test@test.com') {
            return {
              id: '123',
              email: 'test@test.com',
              // bcrypt hash for "password123"
              mot_de_passe: '$2b$10$XUfJ8D6T.oR.8hV8yVv/v.q.C.V/q.C.V/q.C.V.q.C.V/q.C.V' 
            };
          }
          return null;
        }),
        save: jest.fn()
      };
    })
  };
});

// We need to mock bcrypt compare because the hash above is fake
import bcrypt from 'bcrypt';
jest.mock('bcrypt');

describe('AuthRoutes', () => {
  beforeEach(() => {
    (bcrypt.compare as jest.Mock).mockImplementation(async (plain, hashed) => {
      return plain === 'password123';
    });
  });

  describe('POST /api/auth/login', () => {
    it('should return 400 if missing credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@test.com' }); // missing password

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Email et mot de passe requis');
    });

    it('should return 401 if user not found', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'unknown@test.com', mot_de_passe: 'password123' });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Identifiants invalides');
    });

    it('should return 401 if wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@test.com', mot_de_passe: 'wrong' });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Identifiants invalides');
    });

    it('should return 200 and token on success', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@test.com', mot_de_passe: 'password123' });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toEqual({ id: '123', email: 'test@test.com' });
    });
  });
});
