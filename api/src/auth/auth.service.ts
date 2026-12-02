import { Injectable, UnauthorizedException } from '@nestjs/common';
import { randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { LoginDto } from './dto/login.dto.js';
import { Session, User } from './entities/user.entity.js';

interface Account extends User {
  salt: string;
  passwordHash: Buffer;
}

/** Demo accounts. Both use the password "angular22". */
const ACCOUNTS: Account[] = [
  createAccount(1, 'Ada Lovelace', 'ada@example.com', 'angular22'),
  createAccount(2, 'Grace Hopper', 'grace@example.com', 'angular22'),
];

@Injectable()
export class AuthService {
  /** Active tokens. They live in memory, so a restart logs everyone out. */
  private readonly sessions = new Map<string, User>();

  login({ email, password }: LoginDto): Session {
    const account = ACCOUNTS.find((item) => item.email === email.toLowerCase());
    if (!account || !hasPassword(account, password)) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const user: User = { id: account.id, name: account.name, email: account.email };
    const token = randomUUID();
    this.sessions.set(token, user);
    return { token, user };
  }

  findUser(token: string): User | undefined {
    return this.sessions.get(token);
  }
}

function createAccount(id: number, name: string, email: string, password: string): Account {
  const salt = randomUUID();
  return { id, name, email, salt, passwordHash: scryptSync(password, salt, 32) };
}

function hasPassword(account: Account, password: string): boolean {
  return timingSafeEqual(scryptSync(password, account.salt, 32), account.passwordHash);
}
