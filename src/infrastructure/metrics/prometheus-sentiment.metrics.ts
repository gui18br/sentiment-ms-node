import { Injectable } from '@nestjs/common';
import { Counter, Histogram } from 'prom-client';
import { SentimentMetricsPort } from '../../application/ports/sentiment-metrics.port';
import { SentimentLabel } from '../../domain/enums/sentiment-label.enum';

@Injectable()
export class PrometheusSentimentMetrics implements SentimentMetricsPort {
  private readonly requestsTotal = new Counter({
    name: 'sentiment_ms_requests_total',
    help: 'Total de análises de sentimento',
    labelNames: ['result', 'service'] as const,
  });

  private readonly processingDuration = new Histogram({
    name: 'sentiment_ms_processing_duration_seconds',
    help: 'Tempo de processamento do módulo sentiment',
    labelNames: ['service'] as const,
    buckets: [0.1, 0.3, 0.5, 1, 2, 3, 5],
  });

  private readonly cpuUsage = new Histogram({
    name: 'sentiment_ms_cpu_usage_seconds',
    help: 'CPU usada por análise de sentimento',
    labelNames: ['service'] as const,
    buckets: [0.001, 0.005, 0.01, 0.05, 0.1],
  });

  private readonly heapUsage = new Histogram({
    name: 'sentiment_ms_heap_used_bytes',
    help: 'Heap consumido por análise',
    labelNames: ['service'] as const,
    buckets: [1024, 10_000, 50_000, 100_000, 500_000],
  });

  private readonly rssUsage = new Histogram({
    name: 'sentiment_ms_rss_used_bytes',
    help: 'RSS delta por análise',
    labelNames: ['service'] as const,
  });

  private readonly serviceName = 'sentiment-ms';

  incrementRequest(result: SentimentLabel): void {
    this.requestsTotal.inc({ result, service: this.serviceName });
  }

  incrementError(): void {
    this.requestsTotal.inc({ result: 'error', service: this.serviceName });
  }

  observeProcessingTime(durationSeconds: number): void {
    this.processingDuration
      .labels({ service: this.serviceName })
      .observe(durationSeconds);
  }

  observeHeapUsage(bytes: number): void {
    this.heapUsage
      .labels({ service: this.serviceName })
      .observe(Math.max(bytes, 0));
  }

  observeRssUsage(bytes: number): void {
    this.rssUsage
      .labels({ service: this.serviceName })
      .observe(Math.max(bytes, 0));
  }

  observeCpuUsage(seconds: number): void {
    this.cpuUsage
      .labels({ service: this.serviceName })
      .observe(Math.max(seconds, 0));
  }
}
