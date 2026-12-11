import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class RefreshTokenDto {
  @ApiPropertyOptional({
    description: 'Refresh token (can also be sent as Bearer token in Authorization header)',
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  refreshToken?: string;
}
