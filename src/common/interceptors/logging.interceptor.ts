import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Inject } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import type { LoggerService } from '@nestjs/common';
import { inspect } from 'util';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  intercept<T>(context: ExecutionContext, next: CallHandler<T>): Observable<T> {
    const req = context.switchToHttp().getRequest<Request>();
    const { method, body, url } = req;
    const startTime = Date.now();

    return next.handle().pipe(
      tap((response: T) => {
        this.logger.log({
          message: `${method} ${url}`,
          req: inspect(req, { depth: 2 }),
          body,
          response,
          duration: `${Date.now() - startTime}ms`,
        });
      }),
    );
  }
}
