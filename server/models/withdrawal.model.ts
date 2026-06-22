/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Withdrawal } from '../../src/types';
import { getDb } from '../db/connection';

export function mapWithdrawalRow(row: any): Withdrawal {
  return {
    id: row.id,
    shiftId: row.shift_id,
    amount: row.amount,
    reason: row.reason,
    createdAt: row.created_at,
  };
}

export function getAllWithdrawals(): Withdrawal[] {
  return (getDb().prepare('SELECT * FROM withdrawals ORDER BY created_at').all() as any[]).map(mapWithdrawalRow);
}

export function getWithdrawalsInPeriod(periodPrefix: string): Withdrawal[] {
  const rows = getDb().prepare(
    'SELECT * FROM withdrawals WHERE substr(created_at, 1, ?) = ? ORDER BY created_at'
  ).all(periodPrefix.length, periodPrefix) as any[];
  return rows.map(mapWithdrawalRow);
}

export function insertWithdrawal(withdrawal: Withdrawal) {
  getDb().prepare(`
    INSERT INTO withdrawals (id, shift_id, amount, reason, created_at)
    VALUES (@id, @shiftId, @amount, @reason, @createdAt)
  `).run(withdrawal);
}
