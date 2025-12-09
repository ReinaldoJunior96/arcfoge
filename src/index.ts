// src/index.ts
import Fastify from "fastify";
import { registry, httpDuration, httpErrors } from "./metrics";
import healthRoutes from "./routes/health.route";
import pingRoutes from "./routes/ping.route";
import demoRoutes from "./routes/demo.route";
import productRoutes from "./routes/product.route";

const app = Fastify({ logger: true });


// middleware de métricas
app.addHook("onRequest", async (req) => {
(req as any).__start = performance.now();
});
app.addHook("onResponse", async (req, reply) => {
const start = (req as any).__start ?? performance.now();
const dur = performance.now() - start;
const route = req.routerPath ?? req.url;
const status = String(reply.statusCode);
httpDuration.labels(route, req.method, status).observe(dur);
if (reply.statusCode >= 400) httpErrors.labels(route, status).inc();
});


// rotas
await app.register(healthRoutes);
await app.register(pingRoutes);
await app.register(demoRoutes);
await app.register(productRoutes);

// métricas
app.get("/metrics", async (_req, reply) => {
reply.header("Content-Type", registry.contentType);
return registry.metrics();
});


const port = Number(process.env.PORT ?? 3000);
app.listen({ port, host: "0.0.0.0" });
