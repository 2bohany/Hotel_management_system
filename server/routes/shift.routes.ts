/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { openShift, closeShift } from '../controllers/shift.controller';

const router = Router();
router.post('/shifts/open', openShift);
router.post('/shifts/close', closeShift);

export default router;
