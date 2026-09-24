import { createHash } from 'node:crypto';
import { canonicalize } from './canonicalize';
import { now } from './hlc';

export type ActionType = 'REGISTER' | 'CALL_NEXT' | 'COMPLETE' | 'NO_SHOW' | 'CANCEL' | 'EMERGENCY_INSERT' | 'GENESIS';
export interface AuditEntry { actionType: ActionType; tokenId: string; userId: string; timestamp: number; actionDetails: Record<string, unknown>; }
export interface ChainEntry extends AuditEntry { prevHash: Buffer; currHash: Buffer; index: number; }
export const GENESIS_SEED = Buffer.from('CryptOPD-Genesis-Seed-2024', 'utf8');

export function computeHash(entry: AuditEntry, prevHash: Buffer): Buffer {
  const input = [entry.actionType, entry.tokenId, entry.userId, String(entry.timestamp), canonicalize(entry.actionDetails), prevHash.toString('hex')].join('\u2016');
  return createHash('sha256').update(input, 'utf8').digest();
}

export function createGenesisEntry(): ChainEntry {
  const entry: AuditEntry = { actionType: 'GENESIS', tokenId: '0', userId: 'system', timestamp: now(), actionDetails: { note: 'Genesis entry' } };
  return { ...entry, prevHash: GENESIS_SEED, currHash: computeHash(entry, GENESIS_SEED), index: 0 };
}

export function appendEntry(chain: ChainEntry[], entry: AuditEntry): ChainEntry {
  const prevHash = chain.length ? chain[chain.length - 1].currHash : GENESIS_SEED;
  return { ...entry, prevHash, currHash: computeHash(entry, prevHash), index: chain.length };
}

export function verifyChain(chain: ChainEntry[]): { valid: boolean; tamperedIndex?: number } {
  for (let index = 0; index < chain.length; index += 1) {
    const entry = chain[index];
    const expectedPrevious = index === 0 ? GENESIS_SEED : chain[index - 1].currHash;
    if (entry.index !== index || !entry.prevHash.equals(expectedPrevious) || !entry.currHash.equals(computeHash(entry, expectedPrevious))) {
      return { valid: false, tamperedIndex: index };
    }
  }
  return { valid: true };
}

export function serializeChain(chain: ChainEntry[]): string {
  return JSON.stringify(chain.map(({ prevHash, currHash, ...entry }) => ({ ...entry, prevHash: prevHash.toString('hex'), currHash: currHash.toString('hex') })));
}

export function deserializeChain(json: string): ChainEntry[] {
  return (JSON.parse(json) as Array<ChainEntry & { prevHash: string; currHash: string }>).map(entry => ({ ...entry, prevHash: Buffer.from(entry.prevHash, 'hex'), currHash: Buffer.from(entry.currHash, 'hex') }));
}
