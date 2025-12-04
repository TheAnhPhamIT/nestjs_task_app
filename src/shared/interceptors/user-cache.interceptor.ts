import { CACHE_MANAGER, CacheInterceptor } from '@nestjs/cache-manager';
import { ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Cache } from 'cache-manager';
import { AuthRequest } from '../models';

@Injectable()
export class UserCacheInterceptor extends CacheInterceptor {
  constructor(
    @Inject(CACHE_MANAGER) cacheManager: Cache,
    readonly reflector: Reflector,
  ) {
    super(cacheManager, reflector);
  }

  trackBy(context: ExecutionContext): string | undefined {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    // Check if the request is cacheable (e.g., only GET requests)
    if (req.method !== 'GET') {
      return undefined; // Returning undefined means "do not cache"
    }
    const userId = req?.user?.id || 'guest';
    return `${req.url}_user_${userId}`;
  }
}
