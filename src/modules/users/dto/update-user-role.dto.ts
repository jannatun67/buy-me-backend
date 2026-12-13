import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { UserRole } from '../schemas/user.schema.js';

export class UpdateUserRoleDto {
  @ApiProperty({ enum: UserRole, example: UserRole.Admin })
  @IsEnum(UserRole)
  role!: UserRole;
}
