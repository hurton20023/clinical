import { Request, Response } from 'express';
import { AuthService } from '../application/AuthService';
import { UserRepository } from '../infrastructure/UserRepository';

// Manual Dependency Injection
const userRepository = new UserRepository();
const authService = new AuthService(userRepository);

export class AuthController {
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, mot_de_passe } = req.body;
      const result = await authService.login(email, mot_de_passe);
      res.json(result);
    } catch (error: any) {
      if (error.message === 'Email et mot de passe requis') {
        res.status(400).json({ error: error.message });
      } else if (error.message === 'Identifiants invalides') {
        res.status(401).json({ error: error.message });
      } else {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Erreur serveur' });
      }
    }
  }
}
