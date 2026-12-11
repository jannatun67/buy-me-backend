import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../shared/decorators/public.decorator.js';
import { QueryDealsDto } from './dto/query-deals.dto.js';
import { DealsService } from './deals.service.js';

@ApiTags('Deals')
@Controller('deals')
export class DealsController {
  constructor(private readonly dealsService: DealsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List best deals and price drops across stores' })
  async findAll(@Query() query: QueryDealsDto) {
    return await this.dealsService.findDeals(query);
  }
}
