/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Invoice } from '../../src/types';
import { getDb } from '../db/connection';

export function mapInvoiceRow(row: any): Invoice {
  return {
    id: row.id,
    bookingId: row.booking_id,
    guestName: row.guest_name,
    nationalId: row.national_id,
    roomId: row.room_id,
    bookingType: row.booking_type,
    bedIndex: row.bed_index,
    checkInDate: row.check_in_date,
    checkOutDate: row.check_out_date,
    paymentMethod: row.payment_method,
    amount: row.amount,
    createdAt: row.created_at,
  };
}

export function getAllInvoices(): Invoice[] {
  return (getDb().prepare('SELECT * FROM invoices ORDER BY created_at').all() as any[]).map(mapInvoiceRow);
}

export function getInvoicesInPeriod(periodPrefix: string): Invoice[] {
  const rows = getDb().prepare(
    'SELECT * FROM invoices WHERE substr(created_at, 1, ?) = ? ORDER BY created_at'
  ).all(periodPrefix.length, periodPrefix) as any[];
  return rows.map(mapInvoiceRow);
}

export function insertInvoice(invoice: Invoice) {
  getDb().prepare(`
    INSERT INTO invoices (id, booking_id, guest_name, national_id, room_id, booking_type, bed_index, check_in_date, check_out_date, payment_method, amount, created_at)
    VALUES (@id, @bookingId, @guestName, @nationalId, @roomId, @bookingType, @bedIndex, @checkInDate, @checkOutDate, @paymentMethod, @amount, @createdAt)
  `).run(invoice);
}

export function getInvoiceById(id: string): Invoice | undefined {
  const row = getDb().prepare('SELECT * FROM invoices WHERE id = ?').get(id) as any;
  return row ? mapInvoiceRow(row) : undefined;
}

export function deleteInvoice(id: string) {
  getDb().prepare('DELETE FROM invoices WHERE id = ?').run(id);
}
