import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { IUserRepository } from '../domain/IUserRepository';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey_change_me_in_prod';

export class AuthService {
  constructor(private userRepository: IUserRepository) {}

  async login(email: string, mot_de_passe: string) {
    if (!email || !mot_de_passe) {
      throw new Error('Email et mot de passe requis');
    }

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Identifiants invalides');
    }

    const validPassword = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
    if (!validPassword) {
      throw new Error('Identifiants invalides');
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '8h' });

    return {
      token,
      user: { id: user.id, email: user.email }
    };
  }
}
