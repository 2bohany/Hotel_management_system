/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getInvoicesInPeriod } from './invoice.model';
import { getWithdrawalsInPeriod } from './withdrawal.model';
import { countBookingsInPeriod, getCancelledBookingsInPeriod } from './booking.model';

// periodPrefix is "YYYY-MM-DD" for a daily report or "YYYY-MM" for a monthly report;
// rows are matched by comparing created_at against that prefix length.
export function getReport(periodPrefix: string) {
  const invoices = getInvoicesInPeriod(periodPrefix);
  const withdrawals = getWithdrawalsInPeriod(periodPrefix);
  const newBookingsCount = countBookingsInPeriod(periodPrefix);
  const cancelledBookings = getCancelledBookingsInPeriod(periodPrefix);

  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalWithdrawals = withdrawals.reduce((sum, w) => sum + w.amount, 0);

  const byPaymentMethod = {
    cash: invoices.filter(inv => inv.paymentMethod === 'cash').reduce((s, inv) => s + inv.amount, 0),
    instapay: invoices.filter(inv => inv.paymentMethod === 'instapay').reduce((s, inv) => s + inv.amount, 0),
    wallet: invoices.filter(inv => inv.paymentMethod === 'wallet').reduce((s, inv) => s + inv.amount, 0),
  };

  return {
    invoices,
    withdrawals,
    newBookingsCount,
    cancelledBookings,
    cancelledCount: cancelledBookings.length,
    totalRevenue,
    totalWithdrawals,
    netCash: totalRevenue - totalWithdrawals,
    byPaymentMethod,
  };
}
