/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { searchGuestsHandler, listGuestsHandler, updateGuestHandler } from '../controllers/guest.controller';

const router = Router();
router.get('/guests/search', searchGuestsHandler);
router.get('/guests', listGuestsHandler);
router.put('/guests/:nationalId', updateGuestHandler);

export default router;
