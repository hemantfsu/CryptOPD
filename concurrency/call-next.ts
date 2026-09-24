import type { Pool, PoolClient } from 'pg';

export interface Token { id: string; department_id: string; token_number: number; status: 'WAITING' | 'ACTIVE' | 'COMPLETED' | 'NO_SHOW' | 'CANCELLED'; priority: boolean; patient_id: string | null; }

export class CallNextService {
  constructor(private readonly pool: Pool) {}

  async callNext(departmentId: string, physicianId: string): Promise<Token | null> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await client.query<Token>(`SELECT * FROM tokens WHERE department_id = $1 AND status = 'WAITING' ORDER BY priority DESC, token_number ASC FOR UPDATE SKIP LOCKED LIMIT 1`, [departmentId]);
      if (!result.rowCount) { await client.query('COMMIT'); return null; }
      const token = result.rows[0];
      await client.query(`UPDATE tokens SET status = 'ACTIVE', updated_at = now() WHERE id = $1`, [token.id]);
      await client.query('COMMIT');
      return { ...token, status: 'ACTIVE' };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally { client.release(); }
  }

  async complete(tokenId: string, _physicianId: string): Promise<void> {
    await this.updateStatus(tokenId, 'COMPLETED');
  }

  private async updateStatus(tokenId: string, status: Token['status']): Promise<void> {
    const client: PoolClient = await this.pool.connect();
    try { await client.query('BEGIN'); await client.query(`UPDATE tokens SET status = $1, updated_at = now() WHERE id = $2`, [status, tokenId]); await client.query('COMMIT'); }
    catch (error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  }
}
