import { createHash } from 'node:crypto';

const requests = Number(process.env.REQUESTS ?? 500);
const start = process.hrtime.bigint();
for (let index = 0; index < requests; index += 1) createHash('sha256').update(`benchmark-${index}`).digest();
const elapsedMs = Number(process.hrtime.bigint() - start) / 1_000_000;
console.log(JSON.stringify({ requests, meanHashOverheadMs: elapsedMs / requests, totalMs: elapsedMs }, null, 2));
