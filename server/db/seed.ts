/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Room, RoomType } from '../../src/types';
import { getAllRooms, insertRoom } from '../models/room.model';
import { insertShift } from '../models/shift.model';
import { insertWithdrawal } from '../models/withdrawal.model';
import { getDb } from './connection';

function buildDefaultRooms(): Room[] {
  const rooms: Room[] = [];
  for (let r = 701; r <= 749; r++) {
    if (r === 713 || r === 725) continue;

    let type: RoomType = 'single';
    let capacity = 1;
    let price_full_daily = 300;
    let price_full_corporate = 250;
    let price_full_monthly = 200;
    let price_bed_daily = 0;
    let price_bed_corporate = 0;
    let price_bed_monthly = 0;

    if (r >= 701 && r <= 710) {
      type = 'single';
      capacity = 1;
      price_full_daily = 350;
      price_full_corporate = 300;
      price_full_monthly = 250;
    } else if (r >= 711 && r <= 728) {
      type = 'double';
      capacity = 2;
      price_full_daily = 600;
      price_full_corporate = 500;
      price_full_monthly = 400;
      price_bed_daily = 320;
      price_bed_corporate = 270;
      price_bed_monthly = 220;
    } else if (r >= 729 && r <= 742) {
      type = 'triple';
      capacity = 3;
      price_full_daily = 800;
      price_full_corporate = 700;
      price_full_monthly = 550;
      price_bed_daily = 280;
      price_bed_corporate = 240;
      price_bed_monthly = 200;
    } else if (r >= 743 && r <= 749) {
      type = 'suite';
      capacity = 4;
      price_full_daily = 1400;
      price_full_corporate = 1200;
      price_full_monthly = 950;
      price_bed_daily = 380;
      price_bed_corporate = 320;
      price_bed_monthly = 260;
    }

    rooms.push({
      id: r,
      floor: 7,
      type,
      capacity,
      price_full_daily,
      price_full_corporate,
      price_full_monthly,
      price_bed_daily,
      price_bed_corporate,
      price_bed_monthly,
    });
  }
  return rooms;
}

function seedDemoData() {
  const db = getDb();
  const rooms = buildDefaultRooms();
  const insertMany = db.transaction((rs: Room[]) => {
    for (const room of rs) insertRoom(room);
  });
  insertMany(rooms);

  insertShift({
    id: "SHIFT-2026-06-15",
    startTime: "2026-06-15T08:00:00Z",
    endTime: null,
    openingBalance: 5000,
    withdrawals: 150,
    paymentsReceived: 0,
    expectedCash: 4850,
    closedCash: null,
    difference: null,
    status: "open"
  });

  insertWithdrawal({
    id: "W-500",
    shiftId: "SHIFT-2026-06-15",
    amount: 150,
    reason: "شراء مستلزمات نظافة وضيافة للمكاتب",
    createdAt: "2026-06-15T09:15:00Z"
  });
}

// Populates the room inventory and an initial open shift the first time
// the database is created (detected by an empty rooms table). Bookings/invoices
// are intentionally not seeded — those are created by actual hotel usage.
export function seedIfEmpty() {
  if (getAllRooms().length === 0) {
    seedDemoData();
  }
}
