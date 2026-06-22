/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { createWithdrawal } from '../controllers/withdrawal.controller';

const router = Router();
router.post('/withdrawals', createWithdrawal);

export default router;
