import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../shared/decorators/public.decorator.js';
import { ImageSearchQueryDto } from './dto/image-search-query.dto.js';
import { ImageSearchService } from './image-search.service.js';

interface UploadedImageFile {
  originalname?: string;
}

@ApiTags('Image Search')
@Controller('image-search')
export class ImageSearchController {
  constructor(private readonly imageSearchService: ImageSearchService) {}

  @Public()
  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        hint: { type: 'string' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  @ApiOperation({ summary: 'Analyze a product image and match catalog items' })
  async scan(
    @UploadedFile() file?: UploadedImageFile,
    @Body() body?: ImageSearchQueryDto,
  ) {
    return await this.imageSearchService.analyzeImage(
      file?.originalname,
      body?.hint,
    );
  }
}
