/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { HMSData, Room, Booking, Invoice, Shift, Withdrawal, Guest, RateType, RoomType } from './src/types';

const app = express();
const PORT = 3000;
const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'hms.json');

app.use(express.json());

// Initialize database
function initializeDatabase(): HMSData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  // Generate 47 Rooms on 7th floor: 701 to 749, skipping 713 and 725
  const rooms: Room[] = [];
  for (let r = 701; r <= 749; r++) {
    if (r === 713 || r === 725) {
      continue;
    }

    let type: RoomType = 'single';
    let capacity = 1;
    let price_full_daily = 300;
    let price_full_corporate = 250;
    let price_full_monthly = 200;
    let price_bed_daily = 0;
    let price_bed_corporate = 0;
    let price_bed_monthly = 0;

    // Distribute rooms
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

  const defaultData: HMSData = {
    rooms,
    bookings: [
      // Preseed some realistic data for 2026-06-15 to show orange/red states immediately
      {
        id: "B-101",
        roomId: 711, // Double room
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
        createdAt: "2026-06-12T14:30:00Z"
      },
      {
        id: "B-102",
        roomId: 702, // Single room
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
        createdAt: "2026-06-14T15:10:00Z"
      },
      {
        id: "B-103",
        roomId: 745, // Suite (Full occupancy)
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
        createdAt: "2026-06-10T12:00:00Z"
      },
      {
        id: "B-104",
        roomId: 708, // Reserved upcoming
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
        createdAt: "2026-06-14T18:00:00Z"
      }
    ],
    invoices: [
      {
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
      }
    ],
    shifts: [
      {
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
      }
    ],
    withdrawals: [
      {
        id: "W-500",
        shiftId: "SHIFT-2026-06-15",
        amount: 150,
        reason: "شراء مستلزمات نظافة وضيافة للمكاتب",
        createdAt: "2026-06-15T09:15:00Z"
      }
    ]
  };

  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
    return defaultData;
  } catch (err) {
    console.error("Failed to write initial DB file:", err);
    return defaultData;
  }
}

function loadData(): HMSData {
  if (!fs.existsSync(DATA_FILE)) {
    return initializeDatabase();
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error("DB Corrupted, reloading defaults:", err);
    return initializeDatabase();
  }
}

function saveData(data: HMSData) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error("Failed to save data:", err);
  }
}

