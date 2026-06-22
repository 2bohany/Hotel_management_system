/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from 'express';
import { Booking, Guest, Invoice } from '../../src/types';
import * as roomModel from '../models/room.model';
import * as bookingModel from '../models/booking.model';
import * as invoiceModel from '../models/invoice.model';
import * as shiftModel from '../models/shift.model';

// Check booking availability (with bed precision)
// Handlers for bed conflict and room blocks.
function isAvailable(
  roomId: number,
  bookingType: 'full_room' | 'shared_bed',
  bedIndex: number | null,
  checkInStr: string,
  checkOutStr: string,
  excludeBookingId: string | null = null
): { available: boolean; reason: string } {
  const checkIn = new Date(checkInStr);
  const checkOut = new Date(checkOutStr);

  if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
    return { available: false, reason: "تواريخ الإقامة غير صالحة" };
  }
  if (checkIn >= checkOut) {
    return { available: false, reason: "تاريخ الخروج يجب أن يكون بعد تاريخ الدخول" };
  }

  const room = roomModel.getRoom(roomId);
  if (!room) {
    return { available: false, reason: "الغرفة غير موجودة" };
  }

  // Filter overlapping active/reserved bookings
  const overlaps = bookingModel.getOverlappingBookings(roomId, excludeBookingId).filter(b => {
    const bIn = new Date(b.checkInDate);
    const bOut = new Date(b.checkOutDate);
    // Overlap math: S1 < E2 and E1 > S2
    return checkIn < bOut && checkOut > bIn;
  });

  // If there are overlap bookings
  if (overlaps.length > 0) {
    // If we're reserving the WHOLE room
    if (bookingType === 'full_room') {
      return {
        available: false,
        reason: `الغرفة محجوزة بالفعل أو مشغولة جزئياً في هذه الفترة بفترة متداخلة.`
      };
    }

    // If we're reserving a SHARED BED
    // Are there any Full Room bookings? If yes, it blocks all beds
    const fullRoomBlocks = overlaps.filter(b => b.bookingType === 'full_room');
    if (fullRoomBlocks.length > 0) {
      return {
        available: false,
        reason: "الغرفة محجوزة بالكامل كمجموعة موحدة خلال هذه التواريخ."
      };
    }

    // If we're reserving a specific bedIndex
    if (bedIndex === null || bedIndex < 0 || bedIndex >= room.capacity) {
      return { available: false, reason: "رقم السرير المدخل غير متاح أو خارج السعة الاستيعابية." };
    }

    // Is that specific bedIndex occupied?
    const bedOccupants = overlaps.filter(b => b.bookingType === 'shared_bed' && b.bedIndex === bedIndex);
    if (bedOccupants.length > 0) {
      return {
        available: false,
        reason: `السرير رقم ${bedIndex + 1} مشغول بالفعل خلال هذه الفترة.`
      };
    }
  }

  return { available: true, reason: "" };
}

// Helper to calculate total amount
function calculateTotalCost(days: number, rateValue: number): number {
  return Math.max(1, days) * rateValue;
}

