import { IUserRepository } from '../domain/IUserRepository';
import { User } from '../domain/User';
import db from '../../../shared/infrastructure/db';

export class UserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<User | null> {
    const user = await db('utilisateurs').where({ email }).first();
    return user || null;
  }
}
