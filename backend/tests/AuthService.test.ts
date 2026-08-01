import { AuthService } from '../src/modules/auth/application/AuthService';
import { IUserRepository } from '../src/modules/auth/domain/IUserRepository';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

jest.mock('bcrypt');
jest.mock('jsonwebtoken');

describe('AuthService', () => {
  let authService: AuthService;
  let mockUserRepository: jest.Mocked<IUserRepository>;

  beforeEach(() => {
    mockUserRepository = {
      findByEmail: jest.fn() as any,
      create: jest.fn() as any,
    } as any;
    authService = new AuthService(mockUserRepository);
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should throw an error if email or password is missing', async () => {
      await expect(authService.login('', 'password')).rejects.toThrow('Email et mot de passe requis');
      await expect(authService.login('test@test.com', '')).rejects.toThrow('Email et mot de passe requis');
    });

    it('should throw an error if user is not found', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);
      await expect(authService.login('test@test.com', 'password')).rejects.toThrow('Identifiants invalides');
    });

    it('should throw an error if password does not match', async () => {
      mockUserRepository.findByEmail.mockResolvedValue({ id: '1', email: 'test@test.com', mot_de_passe: 'hashed' });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);
      
      await expect(authService.login('test@test.com', 'wrongpassword')).rejects.toThrow('Identifiants invalides');
    });

    it('should return token and user data on successful login', async () => {
      const mockUser = { id: '1', email: 'test@test.com', mot_de_passe: 'hashed' };
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwt.sign as jest.Mock).mockReturnValue('mocked-token');

      const result = await authService.login('test@test.com', 'correctpassword');

      expect(result).toEqual({
        token: 'mocked-token',
        user: { id: '1', email: 'test@test.com' }
      });
      expect(jwt.sign).toHaveBeenCalledWith(
        { id: '1', email: 'test@test.com' },
        expect.any(String),
        { expiresIn: '8h' }
      );
    });
  });
});
