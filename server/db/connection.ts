/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

let db: Database.Database;

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY,
    floor INTEGER NOT NULL,
    type TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    price_full_daily REAL NOT NULL,
    price_full_corporate REAL NOT NULL,
    price_full_monthly REAL NOT NULL,
    price_bed_daily REAL NOT NULL,
    price_bed_corporate REAL NOT NULL,
    price_bed_monthly REAL NOT NULL
  );

  CREATE TABLE IF NOT EXISTS guests (
    national_id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    dob TEXT,
    gender TEXT,
    nationality TEXT,
    profession TEXT,
    governorate TEXT,
    address TEXT
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    room_id INTEGER NOT NULL REFERENCES rooms(id),
    booking_type TEXT NOT NULL,
    bed_index INTEGER,
    guest_national_id TEXT NOT NULL REFERENCES guests(national_id),
    check_in_date TEXT NOT NULL,
    check_out_date TEXT NOT NULL,
    rate_type TEXT NOT NULL,
    rate_value REAL NOT NULL,
    total_amount REAL NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    cancelled_at TEXT
  );

  CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL,
    guest_name TEXT NOT NULL,
    national_id TEXT NOT NULL,
    room_id INTEGER NOT NULL,
    booking_type TEXT NOT NULL,
    bed_index INTEGER,
    check_in_date TEXT NOT NULL,
    check_out_date TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    amount REAL NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS shifts (
    id TEXT PRIMARY KEY,
    start_time TEXT NOT NULL,
    end_time TEXT,
    opening_balance REAL NOT NULL,
    withdrawals REAL NOT NULL,
    payments_received REAL NOT NULL,
    expected_cash REAL NOT NULL,
    closed_cash REAL,
    difference REAL,
    status TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS withdrawals (
    id TEXT PRIMARY KEY,
    shift_id TEXT NOT NULL REFERENCES shifts(id),
    amount REAL NOT NULL,
    reason TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_bookings_room ON bookings(room_id);
  CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
  CREATE INDEX IF NOT EXISTS idx_withdrawals_shift ON withdrawals(shift_id);
`;

// Opens (creating if needed) the SQLite file and ensures the schema exists.
// Does not seed demo data — callers should do that via server/db/seed.ts
// once they've confirmed the database is empty.
export function initDb(dbFilePath: string) {
  const dir = path.dirname(dbFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  db = new Database(dbFilePath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);

  // Migration: older database files predate the cancelled_at column
  const bookingColumns = db.prepare("PRAGMA table_info(bookings)").all() as { name: string }[];
  if (!bookingColumns.some(c => c.name === 'cancelled_at')) {
    db.exec('ALTER TABLE bookings ADD COLUMN cancelled_at TEXT');
  }
}

export function getDb(): Database.Database {
  return db;
}
