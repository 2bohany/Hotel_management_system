/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { getData } from '../controllers/data.controller';

const router = Router();
router.get('/data', getData);

export default router;
