/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HMSData } from '../../src/types';
import { getAllRooms } from './room.model';
import { getAllBookings } from './booking.model';
import { getAllInvoices } from './invoice.model';
import { getAllShifts } from './shift.model';
import { getAllWithdrawals } from './withdrawal.model';

export function getFullData(): HMSData {
  return {
    rooms: getAllRooms(),
    bookings: getAllBookings(),
    invoices: getAllInvoices(),
    shifts: getAllShifts(),
    withdrawals: getAllWithdrawals(),
  };
}
