import { Pool } from 'pg';
import { CallNextService } from '../concurrency/call-next';

const requests = Number(process.env.CONCURRENT_REQUESTS ?? 500);
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 20 });
const service = new CallNextService(pool);
const start = Date.now();
Promise.all(Array.from({ length: requests }, (_, index) => service.callNext(process.env.DEPARTMENT_ID ?? 'dept-uuid', `benchmark-${index}`)))
  .then(results => {
    const assigned = results.filter(Boolean);
    const unique = new Set(assigned.map(token => token?.id)).size;
    console.log(JSON.stringify({ requests, assigned: assigned.length, unique, duplicates: assigned.length - unique, elapsedMs: Date.now() - start }, null, 2));
  })
  .catch(error => { console.error(error); process.exitCode = 1; })
  .finally(() => pool.end());
