import { appendEntry, computeHash, createGenesisEntry, verifyChain, type ChainEntry } from '../hash-chain/hash-chain';

const sizes = [1000, 5000, 10000];
const start = process.hrtime.bigint();
let previous: ReturnType<typeof computeHash> = Buffer.alloc(32) as ReturnType<typeof computeHash>;
for (let index = 0; index < 10000; index += 1) previous = computeHash({ actionType: 'CALL_NEXT', tokenId: `token-${index}`, userId: 'benchmark', timestamp: index, actionDetails: { tokenNumber: index } }, previous);
const hashMs = Number(process.hrtime.bigint() - start) / 1_000_000;
console.log(`Hash computation: ${(hashMs / 10000).toFixed(4)} ms mean, ${Math.round(10000 / (hashMs / 1000))} hashes/sec`);
for (const size of sizes) {
  let chain: ChainEntry[] = [createGenesisEntry()];
  for (let index = 1; index < size; index += 1) chain = [...chain, appendEntry(chain, { actionType: 'CALL_NEXT', tokenId: `token-${index}`, userId: 'benchmark', timestamp: index, actionDetails: { tokenNumber: index } })];
  const verificationStart = process.hrtime.bigint();
  const result = verifyChain(chain);
  const elapsed = Number(process.hrtime.bigint() - verificationStart) / 1_000_000;
  console.log(`Verification (${size} entries): ${elapsed.toFixed(2)} ms, valid=${result.valid}`);
}
