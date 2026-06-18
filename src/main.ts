import { NestFactory } from '@nestjs/core';
import { collectDefaultMetrics } from 'prom-client';
import { AppModule } from './app.module';

const PORT = Number(process.env.PORT) || 8001;

async function bootstrap() {
  collectDefaultMetrics();

  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });

  await app.listen(PORT);

  console.log(`Sentiment MS (Node.js) listening on port ${PORT} — PID ${process.pid}`);
}

bootstrap();
