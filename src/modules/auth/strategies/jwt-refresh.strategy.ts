import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AppConfigService } from '../../../config/app-config.service.js';
import type { AuthenticatedUser } from '../../../shared/decorators/current-user.decorator.js';
import { UserRole } from '../../users/schemas/user.schema.js';
import type { JwtPayload } from './jwt.strategy.js';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(configService: AppConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        ExtractJwt.fromBodyField('refreshToken'),
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.jwtRefreshSecret,
      passReqToCallback: true,
    });
  }

  validate(req: Request, payload: JwtPayload): AuthenticatedUser {
    const authHeader = req.get('authorization');
    const bearerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : undefined;
    const bodyToken =
      typeof (req.body as { refreshToken?: unknown } | undefined)?.refreshToken ===
      'string'
        ? (req.body as { refreshToken: string }).refreshToken.trim()
        : undefined;

    const refreshToken = bearerToken ?? bodyToken;
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is missing');
    }

    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role ?? UserRole.User,
      refreshToken,
    };
  }
}
