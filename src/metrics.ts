// src/metrics.ts

import { Registry, collectDefaultMetrics, Histogram, Counter } from "prom-client";

export const registry = new Registry();
collectDefaultMetrics({ register: registry });

export const httpDuration = new Histogram({
  name: "http_request_duration_ms",
  help: "Duração das requisições HTTP (ms)",
  labelNames: ["route", "method", "status"],
  buckets: [5, 10, 20, 50, 100, 200, 500, 1000]
});

export const httpErrors = new Counter({
  name: "http_errors_total",
  help: "Total de erros HTTP",
  labelNames: ["route", "status"]
});

// ➕ novos:
export const cacheHits = new Counter({
  name: "cache_hits_total",
  help: "Total de hits no cache",
  labelNames: ["keyspace"]
});

export const cacheMisses = new Counter({
  name: "cache_misses_total",
  help: "Total de misses no cache",
  labelNames: ["keyspace"]
});

registry.registerMetric(httpDuration);
registry.registerMetric(httpErrors);
registry.registerMetric(cacheHits);
registry.registerMetric(cacheMisses);