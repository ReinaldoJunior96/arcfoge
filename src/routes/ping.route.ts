// src/routes/ping.route.ts

import { FastifyInstance } from "fastify";


export default async function pingRoutes(app: FastifyInstance) {
app.get("/ping", async () => ({ pong: true, at: new Date().toISOString() }));
}
