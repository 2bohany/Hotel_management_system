/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Room, Booking, RoomType } from '../../src/types';
import { getAllRooms, insertRoom } from '../models/room.model';
import { insertBooking } from '../models/booking.model';
import { insertInvoice } from '../models/invoice.model';
import { insertShift } from '../models/shift.model';
import { insertWithdrawal } from '../models/withdrawal.model';
import { getDb } from './connection';

function buildDefaultRooms(): Room[] {
  const rooms: Room[] = [];
  for (let r = 701; r <= 749; r++) {
    if (r === 713 || r === 725) continue;

    let type: RoomType = 'single';
    let capacity = 1;
    let price_full_daily = 300;
    let price_full_corporate = 250;
    let price_full_monthly = 200;
    let price_bed_daily = 0;
    let price_bed_corporate = 0;
    let price_bed_monthly = 0;

    if (r >= 701 && r <= 710) {
      type = 'single';
      capacity = 1;
      price_full_daily = 350;
      price_full_corporate = 300;
      price_full_monthly = 250;
    } else if (r >= 711 && r <= 728) {
      type = 'double';
      capacity = 2;
      price_full_daily = 600;
      price_full_corporate = 500;
      price_full_monthly = 400;
      price_bed_daily = 320;
      price_bed_corporate = 270;
      price_bed_monthly = 220;
    } else if (r >= 729 && r <= 742) {
      type = 'triple';
      capacity = 3;
      price_full_daily = 800;
      price_full_corporate = 700;
      price_full_monthly = 550;
      price_bed_daily = 280;
      price_bed_corporate = 240;
      price_bed_monthly = 200;
    } else if (r >= 743 && r <= 749) {
      type = 'suite';
      capacity = 4;
      price_full_daily = 1400;
      price_full_corporate = 1200;
      price_full_monthly = 950;
      price_bed_daily = 380;
      price_bed_corporate = 320;
      price_bed_monthly = 260;
    }

    rooms.push({
      id: r,
      floor: 7,
      type,
      capacity,
      price_full_daily,
      price_full_corporate,
      price_full_monthly,
      price_bed_daily,
      price_bed_corporate,
      price_bed_monthly,
    });
  }
  return rooms;
}

function seedDemoData() {
  const db = getDb();
  const rooms = buildDefaultRooms();
  const insertMany = db.transaction((rs: Room[]) => {
    for (const room of rs) insertRoom(room);
  });
  insertMany(rooms);

  const demoBookings: Booking[] = [
    {
      id: "B-101",
      roomId: 711,
      bookingType: 'shared_bed',
      bedIndex: 0,
      guest: {
        id: "29905151234567",
        fullName: "محمود أحمد حسن السيد",
        nationalId: "29905151234567",
        phone: "01012345678",
        dob: "1999-05-15",
        gender: "male",
        nationality: "مصري",
        profession: "مهندس برمجيات",
        governorate: "القاهرة",
        address: "مدينة نصر، القاهرة"
      },
      checkInDate: "2026-06-12",
      checkOutDate: "2026-06-18",
      rateType: "daily",
      rateValue: 320,
      totalAmount: 1920,
      status: "checked_in",
      createdAt: "2026-06-12T14:30:00Z",
      cancelledAt: null
    },
    {
      id: "B-102",
      roomId: 702,
      bookingType: 'full_room',
      bedIndex: null,
      guest: {
        id: "28508209876543",
        fullName: "منى عبد الرحمن السيد على",
        nationalId: "28508209876543",
        phone: "01287654321",
        dob: "1985-08-20",
        gender: "female",
        nationality: "مصرية",
        profession: "طبيبة أطفال",
        governorate: "الإسكندرية",
        address: "سموحة، الإسكندرية"
      },
      checkInDate: "2026-06-14",
      checkOutDate: "2026-06-16",
      rateType: "corporate",
      rateValue: 300,
      totalAmount: 600,
      status: "checked_in",
      createdAt: "2026-06-14T15:10:00Z",
      cancelledAt: null
    },
    {
      id: "B-103",
      roomId: 745,
      bookingType: 'full_room',
      bedIndex: null,
      guest: {
        id: "29402101212121",
        fullName: "خالد محمد عبد الله الزهراني",
        nationalId: "29402101212121",
        phone: "01123234545",
        dob: "1994-02-10",
        gender: "male",
        nationality: "سعودي",
        profession: "مستشار أعمال",
        governorate: "خارج مصر",
        address: "الرياض، المملكة العربية السعودية"
      },
      checkInDate: "2026-06-10",
      checkOutDate: "2026-06-20",
      rateType: "custom_room",
      rateValue: 1300,
      totalAmount: 13000,
      status: "checked_in",
      createdAt: "2026-06-10T12:00:00Z",
      cancelledAt: null
    },
    {
      id: "B-104",
      roomId: 708,
      bookingType: 'full_room',
      bedIndex: null,
      guest: {
        id: "30104251678234",
        fullName: "عمر شريف عبد اللطيف خليل",
        nationalId: "30104251678234",
        phone: "01099887766",
        dob: "2001-04-25",
        gender: "male",
        nationality: "مصري",
        profession: "طالب جامعي",
        governorate: "الجيزة",
        address: "الدقي، الجيزة"
      },
      checkInDate: "2026-06-16",
      checkOutDate: "2026-06-19",
      rateType: "daily",
      rateValue: 350,
      totalAmount: 1050,
      status: "reserved",
      createdAt: "2026-06-14T18:00:00Z",
      cancelledAt: null
    }
  ];
  for (const booking of demoBookings) insertBooking(booking);

  insertInvoice({
    id: "INV-500",
    bookingId: "B-99",
    guestName: "أحمد ياسين زكريا",
    nationalId: "29011120198765",
    roomId: 703,
    bookingType: "full_room",
    bedIndex: null,
    checkInDate: "2026-06-12",
    checkOutDate: "2026-06-14",
    paymentMethod: "instapay",
    amount: 700,
    createdAt: "2026-06-14T11:30:00Z"
  });

  insertShift({
    id: "SHIFT-2026-06-15",
    startTime: "2026-06-15T08:00:00Z",
    endTime: null,
    openingBalance: 5000,
    withdrawals: 150,
    paymentsReceived: 0,
    expectedCash: 4850,
    closedCash: null,
    difference: null,
    status: "open"
  });

  insertWithdrawal({
    id: "W-500",
    shiftId: "SHIFT-2026-06-15",
    amount: 150,
    reason: "شراء مستلزمات نظافة وضيافة للمكاتب",
    createdAt: "2026-06-15T09:15:00Z"
  });
}

// Populates demo rooms/bookings/invoices/shift/withdrawal data the first time
// the database is created (detected by an empty rooms table).
export function seedIfEmpty() {
  if (getAllRooms().length === 0) {
    seedDemoData();
  }
}
