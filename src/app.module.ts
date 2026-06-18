import { Module } from '@nestjs/common';
import { SentimentController } from './presentation/controllers/sentiment.controller';
import { MetricsController } from './presentation/controllers/metrics.controller';
import { AnalyzeSentimentUseCase } from './application/use-cases/analyze-sentiment.usecase';
import { AdvancedSentimentAnalyzer } from './infrastructure/analyzers/advanced-sentiment-analyzer';
import { PrometheusSentimentMetrics } from './infrastructure/metrics/prometheus-sentiment.metrics';
import { MemoryCollectorService } from './infrastructure/metrics/memory-collector.service';

@Module({
  controllers: [SentimentController, MetricsController],
  providers: [
    {
      provide: 'SentimentAnalyzer',
      useClass: AdvancedSentimentAnalyzer,
    },
    {
      provide: 'SentimentMetricsPort',
      useClass: PrometheusSentimentMetrics,
    },
    AnalyzeSentimentUseCase,
    MemoryCollectorService,
  ],
})
export class AppModule {}
