import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { requestLogger } from './common/request-logger.js';

const port = Number(process.env.PORT ?? 4300);

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // No CORS on purpose. In Lab 2 the Angular dev server proxies /api to this server.
  app.setGlobalPrefix('api');
  app.use(requestLogger);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, stopAtFirstError: true }));

  await app.listen(port);
  Logger.log(`API ready on http://localhost:${port}/api/products`, 'Bootstrap');
}

await bootstrap();
