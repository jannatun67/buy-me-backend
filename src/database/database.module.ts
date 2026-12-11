import * as dns from 'node:dns';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppConfigService } from '../config/app-config.service.js';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [AppConfigService],
      useFactory: (configService: AppConfigService) => {
        if (configService.mongoUri.startsWith('mongodb+srv://')) {
          try {
            dns.setServers(['8.8.8.8', '1.1.1.1']);
          } catch {
            // Fall back to system DNS if overriding DNS servers is restricted
          }
        }
        return {
          uri: configService.mongoUri,
        };
      },
    }),
  ],
  exports: [MongooseModule],
})
export class DatabaseModule {}
