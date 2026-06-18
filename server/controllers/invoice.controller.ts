/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from 'express';
import * as invoiceModel from '../models/invoice.model';

export function deleteInvoice(req: Request, res: Response) {
  const { invoiceId } = req.body;

  if (!invoiceId) {
    return res.status(400).json({ error: "يرجى تحديد الفاتورة المطلوب حذفها." });
  }

  const invoice = invoiceModel.getInvoiceById(invoiceId);
  if (!invoice) {
    return res.status(404).json({ error: "الفاتورة المطلوبة غير موجودة." });
  }

  invoiceModel.deleteInvoice(invoiceId);

  res.json({ success: true });
}
