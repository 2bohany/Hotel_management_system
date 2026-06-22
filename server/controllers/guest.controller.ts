/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from 'express';
import { searchGuests } from '../models/guest.model';

// Search previously registered guests by name or national ID (for booking form autofill)
export function searchGuestsHandler(req: Request, res: Response) {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) {
    return res.json({ guests: [] });
  }
  res.json({ guests: searchGuests(q) });
}
