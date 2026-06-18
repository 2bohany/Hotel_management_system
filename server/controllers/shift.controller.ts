/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from 'express';
import { Shift } from '../../src/types';
import * as shiftModel from '../models/shift.model';

// Open financial shift
export function openShift(req: Request, res: Response) {
  const { openingBalance } = req.body;

  const currentActive = shiftModel.getActiveShift();
  if (currentActive) {
    return res.status(400).json({ error: `الوردية (${currentActive.id}) لا تزال مفتوحة. يرجى إغلاقها أولاً قبل فتح وردية جديدة.` });
  }

  const initBalance = Number(openingBalance) || 0;
  const newShift: Shift = {
    id: `SHIFT-${new Date().toISOString().split('T')[0]}-${Date.now().toString().slice(-4)}`,
    startTime: new Date().toISOString(),
    endTime: null,
    openingBalance: initBalance,
    withdrawals: 0,
    paymentsReceived: 0,
    expectedCash: initBalance,
    closedCash: null,
    difference: null,
    status: 'open'
  };

  shiftModel.insertShift(newShift);

  res.status(201).json({ success: true, shift: newShift });
}

// Close financial shift
export function closeShift(req: Request, res: Response) {
  const { closedCash } = req.body;

  const activeShift = shiftModel.getActiveShift();
  if (!activeShift) {
    return res.status(400).json({ error: "لا يوجد وردية عمل مفتوحة حالياً لإجراء عملية الإغلاق." });
  }

  const actualAmount = Number(closedCash) || 0;
  const difference = actualAmount - activeShift.expectedCash;
  const endTime = new Date().toISOString();

  shiftModel.closeShift(activeShift.id, actualAmount, difference, endTime);

  res.json({
    success: true,
    shift: { ...activeShift, closedCash: actualAmount, difference, endTime, status: 'closed' as const }
  });
}
