import { FastifyInstance } from "fastify";
import { cacheGet, cacheSet } from "../cache";
import { Counter } from "prom-client";
import { registry } from "../metrics";

const cacheBypass = new Counter({
  name: "cache_bypass_total",
  help: "Total de requisições que ignoraram o cache",
  labelNames: ["keyspace"],
});
registry.registerMetric(cacheBypass);

export default async function productRoutes(app: FastifyInstance) {
  // COM cache (+ bypass via query/header)
  app.get("/product/:id", async (req) => {
    const id = (req.params as any).id;
    const keyspace = "product";
    const q = req.query as any;
    const bypass = q?.noCache === "1" || req.headers["x-cache-bypass"] === "1";

    if (!bypass) {
      const cached = await cacheGet(keyspace, id);
      if (cached) return { fromCache: true, data: cached };
    } else {
      cacheBypass.labels(keyspace).inc();
    }

    // simula I/O lento (80ms)
    await new Promise((r) => setTimeout(r, 80));
    const data = { id, name: `Item ${id}`, price: 123.45 };

    if (!bypass) await cacheSet(keyspace, id, data, 60);
    return { fromCache: false, data };
  });

  // SEM cache (controle)
  app.get("/product-nocache/:id", async (req) => {
    const id = (req.params as any).id;
    await new Promise((r) => setTimeout(r, 80));
    return { fromCache: false, data: { id, name: `Item ${id}`, price: 123.45 } };
  });
}
