import {
  BadRequestException,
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

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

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

  @Public()
  @Post('analyze')
  @HttpCode(HttpStatus.OK)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        image: { type: 'string', format: 'binary' },
        hint: { type: 'string' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('image', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_request, file, callback) => {
        if (ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
          callback(null, true);
        } else {
          callback(
            new BadRequestException(
              'Only JPG, PNG and WEBP images are allowed',
            ),
            false,
          );
        }
      },
    }),
  )
  @ApiOperation({
    summary:
      'Analyze an uploaded product image (real vision-model integration pending)',
  })
  async analyze(
    @UploadedFile() file?: UploadedImageFile,
    @Body() body?: ImageSearchQueryDto,
  ) {
    return await this.imageSearchService.analyze(
      file?.originalname,
      body?.hint,
    );
  }
}
