import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';

const DEFAULT_PORT = 3333;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  const port = process.env['PORT'] ? Number(process.env['PORT']) : DEFAULT_PORT;
  await app.listen(port);
  Logger.log(`Application running on http://localhost:${port}/api`);
}

bootstrap();
