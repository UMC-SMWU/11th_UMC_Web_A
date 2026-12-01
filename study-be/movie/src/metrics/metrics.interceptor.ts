import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { httpDuration, httpRequests } from './metrics';

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const req = http.getRequest<{ method: string; path: string; route?: { path?: string } }>();
    if (req.path === '/metrics') return next.handle();

    const end = httpDuration.startTimer();
    const record = (err?: unknown) => {
      const res = http.getResponse<{ statusCode: number }>();
      // res.statusCode 를 그냥 읽으면 예외가 난 요청이 200 으로 기록된다.
      const status = String(
        err === undefined
          ? res.statusCode
          : err instanceof HttpException
            ? err.getStatus()
            : 500,
      );
      // 실제 URL 대신 라우트 패턴을 라벨로 써서 카디널리티를 막는다.
      const labels = { method: req.method, route: req.route?.path ?? 'unknown', status };
      end(labels);
      httpRequests.inc(labels);
    };

    return next.handle().pipe(
      tap({ next: () => record(), error: (e: unknown) => record(e) }),
    );
  }
}
