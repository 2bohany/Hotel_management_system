/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { createBooking, checkoutBooking, cancelBooking } from '../controllers/booking.controller';

const router = Router();
router.post('/bookings/create', createBooking);
router.post('/bookings/checkout', checkoutBooking);
router.post('/bookings/cancel', cancelBooking);

export default router;
