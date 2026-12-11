import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AppConfigService } from '../../config/app-config.service.js';
import { UserRole } from '../users/schemas/user.schema.js';
import { UsersService } from '../users/users.service.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import type { JwtPayload } from './strategies/jwt.strategy.js';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user: {
    id: string;
    name: string;
    email: string;
    initials: string;
    role: UserRole;
    alertPreferences: {
      pushAlerts: boolean;
      emailAlerts: boolean;
    };
  };
}

@Injectable()
export class AuthService {
  private readonly saltRounds = 10;

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: AppConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const passwordHash = await bcrypt.hash(dto.password, this.saltRounds);

    const user = await this.usersService.createUser({
      name: dto.name,
      email: dto.email,
      passwordHash,
    });

    const role = user.role ?? UserRole.User;
    const tokens = await this.issueAndPersistTokens(
      user._id.toString(),
      user.email,
      role,
    );

    return {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        initials: user.initials,
        role,
        alertPreferences: user.alertPreferences,
      },
      ...tokens,
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.usersService.findByEmailWithSecrets(dto.email);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const role = user.role ?? UserRole.User;
    const tokens = await this.issueAndPersistTokens(
      user._id.toString(),
      user.email,
      role,
    );

    return {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        initials: user.initials,
        role,
        alertPreferences: user.alertPreferences,
      },
      ...tokens,
    };
  }

  async refresh(userId: string, refreshToken: string): Promise<AuthTokens> {
    const user = await this.usersService.findByIdWithRefreshToken(userId);
    if (!user || !user.isActive || !user.refreshTokenHash) {
      throw new UnauthorizedException('Access denied');
    }

    const tokenMatches = await bcrypt.compare(
      refreshToken,
      user.refreshTokenHash,
    );
    if (!tokenMatches) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return await this.issueAndPersistTokens(
      user._id.toString(),
      user.email,
      user.role ?? UserRole.User,
    );
  }

  async logout(userId: string): Promise<{ loggedOut: true }> {
    await this.usersService.setRefreshTokenHash(userId, null);
    return { loggedOut: true };
  }

  private async issueAndPersistTokens(
    userId: string,
    email: string,
    role: UserRole,
  ): Promise<AuthTokens> {
    const payload: JwtPayload = { sub: userId, email, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.jwtSecret,
        expiresIn: this.configService
          .jwtExpiresIn as JwtSignOptions['expiresIn'],
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.jwtRefreshSecret,
        expiresIn: this.configService
          .jwtRefreshExpiresIn as JwtSignOptions['expiresIn'],
      }),
    ]);

    const refreshTokenHash = await bcrypt.hash(refreshToken, this.saltRounds);
    await this.usersService.setRefreshTokenHash(userId, refreshTokenHash);

    return { accessToken, refreshToken };
  }
}
