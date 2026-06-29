/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from 'express';
import { Guest } from '../../src/types';
import { searchGuests, getAllGuests, getGuestByNationalId, upsertGuest } from '../models/guest.model';

// Search previously registered guests by name or national ID (for booking form autofill)
export function searchGuestsHandler(req: Request, res: Response) {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) {
    return res.json({ guests: [] });
  }
  res.json({ guests: searchGuests(q) });
}

// List every registered guest (for the visitors management page)
export function listGuestsHandler(_req: Request, res: Response) {
  res.json({ guests: getAllGuests() });
}

// Update an existing guest's profile. The national ID is the primary key and is
// never changed here; all other fields are editable and propagate to every booking
// that references this guest.
export function updateGuestHandler(req: Request, res: Response) {
  const nationalId = String(req.params.nationalId || '').trim();
  const existing = getGuestByNationalId(nationalId);
  if (!existing) {
    return res.status(404).json({ error: 'لم يتم العثور على هذا النزيل في قاعدة البيانات.' });
  }

  const body = req.body || {};
  const fullName = String(body.fullName ?? existing.fullName).trim();
  const phone = String(body.phone ?? existing.phone).trim();
  if (!fullName) {
    return res.status(400).json({ error: 'اسم النزيل مطلوب.' });
  }

  const updated: Guest = {
    ...existing,
    fullName,
    phone,
    dob: String(body.dob ?? existing.dob),
    gender: body.gender === 'female' ? 'female' : 'male',
    nationality: String(body.nationality ?? existing.nationality),
    profession: String(body.profession ?? existing.profession),
    governorate: String(body.governorate ?? existing.governorate),
    address: String(body.address ?? existing.address),
    nationalId, // keep the key fixed
    id: nationalId,
  };

  upsertGuest(updated);
  res.json({ guest: updated });
}
