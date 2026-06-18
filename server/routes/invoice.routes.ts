/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { deleteInvoice } from '../controllers/invoice.controller';

const router = Router();
router.post('/invoices/delete', deleteInvoice);

export default router;
