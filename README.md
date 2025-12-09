# Arcforge — API Evolutiva (Fastify + métricas)


## Testes de carga **em Docker**


### Autocannon (contêiner efêmero)
```bash
# contra DEV
docker run --rm --network host node:20-alpine npx autocannon -c 100 -d 30 http://localhost:3000/ping


# contra PROD
docker run --rm --network host node:20-alpine npx autocannon -c 100 -d 30 http://localhost:8080/ping
```


### k6 (contêiner oficial)
```bash
# contra DEV
docker run --rm --network host -v "$PWD/k6:/scripts" grafana/k6 run /scripts/baseline.js


# contra PROD
K6_URL=http://localhost:8080/ping \
docker run --rm --network host -e TARGET_URL=$K6_URL -v "$PWD/k6:/scripts" grafana/k6 run /scripts/baseline.js
```


> Para trocar a URL no `baseline.js`, você pode ler `TARGET_URL` via env (ajuste o script) ou usar o comando acima para DEV/PROD.


## Endpoints
- `GET /health` → `{ ok: true }`
- `GET /ping` → `{ pong: true, at: <ISO> }`
- `GET /demo/fib/:n` → simula CPU-bound (máx n=40)
- `GET /demo/io` → simula I/O (delay 50ms)
- `GET /metrics` → Prometheus metrics


---


## Prova do cache (A/B)


### Como rodar os testes
```bash
# 1) limpar redis e reiniciar a API para zerar /metrics
docker exec -it arcforge-redis redis-cli FLUSHALL || true
docker-compose restart api-dev


# 2) Sem cache (controle real)
docker run --rm --network host node:20-alpine \
npx autocannon -c 100 -d 20 http://localhost:3000/product-nocache/42


# 3) Com cache (quente)
# aquecimento
curl -s http://localhost:3000/product/42 > /dev/null
# medição
docker run --rm --network host node:20-alpine \
npx autocannon -c 100 -d 20 http://localhost:3000/product/42


# 4) Métricas
curl -s http://localhost:3000/metrics | egrep "cache_(hits|misses|bypass)_total|http_request_duration_ms_bucket" | head -n 80
```


### Resultados (09/12/2025)
| Cenário | RPS (avg) | p50 | p95 | Hits | Misses | Observações |
|---|---:|---:|---:|---:|---:|---|
| **Sem cache** — `GET /product-nocache/42` | **1.226 req/s** | **81 ms** | **86–90 ms** | 0 | 0 | I/O artificial 80ms por requisição |
| **Com cache (quente)** — `GET /product/42` | **14.283 req/s** | **~5 ms** | **~18–24 ms** | 285.725 | 1 | Cache preenchido previamente (pre-warm) |


**Ganho:** ~**11,6×** mais throughput (RPS) e **~16×** menos latência p50.


---


## Roadmap de evolução
- [x] Nível 1: API + métricas + testes de carga (este commit)
- [x] Nível 2: Cache Redis e contador de hits/misses (com comparação A/B)
- [ ] Nível 3: Fila (BullMQ) + endpoint assíncrono 202 + worker
- [ ] Nível 4: Rate limit (token bucket) + NGINX edge
- [ ] Nível 5: Observabilidade full (Prometheus + Grafana + traces)
- [ ] Nível 6: Chaos (Toxiproxy) + circuit breaker
- [ ] Nível 7: Escala horizontal + pre-warm de cache
```bash
docker compose up -d --build api-dev
# verificar
curl -i http://localhost:3000/health
curl -s http://localhost:3000/metrics | head
```


## Como rodar (PROD em Docker)
```bash
docker compose up -d --build api
curl -i http://localhost:8080/health
```


> `api-dev` mapeia a porta 3000 (hot-reload com tsx). `api` (prod) mapeia a 8080 e roda o build `dist`.


## Testes de carga **em Docker**


### Autocannon (contêiner efêmero)
```bash
# contra DEV
docker run --rm --network host node:20-alpine npx autocannon -c 100 -d 30 http://localhost:3000/ping


# contra PROD
docker run --rm --network host node:20-alpine npx autocannon -c 100 -d 30 http://localhost:8080/ping
```


### k6 (contêiner oficial)
```bash
# contra DEV
docker run --rm --network host -v "$PWD/k6:/scripts" grafana/k6 run /scripts/baseline.js


# contra PROD
K6_URL=http://localhost:8080/ping \
docker run --rm --network host -e TARGET_URL=$K6_URL -v "$PWD/k6:/scripts" grafana/k6 run /scripts/baseline.js
```


> Para trocar a URL no `baseline.js`, você pode ler `TARGET_URL` via env (ajuste o script) ou usar o comando acima para DEV/PROD.


## Endpoints
- `GET /health` → `{ ok: true }`
- `GET /ping` → `{ pong: true, at: <ISO> }`
- `GET /demo/fib/:n` → simula CPU-bound (máx n=40)
- `GET /demo/io` → simula I/O (delay 50ms)
- `GET /metrics` → Prometheus metrics


## Roadmap de evolução
- [x] Nível 1: API + métricas + testes de carga (este commit)
- [ ] Nível 2: Cache Redis e contador de hits/misses
- [ ] Nível 3: Fila (BullMQ) + endpoint assíncrono 202 + worker
- [ ] Nível 4: Rate limit (token bucket) + NGINX edge
- [ ] Nível 5: Observabilidade full (Prometheus + Grafana + traces)
- [ ] Nível 6: Chaos (Toxiproxy) + circuit breaker
- [ ] Nível 7: Escala horizontal + pre-warm de cache