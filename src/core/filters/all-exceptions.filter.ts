import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Error as MongooseError } from 'mongoose';

export interface ErrorResponsePayload {
  success: false;
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  timestamp: string;
}

interface MongoServerErrorLike {
  code?: number;
  keyPattern?: Record<string, unknown>;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const { statusCode, error, message } = this.resolveException(exception);

    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${request.method} ${request.url} -> ${statusCode}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const payload: ErrorResponsePayload = {
      success: false,
      statusCode,
      error,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(payload);
  }

  private resolveException(exception: unknown): {
    statusCode: number;
    error: string;
    message: string | string[];
  } {
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        return {
          statusCode,
          error: HttpStatus[statusCode] ?? 'HttpException',
          message: exceptionResponse,
        };
      }

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const resObj = exceptionResponse as {
          message?: string | string[];
          error?: string;
        };
        return {
          statusCode,
          error: resObj.error ?? HttpStatus[statusCode] ?? 'HttpException',
          message: resObj.message ?? exception.message,
        };
      }
    }

    if (exception instanceof MongooseError.ValidationError) {
      const messages = Object.values(exception.errors).map((err) => err.message);
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'ValidationError',
        message: messages,
      };
    }

    if (exception instanceof MongooseError.CastError) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'InvalidIdentifier',
        message: `Invalid value for ${exception.path}`,
      };
    }

    const mongoErr = exception as MongoServerErrorLike;
    if (mongoErr && mongoErr.code === 11000) {
      const duplicateFields = Object.keys(mongoErr.keyPattern ?? {}).join(', ');
      return {
        statusCode: HttpStatus.CONFLICT,
        error: 'Conflict',
        message: duplicateFields
          ? `Duplicate value for field(s): ${duplicateFields}`
          : 'Resource already exists',
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'InternalServerError',
      message: 'An unexpected error occurred',
    };
  }
}
