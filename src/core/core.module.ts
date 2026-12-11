import { Global, Module } from '@nestjs/common';
import { AllExceptionsFilter } from './filters/all-exceptions.filter.js';
import { LoggingInterceptor } from './interceptors/logging.interceptor.js';

@Global()
@Module({
  providers: [AllExceptionsFilter, LoggingInterceptor],
  exports: [AllExceptionsFilter, LoggingInterceptor],
})
export class CoreModule {}
