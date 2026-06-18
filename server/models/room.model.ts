/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Room } from '../../src/types';
import { getDb } from '../db/connection';

export function getAllRooms(): Room[] {
  return getDb().prepare('SELECT * FROM rooms ORDER BY id').all() as Room[];
}

export function getRoom(roomId: number): Room | undefined {
  return getDb().prepare('SELECT * FROM rooms WHERE id = ?').get(roomId) as Room | undefined;
}

export function insertRoom(room: Room) {
  getDb().prepare(`
    INSERT INTO rooms (id, floor, type, capacity, price_full_daily, price_full_corporate, price_full_monthly, price_bed_daily, price_bed_corporate, price_bed_monthly)
    VALUES (@id, @floor, @type, @capacity, @price_full_daily, @price_full_corporate, @price_full_monthly, @price_bed_daily, @price_bed_corporate, @price_bed_monthly)
  `).run(room);
}

export function updateRoom(roomId: number, fields: Omit<Room, 'id'>) {
  getDb().prepare(`
    UPDATE rooms SET
      floor = @floor,
      type = @type,
      capacity = @capacity,
      price_full_daily = @price_full_daily,
      price_full_corporate = @price_full_corporate,
      price_full_monthly = @price_full_monthly,
      price_bed_daily = @price_bed_daily,
      price_bed_corporate = @price_bed_corporate,
      price_bed_monthly = @price_bed_monthly
    WHERE id = @id
  `).run({ ...fields, id: roomId });
}

export function roomHasBookings(roomId: number): boolean {
  const row = getDb().prepare('SELECT COUNT(*) as count FROM bookings WHERE room_id = ?').get(roomId) as { count: number };
  return row.count > 0;
}

export function deleteRoom(roomId: number) {
  getDb().prepare('DELETE FROM rooms WHERE id = ?').run(roomId);
}
