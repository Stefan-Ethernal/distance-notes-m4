import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

const CODES: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'VALIDATION_ERROR',
  [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
  [HttpStatus.PAYLOAD_TOO_LARGE]: 'PAYLOAD_TOO_LARGE',
};

/** Gives every error the same body: `{ code, message }`. */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const status = httpStatusOf(exception);
    if (status >= 500) {
      this.logger.error(exception instanceof Error ? exception.stack : exception);
      response.status(status).json({
        code: 'INTERNAL_ERROR',
        message: 'Something went wrong. Please try again.',
      });
      return;
    }
    response.status(status).json({
      code: CODES[status] ?? 'REQUEST_ERROR',
      message: exception instanceof Error ? exception.message : 'The request failed.',
    });
  }
}

function httpStatusOf(exception: unknown): number {
  if (exception instanceof HttpException) {
    return exception.getStatus();
  }
  // Express middleware, such as the body parser, throws plain errors that carry a 4xx status.
  if (exception instanceof Error && 'status' in exception) {
    const { status } = exception;
    if (typeof status === 'number' && status >= 400 && status < 500) {
      return status;
    }
  }
  return HttpStatus.INTERNAL_SERVER_ERROR;
}
