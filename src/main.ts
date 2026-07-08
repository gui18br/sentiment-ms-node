import cluster from 'node:cluster';
import * as http from 'node:http';
import { NestFactory } from '@nestjs/core';
import { AggregatorRegistry, collectDefaultMetrics } from 'prom-client';
import { AppModule } from './app.module';

const PORT = Number(process.env.PORT) || 8001;
const METRICS_PORT = Number(process.env.METRICS_PORT) || 9091;
const NUM_WORKERS = Number(process.env.WORKERS) || 4;

async function bootstrap() {
  if (cluster.isPrimary) {
    for (let i = 0; i < NUM_WORKERS; i++) {
      cluster.fork();
    }

    cluster.on('exit', (worker) => {
      console.log(`Worker ${worker.process.pid} morreu. Reiniciando...`);
      cluster.fork();
    });

    const aggregatorRegistry = new AggregatorRegistry();

    http
      .createServer(async (_req, res) => {
        try {
          const metrics = await aggregatorRegistry.clusterMetrics();
          res.setHeader('Content-Type', aggregatorRegistry.contentType);
          res.end(metrics);
        } catch (err) {
          res.statusCode = 500;
          res.end(String(err));
        }
      })
      .listen(METRICS_PORT, () => {
        console.log(
          `Primary ${process.pid}: metrics aggregator on port ${METRICS_PORT}`,
        );
      });
  } else {
    collectDefaultMetrics();

    const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });

    await app.listen(PORT);

    console.log(
      `Sentiment MS worker ${process.pid} listening on port ${PORT}`,
    );
  }
}

bootstrap();
