/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from 'express';
import { getReport } from '../models/report.model';

export function getReportHandler(req: Request, res: Response) {
  const mode = req.query.mode === 'monthly' ? 'monthly' : 'daily';
  const period = String(req.query.period || '');

  const isValidPeriod = mode === 'daily'
    ? /^\d{4}-\d{2}-\d{2}$/.test(period)
    : /^\d{4}-\d{2}$/.test(period);

  if (!isValidPeriod) {
    return res.status(400).json({ error: "صيغة الفترة الزمنية غير صالحة." });
  }

  res.json(getReport(period));
}
