/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { createRoom, updateRoom, deleteRoom } from '../controllers/room.controller';

const router = Router();
router.post('/rooms/create', createRoom);
router.post('/rooms/update', updateRoom);
router.post('/rooms/delete', deleteRoom);

export default router;
