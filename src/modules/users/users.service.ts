import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import {
  createPaginatedResponse,
  type PaginatedResponseDto,
} from '../../shared/dto/paginated-response.dto.js';
import type { PaginationQueryDto } from '../../shared/dto/pagination-query.dto.js';
import type { UpdateAlertPreferencesDto } from './dto/update-alert-preferences.dto.js';
import type { UpdateProfileDto } from './dto/update-profile.dto.js';
import {
  User,
  type UserDocument,
  type UserRole,
} from './schemas/user.schema.js';

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async createUser(input: CreateUserInput): Promise<UserDocument> {
    const normalizedEmail = input.email.toLowerCase().trim();
    const existing = await this.userModel
      .findOne({ email: normalizedEmail })
      .lean()
      .exec();

    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const created = new this.userModel({
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash: input.passwordHash,
      initials: this.computeInitials(input.name),
    });

    return await created.save();
  }

  async findByEmailWithSecrets(email: string): Promise<UserDocument | null> {
    return await this.userModel
      .findOne({ email: email.toLowerCase().trim() })
      .select('+passwordHash +refreshTokenHash')
      .exec();
  }

  async findByIdWithRefreshToken(userId: string): Promise<UserDocument | null> {
    return await this.userModel
      .findById(userId)
      .select('+refreshTokenHash')
      .exec();
  }

  async findProfileById(userId: string): Promise<UserDocument> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findAllPaginated(
    query: PaginationQueryDto,
  ): Promise<PaginatedResponseDto<UserDocument>> {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.userModel
        .find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.userModel.countDocuments().exec(),
    ]);

    return createPaginatedResponse(items, total, page, limit);
  }

  async updateRole(userId: string, role: UserRole): Promise<UserDocument> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.role = role;
    return await user.save();
  }

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<UserDocument> {
    const user = await this.findProfileById(userId);

    if (dto.email !== undefined) {
      const normalizedEmail = dto.email.toLowerCase().trim();
      if (normalizedEmail !== user.email) {
        const duplicate = await this.userModel
          .findOne({ email: normalizedEmail, _id: { $ne: userId } })
          .lean()
          .exec();
        if (duplicate) {
          throw new ConflictException('Email is already in use');
        }
        user.email = normalizedEmail;
      }
    }

    if (dto.name !== undefined) {
      user.name = dto.name.trim();
      user.initials = this.computeInitials(user.name);
    }

    return await user.save();
  }

  async updateAlertPreferences(
    userId: string,
    dto: UpdateAlertPreferencesDto,
  ): Promise<UserDocument> {
    const user = await this.findProfileById(userId);

    if (dto.pushAlerts !== undefined) {
      user.alertPreferences.pushAlerts = dto.pushAlerts;
    }
    if (dto.emailAlerts !== undefined) {
      user.alertPreferences.emailAlerts = dto.emailAlerts;
    }

    return await user.save();
  }

  async setRefreshTokenHash(
    userId: string,
    refreshTokenHash: string | null,
  ): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, { refreshTokenHash }).exec();
  }

  private computeInitials(name: string): string {
    const initials = name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
    return initials || 'U';
  }
}
