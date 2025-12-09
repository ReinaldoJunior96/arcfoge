// src/routes/demo.route.ts

import { FastifyInstance } from "fastify";


function fib(n: number): number { return n <= 1 ? n : fib(n-1) + fib(n-2); }


export default async function demoRoutes(app: FastifyInstance) {
// CPU-bound (recursivo, só pra demonstrar)
app.get("/demo/fib/:n", async (req, reply) => {
const n = Number((req.params as any).n ?? 20);
if (n > 40) return reply.code(400).send({ error: "n muito alto" });
return { n, fib: fib(n) };
});


// I/O artificial
app.get("/demo/io", async () => {
await new Promise(r => setTimeout(r, 50));
return { ok: true };
});
}
