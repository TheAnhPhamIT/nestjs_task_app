import { User } from '@/users/user.entity';
import type { Request } from 'express';

interface AuthRequest extends Request {
  user: User & { isAdmin: boolean };
}

export type { AuthRequest };
