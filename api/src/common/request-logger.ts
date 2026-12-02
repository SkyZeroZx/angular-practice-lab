import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const logger = new Logger('HTTP');
const delayMs = Number(process.env.API_DELAY ?? 400);

/** Logs every request and waits a little, so the app can show its loading states. */
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = performance.now();

  res.on('finish', () => {
    const ms = Math.round(performance.now() - start);
    logger.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });

  setTimeout(next, delayMs);
}
