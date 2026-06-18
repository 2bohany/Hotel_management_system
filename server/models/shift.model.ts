/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Shift } from '../../src/types';
import { getDb } from '../db/connection';

export function mapShiftRow(row: any): Shift {
  return {
    id: row.id,
    startTime: row.start_time,
    endTime: row.end_time,
    openingBalance: row.opening_balance,
    withdrawals: row.withdrawals,
    paymentsReceived: row.payments_received,
    expectedCash: row.expected_cash,
    closedCash: row.closed_cash,
    difference: row.difference,
    status: row.status,
  };
}

export function getAllShifts(): Shift[] {
  return (getDb().prepare('SELECT * FROM shifts ORDER BY start_time').all() as any[]).map(mapShiftRow);
}

export function getActiveShift(): Shift | undefined {
  const row = getDb().prepare("SELECT * FROM shifts WHERE status = 'open' LIMIT 1").get();
  return row ? mapShiftRow(row) : undefined;
}

export function insertShift(shift: Shift) {
  getDb().prepare(`
    INSERT INTO shifts (id, start_time, end_time, opening_balance, withdrawals, payments_received, expected_cash, closed_cash, difference, status)
    VALUES (@id, @startTime, @endTime, @openingBalance, @withdrawals, @paymentsReceived, @expectedCash, @closedCash, @difference, @status)
  `).run(shift);
}

export function recordPaymentOnShift(shiftId: string, amount: number) {
  getDb().prepare(`
    UPDATE shifts
    SET payments_received = payments_received + ?,
        expected_cash = opening_balance + (payments_received + ?) - withdrawals
    WHERE id = ?
  `).run(amount, amount, shiftId);
}

export function recordWithdrawalOnShift(shiftId: string, amount: number) {
  getDb().prepare(`
    UPDATE shifts
    SET withdrawals = withdrawals + ?,
        expected_cash = opening_balance + payments_received - (withdrawals + ?)
    WHERE id = ?
  `).run(amount, amount, shiftId);
}

export function closeShift(shiftId: string, closedCash: number, difference: number, endTime: string) {
  getDb().prepare(`
    UPDATE shifts
    SET closed_cash = ?, difference = ?, end_time = ?, status = 'closed'
    WHERE id = ?
  `).run(closedCash, difference, endTime, shiftId);
}
