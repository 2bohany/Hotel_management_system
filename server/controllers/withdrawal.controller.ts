/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from 'express';
import { Withdrawal } from '../../src/types';
import * as shiftModel from '../models/shift.model';
import * as withdrawalModel from '../models/withdrawal.model';

// Add withdrawal expense
export function createWithdrawal(req: Request, res: Response) {
  const { amount, reason } = req.body;

  if (!amount || !reason) {
    return res.status(400).json({ error: "يرجى تحديد تفاصيل المبلغ وسبب الصرف (المسحوبات)." });
  }

  const activeShift = shiftModel.getActiveShift();
  if (!activeShift) {
    return res.status(400).json({ error: "لا يمكن تسجيل مسحوبات مالية بدون وجود وردية عمل مفتوحة حالياً." });
  }

  const cost = Number(amount);

  const newWithdrawal: Withdrawal = {
    id: `W-${Date.now()}`,
    shiftId: activeShift.id,
    amount: cost,
    reason,
    createdAt: new Date().toISOString()
  };

  withdrawalModel.insertWithdrawal(newWithdrawal);
  shiftModel.recordWithdrawalOnShift(activeShift.id, cost);

  res.status(201).json({ success: true, withdrawal: newWithdrawal });
}
