/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Booking } from '../../src/types';
import { getDb } from '../db/connection';
import { getGuestByNationalId, upsertGuest } from './guest.model';

export function mapBookingRow(row: any): Booking {
  const guest = getGuestByNationalId(row.guest_national_id);
  return {
    id: row.id,
    roomId: row.room_id,
    bookingType: row.booking_type,
    bedIndex: row.bed_index,
    guest: guest!,
    checkInDate: row.check_in_date,
    checkOutDate: row.check_out_date,
    rateType: row.rate_type,
    rateValue: row.rate_value,
    totalAmount: row.total_amount,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function getAllBookings(): Booking[] {
  return (getDb().prepare('SELECT * FROM bookings ORDER BY created_at').all() as any[]).map(mapBookingRow);
}

export function getBooking(bookingId: string): Booking | undefined {
  const row = getDb().prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
  return row ? mapBookingRow(row) : undefined;
}

export function getOverlappingBookings(roomId: number, excludeBookingId: string | null): Booking[] {
  const rows = excludeBookingId
    ? getDb().prepare("SELECT * FROM bookings WHERE room_id = ? AND status != 'checked_out' AND id != ?").all(roomId, excludeBookingId)
    : getDb().prepare("SELECT * FROM bookings WHERE room_id = ? AND status != 'checked_out'").all(roomId);
  return (rows as any[]).map(mapBookingRow);
}

export function insertBooking(booking: Booking) {
  const db = getDb();
  const insert = db.transaction((b: Booking) => {
    upsertGuest(b.guest);
    db.prepare(`
      INSERT INTO bookings (id, room_id, booking_type, bed_index, guest_national_id, check_in_date, check_out_date, rate_type, rate_value, total_amount, status, created_at)
      VALUES (@id, @roomId, @bookingType, @bedIndex, @guestNationalId, @checkInDate, @checkOutDate, @rateType, @rateValue, @totalAmount, @status, @createdAt)
    `).run({
      id: b.id,
      roomId: b.roomId,
      bookingType: b.bookingType,
      bedIndex: b.bedIndex,
      guestNationalId: b.guest.nationalId,
      checkInDate: b.checkInDate,
      checkOutDate: b.checkOutDate,
      rateType: b.rateType,
      rateValue: b.rateValue,
      totalAmount: b.totalAmount,
      status: b.status,
      createdAt: b.createdAt,
    });
  });
  insert(booking);
}

export function setBookingStatus(bookingId: string, status: Booking['status']) {
  getDb().prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, bookingId);
}

export function deleteBooking(bookingId: string) {
  getDb().prepare('DELETE FROM bookings WHERE id = ?').run(bookingId);
}

// periodPrefix is "YYYY-MM-DD" for a daily report or "YYYY-MM" for a monthly report
export function countBookingsInPeriod(periodPrefix: string): number {
  return (getDb().prepare(
    'SELECT COUNT(*) as count FROM bookings WHERE substr(created_at, 1, ?) = ?'
  ).get(periodPrefix.length, periodPrefix) as { count: number }).count;
}
