/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Guest } from '../../src/types';
import { getDb } from '../db/connection';

export function mapGuestRow(row: any): Guest {
  return {
    id: row.national_id,
    fullName: row.full_name,
    nationalId: row.national_id,
    phone: row.phone,
    dob: row.dob,
    gender: row.gender,
    nationality: row.nationality,
    profession: row.profession,
    governorate: row.governorate,
    address: row.address,
  };
}

export function getGuestByNationalId(nationalId: string): Guest | undefined {
  const row = getDb().prepare('SELECT * FROM guests WHERE national_id = ?').get(nationalId);
  return row ? mapGuestRow(row) : undefined;
}

export function getAllGuests(): Guest[] {
  const rows = getDb().prepare('SELECT * FROM guests ORDER BY full_name').all();
  return (rows as any[]).map(mapGuestRow);
}

export function searchGuests(query: string): Guest[] {
  const like = `%${query}%`;
  const rows = getDb().prepare(`
    SELECT * FROM guests
    WHERE full_name LIKE ? OR national_id LIKE ?
    ORDER BY full_name
    LIMIT 10
  `).all(like, like);
  return (rows as any[]).map(mapGuestRow);
}

export function upsertGuest(guest: Guest) {
  getDb().prepare(`
    INSERT INTO guests (national_id, full_name, phone, dob, gender, nationality, profession, governorate, address)
    VALUES (@nationalId, @fullName, @phone, @dob, @gender, @nationality, @profession, @governorate, @address)
    ON CONFLICT(national_id) DO UPDATE SET
      full_name = excluded.full_name,
      phone = excluded.phone,
      dob = excluded.dob,
      gender = excluded.gender,
      nationality = excluded.nationality,
      profession = excluded.profession,
      governorate = excluded.governorate,
      address = excluded.address
  `).run(guest);
}
