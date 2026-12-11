import {
  type ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { describe, expect, it, vi } from 'vitest';
import { UserRole } from '../../users/schemas/user.schema.js';
import { RolesGuard } from './roles.guard.js';

function createMockContext(user?: {
  userId?: string;
  email?: string;
  role?: UserRole;
}): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  it('allows access when user has required admin role', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue([UserRole.Admin]),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    const context = createMockContext({
      userId: 'admin-1',
      email: 'admin@buyme.com.bd',
      role: UserRole.Admin,
    });

    expect(guard.canActivate(context)).toBe(true);
  });

  it('throws 403 ForbiddenException when normal user accesses admin route', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue([UserRole.Admin]),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    const context = createMockContext({
      userId: 'user-1',
      email: 'tanvir.dhaka@gmail.com',
      role: UserRole.User,
    });

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('throws 401 UnauthorizedException when no authenticated user / token is present', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue([UserRole.Admin]),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    const context = createMockContext(undefined);

    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('allows access when no roles metadata is set', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(undefined),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    const context = createMockContext(undefined);

    expect(guard.canActivate(context)).toBe(true);
  });
});
