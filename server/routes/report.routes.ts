/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { getReportHandler } from '../controllers/report.controller';

const router = Router();
router.get('/reports', getReportHandler);

export default router;
