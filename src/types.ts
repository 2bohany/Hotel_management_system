/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Types of Rooms
export type RoomType = 'single' | 'double' | 'triple' | 'suite';

export interface Room {
  id: number; // 701 to 749 (excluding 2 rooms to make it 47 rooms)
  floor: number; // 7
  type: RoomType;
  capacity: number; // 1, 2, 3, 4
  price_full_daily: number; // Regular full room daily rate
  price_full_corporate: number; // Corporate full room rate
  price_full_monthly: number; // Monthly full room daily-average
  price_bed_daily: number; // Single bed rate
  price_bed_corporate: number;
  price_bed_monthly: number;
}

export interface Bed {
  id: string; // e.g., "702-0", "702-1"
  roomId: number;
  bedIndex: number; // 0, 1, 2, 3
  status: 'empty' | 'occupied' | 'reserved';
}

// Guest Information model representing detailed national registration standard
export interface Guest {
  id: string; // Generated id or National ID
  fullName: string; // الاسم الرباعي
  nationalId: string; // الرقم القومي (14 digits)
  phone: string; // رقم الهاتف
  dob: string; // تاريخ الميلاد
  gender: 'male' | 'female'; // النوع
  nationality: string; // الجنسية
  profession: string; // المهنة
  governorate: string; // المحافظة
  address: string; // العنوان التفصيلي
}

export type RateType = 'daily' | 'corporate' | 'monthly' | 'custom_room' | 'custom_bed';

export interface Booking {
  id: string; // e.g. "B-1001"
  roomId: number;
  bookingType: 'full_room' | 'shared_bed';
  bedIndex: number | null; // Null if booking full room, otherwise 0..capacity-1
  guest: Guest;
  checkInDate: string; // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  rateType: RateType;
  rateValue: number; // Price per day or bed-day
  totalAmount: number; // Automatically calculated
  status: 'checked_in' | 'reserved' | 'checked_out' | 'cancelled'; // Checked in, reserved (upcoming), checked out, cancelled (no payment)
  createdAt: string;
  cancelledAt: string | null; // Set when status is 'cancelled', otherwise null
}

export interface Invoice {
  id: string; // e.g. "INV-1001"
  bookingId: string;
  guestName: string;
  nationalId: string;
  roomId: number;
  bookingType: 'full_room' | 'shared_bed';
  bedIndex: number | null;
  checkInDate: string;
  checkOutDate: string;
  paymentMethod: 'cash' | 'instapay' | 'wallet';
  amount: number;
  createdAt: string;
}

export interface Shift {
  id: string; // e.g. "SHIFT-2026-06-15"
  startTime: string;
  endTime: string | null;
  openingBalance: number; // العهدة الافتتاحية
  withdrawals: number; // المسحوبات والمصاريف المخصومة
  paymentsReceived: number; // الأموال المحصلة من الفواتير
  expectedCash: number; // openingBalance + paymentsReceived - withdrawals
  closedCash: number | null; // المبلغ الفعلي المسلم
  difference: number | null; // closedCash - expectedCash (العجز / الزيادة)
  status: 'open' | 'closed';
}

export interface Withdrawal {
  id: string;
  shiftId: string;
  amount: number;
  reason: string;
  createdAt: string;
}

export interface HMSData {
  rooms: Room[];
  bookings: Booking[];
  invoices: Invoice[];
  shifts: Shift[];
  withdrawals: Withdrawal[];
}
