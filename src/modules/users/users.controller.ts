import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../shared/decorators/current-user.decorator.js';
import { UpdateAlertPreferencesDto } from './dto/update-alert-preferences.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('Users')
@ApiBearerAuth('access-token')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  async getProfile(@CurrentUser('userId') userId: string) {
    return await this.usersService.findProfileById(userId);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  async updateProfile(
    @CurrentUser('userId') userId: string,
    @Body() dto: UpdateProfileDto,
  ) {
    return await this.usersService.updateProfile(userId, dto);
  }

  @Patch('me/alert-preferences')
  @ApiOperation({ summary: 'Update push/email alert preferences' })
  async updateAlertPreferences(
    @CurrentUser('userId') userId: string,
    @Body() dto: UpdateAlertPreferencesDto,
  ) {
    return await this.usersService.updateAlertPreferences(userId, dto);
  }
}
