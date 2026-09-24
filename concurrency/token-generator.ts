import { createHash } from 'node:crypto';
import type { Pool } from 'pg';

export class TokenGenerator {
  constructor(private readonly pool: Pool) {}

  private departmentToLockKey(departmentId: string): string {
    return BigInt(`0x${createHash('sha256').update(departmentId).digest('hex').slice(0, 16)}`).toString();
  }

  async nextTokenNumber(departmentId: string): Promise<number> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock($1::bigint)', [this.departmentToLockKey(departmentId)]);
      const result = await client.query<{ next_num: number }>('SELECT COALESCE(MAX(token_number), 0) + 1 AS next_num FROM tokens WHERE department_id = $1', [departmentId]);
      await client.query('COMMIT');
      return Number(result.rows[0].next_num);
    } catch (error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  }

  async registerPatient(departmentId: string, patientId: string, priority = false): Promise<{ tokenNumber: number; tokenId: string }> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock($1::bigint)', [this.departmentToLockKey(departmentId)]);
      const result = await client.query<{ next_num: number }>('SELECT COALESCE(MAX(token_number), 0) + 1 AS next_num FROM tokens WHERE department_id = $1', [departmentId]);
      const tokenNumber = Number(result.rows[0].next_num);
      const inserted = await client.query<{ id: string }>(`INSERT INTO tokens (department_id, token_number, status, priority, patient_id) VALUES ($1, $2, 'WAITING', $3, $4) RETURNING id`, [departmentId, tokenNumber, priority, patientId]);
      await client.query('COMMIT');
      return { tokenNumber, tokenId: inserted.rows[0].id };
    } catch (error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  }
}
