import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfiguration } from './configuration.js';

@Injectable()
export class AppConfigService {
  constructor(private readonly configService: ConfigService<AppConfiguration, true>) {}

  get nodeEnv(): string {
    return this.configService.get('nodeEnv', { infer: true });
  }

  get port(): number {
    return this.configService.get('port', { infer: true });
  }

  get mongoUri(): string {
    return this.configService.get('mongoUri', { infer: true });
  }

  get jwtSecret(): string {
    return this.configService.get('jwtSecret', { infer: true });
  }

  get jwtExpiresIn(): string {
    return this.configService.get('jwtExpiresIn', { infer: true });
  }

  get jwtRefreshSecret(): string {
    return this.configService.get('jwtRefreshSecret', { infer: true });
  }

  get jwtRefreshExpiresIn(): string {
    return this.configService.get('jwtRefreshExpiresIn', { infer: true });
  }

  get corsOrigins(): string[] {
    return this.configService.get('corsOrigins', { infer: true });
  }
}
