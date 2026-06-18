/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from 'express';
import { getFullData } from '../models/data.model';

export function getData(req: Request, res: Response) {
  res.json(getFullData());
}
