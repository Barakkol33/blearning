---
id: metrics
title: Metrics & Prometheus (Quick Intro)
lang: en
aliases: ["tech/software-development/devops/observability/metrics"]
source: blearning/tech/software-development/devops/09-observability/metrics.md
---
# Metrics & Prometheus (Quick Intro)

**Levels on this page:** [Intro](#intro) · [Advanced](#advanced)

## Intro

### What are Metrics?
- **Metrics = numbers measured over time → form a timeseries**
- Example: requests per second, CPU usage
- Stored as `{name}{labels} value timestamp`

### Why Metrics Matter
- Detect performance issues early  
- Track KPIs (throughput, error rate)  
- Enable **alerts** & **dashboards**  

### Examples
- `http_requests_total{status="500"} 3`  
- `cpu_usage_seconds_total{instance="node1"} 42.7`

### What is PromQL?
- Query language for Prometheus metrics  
- Lets you **filter, aggregate, and analyze timeseries**

#### PromQL Examples
- **Error rate (last 5m):**
```promql
rate(http_requests_total{status="500"}[5m])
````

* **CPU usage % per node:**

```promql
100 * (1 - avg by (instance)(rate(node_cpu_seconds_total{mode="idle"}[5m])))
```

### What is Scraping?

* **Prometheus pulls metrics** from endpoints (`/metrics`) on apps/services at regular intervals
* Each scrape adds a new **sample** to the timeseries

## Advanced

### Topics to know

The topics and technologies to know at this level. Each line is a name to search for, and what it is. The lists of all pages are together in [[devops-topics|Topics to know]].

- **Metric types**: counter, gauge, histogram, summary; native histograms
- **PromQL in depth**: `rate` vs `irate`, `histogram_quantile`, aggregation, `offset`
- **Recording rules**: precomputing expensive queries
- **Labels and cardinality**: which labels are safe
- **Service discovery**: Kubernetes discovery, relabeling
- **Exporters**: node_exporter, kube-state-metrics, blackbox_exporter
- **Prometheus Operator**: ServiceMonitor, PodMonitor, PrometheusRule
- **Long-term storage and scale**: Thanos, Grafana Mimir, Cortex, VictoriaMetrics
- **Remote write**: sending metrics to central storage
- **Federation and high availability**: two Prometheus servers and deduplication
- **Pushgateway**: metrics from short jobs, and its pitfalls
- **StatsD and OpenTelemetry metrics**: the other ways metrics are sent

## In the lab

- Every pod of the [[lab|lab]] that has one label and a port named `metrics` is scraped by Prometheus. The application's own metrics (requests, durations, cache lookups, orders) are on the Grafana dashboard "Shop".
- The lab's alert rules are in `infra/monitoring.ts`. [[experiments|Experiment 10]] makes one fire.
