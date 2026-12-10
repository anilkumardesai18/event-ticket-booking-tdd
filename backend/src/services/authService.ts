import bcrypt from 'bcrypt';
import { prisma } from '../utils/prisma';
import { AppError } from '../utils/errors';
import { signToken } from '../utils/jwt';

const SALT_ROUNDS = 10;
const VALID_ROLES = new Set(['USER', 'ADMIN']);

export interface RegisterInput {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
}

export interface LoginInput {
  email?: string;
  password?: string;
}

function sanitizeUser(user: { id: number; name: string; email: string; role: string }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export const authService = {
  async register(input: RegisterInput) {
    const name = input.name?.trim();
    const email = input.email?.trim().toLowerCase();
    const password = input.password;
    const role = input.role ? input.role.toUpperCase() : 'USER';

    if (!name || !email || !password) {
      throw new AppError('Name, email, and password are required', 400);
    }

    if (password.length < 6) {
      throw new AppError('Password must be at least 6 characters', 400);
    }

    if (!VALID_ROLES.has(role)) {
      throw new AppError('Role must be USER or ADMIN', 400);
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError('Email already registered', 400);
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
      },
    });

    const token = signToken({ userId: user.id, role: user.role });
    return { token, user: sanitizeUser(user) };
  },

  async login(input: LoginInput) {
    const email = input.email?.trim().toLowerCase();
    const password = input.password;

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = signToken({ userId: user.id, role: user.role });
    return { token, user: sanitizeUser(user) };
  },

  async getProfile(userId: number) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return sanitizeUser(user);
  },
};