// Check booking availability (with bed precision)
// Handlers for bed conflict and room blocks.
function isAvailable(
  data: HMSData,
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

  const room = data.rooms.find(r => r.id === roomId);
  if (!room) {
    return { available: false, reason: "الغرفة غير موجودة" };
  }

  // Filter overlapping active/reserved bookings
  const overlaps = data.bookings.filter(b => {
    if (b.status === 'checked_out') return false;
    if (b.roomId !== roomId) return false;
    if (excludeBookingId && b.id === excludeBookingId) return false;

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

// API Routes

// Load full state
app.get('/api/hms/data', (req, res) => {
  const data = loadData();
  res.json(data);
});

// Create booking
app.post('/api/hms/bookings/create', (req, res) => {
  const data = loadData();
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

  const room = data.rooms.find(r => r.id === Number(roomId));
  if (!room) {
    return res.status(404).json({ error: "الغرفة المحددة غير صالحة." });
  }

  // Set default bed index for Single rooms or Full Booking
  let resolvedBedIndex = bedIndex;
  if (room.type === 'single' || bookingType === 'full_room') {
    resolvedBedIndex = null;
  }

  // Check availability
  const check = isAvailable(data, room.id, bookingType, resolvedBedIndex, checkInDate, checkOutDate);
  if (!check.available) {
    return res.status(400).json({ error: check.reason });
  }

  // Check shift is open!
  const activeShift = data.shifts.find(s => s.status === 'open');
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
    createdAt: new Date().toISOString()
  };

  data.bookings.push(newBooking);
  saveData(data);

  res.status(201).json({ success: true, booking: newBooking });
});

// Checkout booking and issue separate invoice
app.post('/api/hms/bookings/checkout', (req, res) => {
  const data = loadData();
  const { bookingId, paymentMethod } = req.body;

  if (!bookingId || !paymentMethod) {
    return res.status(400).json({ error: "معرف الحجز وطريقة الدفع مطلوبان لإنهاء المعاملة." });
  }

  const bookingIndex = data.bookings.findIndex(b => b.id === bookingId);
  if (bookingIndex === -1) {
    return res.status(404).json({ error: "لم يتم العثور على حجز تطابق هذا المعرف." });
  }

  const booking = data.bookings[bookingIndex];
  if (booking.status === 'checked_out') {
    return res.status(400).json({ error: "تم تسجيل الخروج وتصفية الفاتورة مسبقاً لهذا الحجز." });
  }

  // Active shift context
  const activeShift = data.shifts.find(s => s.status === 'open');
  if (!activeShift) {
    return res.status(400).json({ error: "لا توجد وردية عمل نشطة لتسجيل حركة المعاملة المالية. يرجى فتح وردية." });
  }

  // Update status to checked_out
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

  data.invoices.push(newInvoice);

  // Update shift figures if paymentMethod is cash (direct drawer amount)
  // Shift paymentsReceived are updated across all methods for total reporting, but cash affects drawer balance
  activeShift.paymentsReceived += booking.totalAmount;
  activeShift.expectedCash = activeShift.openingBalance + activeShift.paymentsReceived - activeShift.withdrawals;

  saveData(data);
  res.json({ success: true, invoice: newInvoice, booking });
});

// Open financial shift
app.post('/api/hms/shifts/open', (req, res) => {
  const data = loadData();
  const { openingBalance } = req.body;

  const currentActive = data.shifts.find(s => s.status === 'open');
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

  data.shifts.push(newShift);
  saveData(data);

  res.status(201).json({ success: true, shift: newShift });
});

// Close financial shift
app.post('/api/hms/shifts/close', (req, res) => {
  const data = loadData();
  const { closedCash } = req.body;

  const activeShiftIndex = data.shifts.findIndex(s => s.status === 'open');
  if (activeShiftIndex === -1) {
    return res.status(400).json({ error: "لا يوجد وردية عمل مفتوحة حالياً لإجراء عملية الإغلاق." });
  }

  const activeShift = data.shifts[activeShiftIndex];
  const actualAmount = Number(closedCash) || 0;
  
  activeShift.closedCash = actualAmount;
  activeShift.difference = actualAmount - activeShift.expectedCash;
  activeShift.endTime = new Date().toISOString();
  activeShift.status = 'closed';

  saveData(data);
  res.json({ success: true, shift: activeShift });
});

// Add withdrawal expense
app.post('/api/hms/withdrawals', (req, res) => {
  const data = loadData();
  const { amount, reason } = req.body;

  if (!amount || !reason) {
    return res.status(400).json({ error: "يرجى تحديد تفاصيل المبلغ وسبب الصرف (المسحوبات)." });
  }

  const activeShiftIndex = data.shifts.findIndex(s => s.status === 'open');
  if (activeShiftIndex === -1) {
    return res.status(400).json({ error: "لا يمكن تسجيل مسحوبات مالية بدون وجود وردية عمل مفتوحة حالياً." });
  }

  const activeShift = data.shifts[activeShiftIndex];
  const cost = Number(amount);

  const newWithdrawal: Withdrawal = {
    id: `W-${Date.now()}`,
    shiftId: activeShift.id,
    amount: cost,
    reason,
    createdAt: new Date().toISOString()
  };

  data.withdrawals.push(newWithdrawal);

  // Update shift deductions
  activeShift.withdrawals += cost;
  activeShift.expectedCash = activeShift.openingBalance + activeShift.paymentsReceived - activeShift.withdrawals;

  saveData(data);
  res.status(201).json({ success: true, withdrawal: newWithdrawal });
});

// Clean up or delete booking (Only for simulation/receptionists mistakes)
app.post('/api/hms/bookings/cancel', (req, res) => {
  const data = loadData();
  const { bookingId } = req.body;

  const bIdx = data.bookings.findIndex(b => b.id === bookingId);
  if (bIdx === -1) {
    return res.status(404).json({ error: "الحجز غير موجود." });
  }

  // Only allow canceling unpaid upcoming/active bookings
  const booking = data.bookings[bIdx];
  if (booking.status === 'checked_out') {
    return res.status(400).json({ error: "لا يمكن حذف أو إلغاء حجز مكتمل تمت تسوية حسابه وإصدار فاتورته." });
  }

  data.bookings.splice(bIdx, 1);
  saveData(data);

  res.json({ success: true });
});


// Serve static Vite bundle in production, raw Vite in dev
async function run() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`HMS Server booting at http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
  });
}

run().catch(err => {
  console.error("Error launching Express HMS app:", err);
});
