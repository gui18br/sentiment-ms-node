import { Inject, Injectable } from '@nestjs/common';
import { SentimentAnalyzer } from '../../domain/repositories/sentiment-analyzer';
import { SentimentMetricsPort } from '../ports/sentiment-metrics.port';
import { SentimentResult } from '../../domain/value-objects/sentiment-result';

@Injectable()
export class AnalyzeSentimentUseCase {
  constructor(
    @Inject('SentimentAnalyzer')
    private readonly analyzer: SentimentAnalyzer,
    @Inject('SentimentMetricsPort')
    private readonly metrics: SentimentMetricsPort,
  ) {}

  execute(text: string): SentimentResult {
    const start = process.hrtime.bigint();
    const cpuBefore = process.cpuUsage();
    const memBefore = process.memoryUsage();

    try {
      const result = this.analyzer.analyze(text);
      this.metrics.incrementRequest(result.label);
      return result;
    } catch (error) {
      this.metrics.incrementError();
      throw error;
    } finally {
      const durationNs = process.hrtime.bigint() - start;
      const durationSeconds = Number(durationNs) / 1e9;
      this.metrics.observeProcessingTime(durationSeconds);

      const cpuAfter = process.cpuUsage(cpuBefore);
      const cpuSeconds = (cpuAfter.user + cpuAfter.system) / 1_000_000;
      this.metrics.observeCpuUsage(cpuSeconds);

      const memAfter = process.memoryUsage();
      const heapDiff = memAfter.heapUsed - memBefore.heapUsed;
      this.metrics.observeHeapUsage(heapDiff);
    }
  }
}
