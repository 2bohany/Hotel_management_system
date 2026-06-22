/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import dataRoutes from './data.routes';
import reportRoutes from './report.routes';
import guestRoutes from './guest.routes';
import bookingRoutes from './booking.routes';
import shiftRoutes from './shift.routes';
import withdrawalRoutes from './withdrawal.routes';
import roomRoutes from './room.routes';

// All routes are mounted under /api/hms by server.ts
const router = Router();

router.use(dataRoutes);
router.use(reportRoutes);
router.use(guestRoutes);
router.use(bookingRoutes);
router.use(shiftRoutes);
router.use(withdrawalRoutes);
router.use(roomRoutes);

export default router;