// Create booking
export function createBooking(req: Request, res: Response) {
  const {
    roomId,
    bookingType,
    bedIndex,
    guest,
    checkInDate,
    checkOutDate,
    rateType,
    rateValue
  } = req.body;

  // Validations
  if (!roomId || !bookingType || !guest || !checkInDate || !checkOutDate || !rateType) {
    return res.status(400).json({ error: "جميع الحقول الأساسية مطلوبة لإتمام الحجز." });
  }

  // Guest details verification
  const g: Guest = guest;
  if (!g.fullName || g.fullName.trim().split(' ').length < 2) {
    return res.status(400).json({ error: "يرجى إدخال الاسم ثنائي أو ثلاثي على الأقل بشكل واضح." });
  }

  if (!g.nationalId || !/^\d{14}$/.test(g.nationalId.trim())) {
    return res.status(400).json({ error: "رقم البطاقة القومي يجب أن يتكون من 14 رقماً صحيحاً." });
  }

  if (!g.phone || g.phone.trim().length < 10) {
    return res.status(400).json({ error: "رقم الهاتف غير صالح." });
  }

  const room = roomModel.getRoom(Number(roomId));
  if (!room) {
    return res.status(404).json({ error: "الغرفة المحددة غير صالحة." });
  }

  // Set default bed index for Single rooms or Full Booking
  let resolvedBedIndex = bedIndex;
  if (room.type === 'single' || bookingType === 'full_room') {
    resolvedBedIndex = null;
  }

  // Check availability
  const check = isAvailable(room.id, bookingType, resolvedBedIndex, checkInDate, checkOutDate);
  if (!check.available) {
    return res.status(400).json({ error: check.reason });
  }

  // Check shift is open!
  const activeShift = shiftModel.getActiveShift();
  if (!activeShift) {
    return res.status(400).json({ error: "عذراً! لا يمكن إجراء حجز لعدم وجود وردية عمل مفتوحة حالياً. يرجى فتح وردية عمل أولاً." });
  }

  // Auto calculate total
  const inDate = new Date(checkInDate);
  const outDate = new Date(checkOutDate);
  const diffTime = Math.abs(outDate.getTime() - inDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const finalRate = Number(rateValue);

  const totalAmount = calculateTotalCost(diffDays, finalRate);

  // Determine status (if check-in is today, check-in, otherwise reserved)
  const todayStr = new Date().toISOString().split('T')[0];
  const bookingStatus = checkInDate <= todayStr ? 'checked_in' : 'reserved';

  const newBooking: Booking = {
    id: `B-${Date.now()}`,
    roomId: room.id,
    bookingType,
    bedIndex: resolvedBedIndex !== null ? Number(resolvedBedIndex) : null,
    guest: {
      id: g.nationalId.trim(),
      fullName: g.fullName.trim(),
      nationalId: g.nationalId.trim(),
      phone: g.phone.trim(),
      dob: g.dob,
      gender: g.gender,
      nationality: g.nationality || "مصري",
      profession: g.profession || "أعمال حرة",
      governorate: g.governorate || "القاهرة",
      address: g.address || ""
    },
    checkInDate,
    checkOutDate,
    rateType,
    rateValue: finalRate,
    totalAmount,
    status: bookingStatus,
    createdAt: new Date().toISOString(),
    cancelledAt: null
  };

  bookingModel.insertBooking(newBooking);

  res.status(201).json({ success: true, booking: newBooking });
}

// Checkout booking and issue separate invoice
export function checkoutBooking(req: Request, res: Response) {
  const { bookingId, paymentMethod } = req.body;

  if (!bookingId || !paymentMethod) {
    return res.status(400).json({ error: "معرف الحجز وطريقة الدفع مطلوبان لإنهاء المعاملة." });
  }

  const booking = bookingModel.getBooking(bookingId);
  if (!booking) {
    return res.status(404).json({ error: "لم يتم العثور على حجز تطابق هذا المعرف." });
  }

  if (booking.status === 'checked_out') {
    return res.status(400).json({ error: "تم تسجيل الخروج وتصفية الفاتورة مسبقاً لهذا الحجز." });
  }

  // Active shift context
  const activeShift = shiftModel.getActiveShift();
  if (!activeShift) {
    return res.status(400).json({ error: "لا توجد وردية عمل نشطة لتسجيل حركة المعاملة المالية. يرجى فتح وردية." });
  }

  // Update status to checked_out
  bookingModel.setBookingStatus(booking.id, 'checked_out');
  booking.status = 'checked_out';

  // Generate individual invoice
  const newInvoice: Invoice = {
    id: `INV-${Date.now()}`,
    bookingId: booking.id,
    guestName: booking.guest.fullName,
    nationalId: booking.guest.nationalId,
    roomId: booking.roomId,
    bookingType: booking.bookingType,
    bedIndex: booking.bedIndex,
    checkInDate: booking.checkInDate,
    checkOutDate: booking.checkOutDate,
    paymentMethod,
    amount: booking.totalAmount,
    createdAt: new Date().toISOString()
  };

  invoiceModel.insertInvoice(newInvoice);

  // Update shift figures (payments are tracked across all methods for total reporting)
  shiftModel.recordPaymentOnShift(activeShift.id, booking.totalAmount);

  res.json({ success: true, invoice: newInvoice, booking });
}

// Cancel a reservation with no payment involved (e.g. guest didn't like the room).
// The booking is kept with status 'cancelled' (rather than deleted) so it still
// shows up in reports, while no longer blocking the room/bed for new bookings.
export function cancelBooking(req: Request, res: Response) {
  const { bookingId } = req.body;

  const booking = bookingModel.getBooking(bookingId);
  if (!booking) {
    return res.status(404).json({ error: "الحجز غير موجود." });
  }

  // Only allow canceling unpaid upcoming/active bookings
  if (booking.status === 'checked_out') {
    return res.status(400).json({ error: "لا يمكن حذف أو إلغاء حجز مكتمل تمت تسوية حسابه وإصدار فاتورته." });
  }
  if (booking.status === 'cancelled') {
    return res.status(400).json({ error: "هذا الحجز ملغى بالفعل." });
  }

  const cancelledAt = new Date().toISOString();
  bookingModel.cancelBookingRecord(bookingId, cancelledAt);
  booking.status = 'cancelled';
  booking.cancelledAt = cancelledAt;

  res.json({ success: true, booking });
}
