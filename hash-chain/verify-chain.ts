import { readFileSync } from 'node:fs';
import { deserializeChain, verifyChain } from './hash-chain';

const filePath = process.argv[2] ?? './data/audit-chain.json';
const chain = deserializeChain(readFileSync(filePath, 'utf8'));
const start = process.hrtime.bigint();
const result = verifyChain(chain);
const elapsed = Number(process.hrtime.bigint() - start) / 1_000_000;

if (!result.valid) {
  console.error(`Chain TAMPERED at index ${result.tamperedIndex}`);
  process.exitCode = 1;
} else {
  const throughput = elapsed === 0 ? Infinity : Math.round(chain.length / (elapsed / 1000));
  console.log(`Chain VALID - ${chain.length} entries verified in ${elapsed.toFixed(2)} ms (${throughput} entries/sec)`);
}
