/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { searchGuestsHandler } from '../controllers/guest.controller';

const router = Router();
router.get('/guests/search', searchGuestsHandler);

export default router;
