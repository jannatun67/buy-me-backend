import type { Model } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import { UserRole, type UserDocument } from './schemas/user.schema.js';
import { UsersService } from './users.service.js';

describe('UsersService.updateRole', () => {
  it('updates the stored role and returns the saved user', async () => {
    const savedUser = {
      role: UserRole.User,
      save: vi.fn().mockResolvedValue(undefined),
    };
    savedUser.save.mockImplementation(async () => savedUser);

    const userModel = {
      findById: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue(savedUser),
      }),
    } as unknown as Model<UserDocument>;

    const service = new UsersService(userModel);

    const result = await service.updateRole(
      '6754a1f0b5c8a2f1d0e8a401',
      UserRole.Admin,
    );

    expect(savedUser.role).toBe(UserRole.Admin);
    expect(result.role).toBe(UserRole.Admin);
  });
});
