import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Gauge } from 'prom-client';

@Injectable()
export class MemoryCollectorService implements OnModuleInit, OnModuleDestroy {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private readonly intervalMs = 15_000;

  private readonly processRss = new Gauge({
    name: 'sentiment_ms_process_rss_bytes',
    help: 'Memória RSS atual do processo worker',
    labelNames: ['pid'] as const,
  });

  private readonly processHeap = new Gauge({
    name: 'sentiment_ms_process_heap_bytes',
    help: 'Heap usado atual do processo worker',
    labelNames: ['pid'] as const,
  });

  private readonly processCpu = new Gauge({
    name: 'sentiment_ms_process_cpu_percent',
    help: 'CPU % do processo worker',
    labelNames: ['pid'] as const,
  });

  private lastCpuUsage = process.cpuUsage();
  private lastCpuTime = process.hrtime.bigint();

  onModuleInit() {
    this.collect();
    this.intervalId = setInterval(() => this.collect(), this.intervalMs);
  }

  onModuleDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  private collect() {
    const pid = String(process.pid);
    const mem = process.memoryUsage();

    this.processRss.labels({ pid }).set(mem.rss);
    this.processHeap.labels({ pid }).set(mem.heapUsed);

    const now = process.hrtime.bigint();
    const cpuNow = process.cpuUsage();

    const elapsedMs = Number(now - this.lastCpuTime) / 1e6;

    if (elapsedMs > 0) {
      const userDelta = cpuNow.user - this.lastCpuUsage.user;
      const systemDelta = cpuNow.system - this.lastCpuUsage.system;
      const totalCpuMs = (userDelta + systemDelta) / 1000;
      const cpuPercent = (totalCpuMs / elapsedMs) * 100;

      this.processCpu.labels({ pid }).set(cpuPercent);
    }

    this.lastCpuUsage = cpuNow;
    this.lastCpuTime = now;
  }
}
