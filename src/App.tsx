/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { CacheProvider } from '@emotion/react';
import { ThemeProvider, Grid, Card, CardActionArea, CardContent, Box, Typography, Chip } from '@mui/material';
import { rtlCache } from './rtlCache';
import { createAppTheme } from './theme';
import { 
  Building2, 
  Search, 
  Plus, 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  FileText, 
  CreditCard,
  UserCheck, 
  LogOut, 
  AlertTriangle, 
  X, 
  Check, 
  TrendingDown, 
  RefreshCw,
  ChevronRight,
  User,
  MapPin,
  Briefcase,
  Layers,
  HeartHandshake,
  Pencil,
  Trash2,
  BarChart3,
  Sun,
  Moon,
  Wallet,
  Receipt,
  Clock,
  BedDouble,
  ArrowUpRight,
  ArrowDownRight,
  History,
  DoorOpen
} from 'lucide-react';
import { Room, Booking, Invoice, Shift, Withdrawal, Guest, RateType, RoomType } from './types';
import ShiftOpenModal from './components/ShiftOpenModal';
import CloseShiftModal from './components/CloseShiftModal';
import WithdrawalModal from './components/WithdrawalModal';
import CheckoutModal from './components/CheckoutModal';
import RoomFormModal from './components/RoomFormModal';
import DeleteRoomModal from './components/DeleteRoomModal';
import InvoiceModal from './components/InvoiceModal';
import ReportsPage from './components/ReportsPage';
import GuestsPage from './components/GuestsPage';
import WithdrawalsPage from './components/WithdrawalsPage';
import DateField from './components/DateField';

// Converts Arabic-Indic (٠-٩) and Persian (۰-۹) digits to Western digits (0-9),
// so numeric fields work whether the guest types on an Arabic or Latin keyboard.
const toWesternDigits = (value: string) =>
  value.replace(/[٠-٩۰-۹]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d) >= 0 ? "٠١٢٣٤٥٦٧٨٩".indexOf(d) : "۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

export default function App() {
  // Global State
  const [data, setData] = useState<{
    rooms: Room[];
    bookings: Booking[];
    invoices: Invoice[];
    shifts: Shift[];
    withdrawals: Withdrawal[];
  }>({
    rooms: [],
    bookings: [],
    invoices: [],
    shifts: [],
    withdrawals: []
  });

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Theme (dark / light) State, persisted across sessions
  const [theme, setTheme] = useState<'dark' | 'light'>(
    () => (localStorage.getItem('hms-theme') as 'dark' | 'light') || 'dark'
  );

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
    localStorage.setItem('hms-theme', theme);
  }, [theme]);

  const muiTheme = useMemo(() => createAppTheme(theme), [theme]);

  // Navigation State — which workspace page is currently shown
  const [currentPage, setCurrentPage] = useState<'rooms' | 'cashier' | 'reports' | 'guests' | 'expenses'>('rooms');

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  // Room Management (Add / Edit / Delete) State
  const [showRoomFormModal, setShowRoomFormModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [deletingRoom, setDeletingRoom] = useState<Room | null>(null);
  const emptyRoomForm = {
    id: '',
    floor: '7',
    type: 'single' as RoomType,
    capacity: '1',
    price_full_daily: '',
    price_full_corporate: '',
    price_full_monthly: '',
    price_bed_daily: '0',
    price_bed_corporate: '0',
    price_bed_monthly: '0',
  };
  const [roomForm, setRoomForm] = useState(emptyRoomForm);

  // Shift & Financial Forms State
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [shiftOpeningBalance, setShiftOpeningBalance] = useState('5000');
  const [showCloseShiftModal, setShowCloseShiftModal] = useState(false);
  const [shiftClosingBalance, setShiftClosingBalance] = useState('');
  
  // Withdrawal Form State
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [withdrawalReason, setWithdrawalReason] = useState('');

  // New Booking State Form
  const [bookingType, setBookingType] = useState<'full_room' | 'shared_bed'>('full_room');
  const [selectedBedIndex, setSelectedBedIndex] = useState<number>(0);
  const [guestName, setGuestName] = useState('');
  const [guestNationalId, setGuestNationalId] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestDob, setGuestDob] = useState('1995-01-01');
  const [guestGender, setGuestGender] = useState<'male' | 'female'>('male');
  const [guestNationality, setGuestNationality] = useState('مصري');
  const [guestProfession, setGuestProfession] = useState('');
  const [guestGovernorate, setGuestGovernorate] = useState('القاهرة');
  const [guestAddress, setGuestAddress] = useState('');

  // Guest autocomplete suggestions (populated from previously registered guests in the database)
  const [nameSuggestions, setNameSuggestions] = useState<Guest[]>([]);
  const [showNameSuggestions, setShowNameSuggestions] = useState(false);
  const [idSuggestions, setIdSuggestions] = useState<Guest[]>([]);
  const [showIdSuggestions, setShowIdSuggestions] = useState(false);

  const [checkInDate, setCheckInDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkOutDate, setCheckOutDate] = useState('');
  const [rateType, setRateType] = useState<RateType>('daily');
  const [customRate, setCustomRate] = useState<string>('');

  // Active Checkout state
  const [checkoutBooking, setCheckoutBooking] = useState<Booking | null>(null);
  const [checkoutPaymentMethod, setCheckoutPaymentMethod] = useState<'cash' | 'instapay' | 'wallet'>('cash');
  
  // Invoice viewing modal
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);

  // Reports State (daily / monthly revenue & cash filters)
  const [reportMode, setReportMode] = useState<'daily' | 'monthly'>('daily');
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [reportMonth, setReportMonth] = useState(new Date().toISOString().slice(0, 7));
  const [reportData, setReportData] = useState<{
    invoices: Invoice[];
    withdrawals: Withdrawal[];
    newBookingsCount: number;
    cancelledBookings: Booking[];
    cancelledCount: number;
    totalRevenue: number;
    totalWithdrawals: number;
    netCash: number;
    byPaymentMethod: { cash: number; instapay: number; wallet: number };
  } | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  // Guests / visitors management State
  const [guests, setGuests] = useState<Guest[]>([]);
  const [guestsLoading, setGuestsLoading] = useState(false);

  // Load HMS comprehensive dataset
  const fetchHMSData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/hms/data');
      if (!res.ok) throw new Error("فشل تحميل البيانات من الخادم");
      const json = await res.json();
      setData(json);
      setErrorMsg(null);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("حدث عطل في الاتصال بخادم النظام. يرجى إعادة المحاولة.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHMSData();
  }, []);

  // Load every registered guest for the visitors management page
  const fetchGuests = async () => {
    try {
      setGuestsLoading(true);
      const res = await fetch('/api/hms/guests');
      if (!res.ok) throw new Error('فشل تحميل قائمة النزلاء');
      const json = await res.json();
      setGuests(json.guests || []);
    } catch (err: any) {
      console.error(err);
      triggerError('تعذر تحميل قائمة النزلاء من الخادم.');
    } finally {
      setGuestsLoading(false);
    }
  };

  // Fetch guests whenever the visitors page is opened
  useEffect(() => {
    if (currentPage === 'guests') fetchGuests();
  }, [currentPage]);

  // Persist an edited guest profile, then refresh guests + bookings so the new
  // details propagate everywhere the guest appears.
  const handleSaveGuest = async (guest: Guest) => {
    try {
      const res = await fetch(`/api/hms/guests/${encodeURIComponent(guest.nationalId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(guest),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'فشل حفظ بيانات النزيل.');
      await Promise.all([fetchGuests(), fetchHMSData()]);
      triggerSuccess('تم تحديث بيانات النزيل بنجاح في جميع السجلات.');
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  // Set default checkout values and validate types
  useEffect(() => {
    if (selectedRoom) {
      // Validate rate types automatically when room selection changes
      if (bookingType === 'shared_bed' && selectedRoom.type === 'single') {
        setBookingType('full_room');
      }
      
      // Update checkOutDate to tomorrow if empty
      if (!checkOutDate) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setCheckOutDate(tomorrow.toISOString().split('T')[0]);
      }
    }
  }, [selectedRoom, bookingType]);

  // Debounced lookup of previously registered guests as the receptionist types the name
  useEffect(() => {
    if (guestName.trim().length < 2) {
      setNameSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/hms/guests/search?q=${encodeURIComponent(guestName.trim())}`);
        const resJson = await res.json();
        setNameSuggestions(resJson.guests || []);
      } catch {
        setNameSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [guestName]);

  // Debounced lookup by national ID
  useEffect(() => {
    if (guestNationalId.trim().length < 2) {
      setIdSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/hms/guests/search?q=${encodeURIComponent(guestNationalId.trim())}`);
        const resJson = await res.json();
        setIdSuggestions(resJson.guests || []);
      } catch {
        setIdSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [guestNationalId]);

  // Fill the entire guest sub-form from a previously registered guest record
  const applyGuestSuggestion = (guest: Guest) => {
    setGuestName(guest.fullName);
    setGuestNationalId(guest.nationalId);
    setGuestPhone(guest.phone);
    setGuestDob(guest.dob);
    setGuestGender(guest.gender);
    setGuestNationality(guest.nationality);
    setGuestProfession(guest.profession);
    setGuestGovernorate(guest.governorate);
    setGuestAddress(guest.address);
    setNameSuggestions([]);
    setShowNameSuggestions(false);
    setIdSuggestions([]);
    setShowIdSuggestions(false);
  };

  const activeShift = data.shifts?.find(s => s.status === 'open') || null;

  // Transactions belonging to the currently open shift only. Invoices have no shift
  // reference, so they're matched by being created at/after the shift start; withdrawals
  // carry an explicit shiftId. When no shift is open (e.g. right after تقفيل الوردية),
  // these are empty so the cashier ledger resets — historical data stays in Reports.
  const shiftInvoices = useMemo(() => {
    if (!activeShift) return [];
    return (data.invoices || []).filter(i => i.createdAt >= activeShift.startTime);
  }, [data.invoices, activeShift]);

  const shiftWithdrawals = useMemo(() => {
    if (!activeShift) return [];
    return (data.withdrawals || []).filter(w => w.shiftId === activeShift.id);
  }, [data.withdrawals, activeShift]);

  // Unified financial ledger — merges the current shift's collected invoices (income)
  // and withdrawals (expenses) into a single chronological stream for the cashier page.
  const transactions = useMemo(() => {
    const income = shiftInvoices.map(inv => ({
      kind: 'income' as const,
      id: inv.id,
      title: inv.guestName,
      subtitle: `غرفة ${inv.roomId} • ${inv.paymentMethod === 'cash' ? 'نقدي' : inv.paymentMethod === 'instapay' ? 'إنستاباي' : 'محفظة إلكترونية'}`,
      amount: inv.amount,
      createdAt: inv.createdAt,
      invoice: inv,
    }));
    const expenses = shiftWithdrawals.map(w => ({
      kind: 'expense' as const,
      id: w.id,
      title: w.reason || 'مصروف / مسحوب نقدي',
      subtitle: 'مسحوب من الخزينة',
      amount: w.amount,
      createdAt: w.createdAt,
      invoice: null,
    }));
    return [...income, ...expenses].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [shiftInvoices, shiftWithdrawals]);

  const totalIncome = useMemo(() => shiftInvoices.reduce((s, i) => s + i.amount, 0), [shiftInvoices]);
  const totalExpenses = useMemo(() => shiftWithdrawals.reduce((s, w) => s + w.amount, 0), [shiftWithdrawals]);

  // Helpers to fetch room statuses
  const getRoomBookings = (roomId: number) => {
    return data.bookings?.filter(b => b.roomId === roomId && b.status !== 'checked_out' && b.status !== 'cancelled') || [];
  };

  const getRoomStatus = (room: Room) => {
    const activeBookings = getRoomBookings(room.id);
    if (activeBookings.length === 0) return 'empty'; // الأخضر

    // Check if there is any 'reserved' booking which hasn't checked in yet
    const hasReserved = activeBookings.some(b => b.status === 'reserved');
    const hasCheckedIn = activeBookings.some(b => b.status === 'checked_in');

    if (hasReserved && !hasCheckedIn) {
      return 'reserved'; // الأصفر
    }

    if (bookingType === 'full_room' || activeBookings.some(b => b.bookingType === 'full_room')) {
      return 'occupied'; // الأحمر
    }

    // Shared booking check
    if (activeBookings.length < room.capacity) {
      return 'partial'; // البرتقالي
    }

    return 'occupied'; // الأحمر
  };

  // Auto rate calculation
  const getSelectedRateValue = () => {
    if (!selectedRoom) return 0;
    
    if (bookingType === 'full_room') {
      if (rateType === 'daily') return selectedRoom.price_full_daily;
      if (rateType === 'corporate') return selectedRoom.price_full_corporate;
      if (rateType === 'monthly') return selectedRoom.price_full_monthly;
      return Number(customRate) || selectedRoom.price_full_daily;
    } else {
      if (rateType === 'daily') return selectedRoom.price_bed_daily;
      if (rateType === 'corporate') return selectedRoom.price_bed_corporate;
      if (rateType === 'monthly') return selectedRoom.price_bed_monthly;
      return Number(customRate) || selectedRoom.price_bed_daily;
    }
  };

  const getDurationDays = () => {
    if (!checkInDate || !checkOutDate) return 1;
    const inD = new Date(checkInDate);
    const outD = new Date(checkOutDate);
    if (isNaN(inD.getTime()) || isNaN(outD.getTime()) || inD >= outD) return 1;
    const diff = Math.abs(outD.getTime() - inD.getTime());
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const calculatedTotal = getSelectedRateValue() * getDurationDays();

  // Create Booking API handler
  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom) return;

    if (!activeShift) {
      triggerError("خطأ: يجب فتح وردية مالية نشطة في الخزينة قبل تسجيل أي حجز جديد.");
      return;
    }

    // National ID format validation
    if (!/^\d{14}$/.test(toWesternDigits(guestNationalId.trim()))) {
      triggerError("تنبيه: يجب إدخال الرقم القومي المكون من 14 رقماً بشكل دقيق.");
      return;
    }

    // Name word splitting check
    if (guestName.trim().split(' ').length < 2) {
      triggerError("يرجى كتابة الاسم ثنائي أو ثلاثي على الأقل للتحقق.");
      return;
    }

    const payload = {
      roomId: selectedRoom.id,
      bookingType,
      bedIndex: bookingType === 'shared_bed' ? selectedBedIndex : null,
      guest: {
        fullName: guestName,
        nationalId: toWesternDigits(guestNationalId.trim()),
        phone: toWesternDigits(guestPhone.trim()),
        dob: guestDob,
        gender: guestGender,
        nationality: guestNationality,
        profession: guestProfession,
        governorate: guestGovernorate,
        address: guestAddress
      },
      checkInDate,
      checkOutDate,
      rateType: rateType.startsWith('custom') ? (bookingType === 'full_room' ? 'custom_room' : 'custom_bed') : rateType,
      rateValue: getSelectedRateValue()
    };

    try {
      const res = await fetch('/api/hms/bookings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const resJson = await res.json();
      if (!res.ok) {
        throw new Error(resJson.error || "فشل تسجيل حجز جديد في النظام.");
      }

      triggerSuccess("تم تسجيل الحجز الجديد وتسكين الزائر بنجاح.");
      
      // Reset State
      setGuestName('');
      setGuestNationalId('');
      setGuestPhone('');
      setGuestProfession('');
      setGuestAddress('');
      setNameSuggestions([]);
      setIdSuggestions([]);

      // Reload Data
      fetchHMSData();
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  // Open Shift API handler
  const handleOpenShift = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hms/shifts/open', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ openingBalance: Number(shiftOpeningBalance) })
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error);
      
      triggerSuccess("تم بدء الوردية الجديدة وفتح الخزينة بنجاح.");
      setShowShiftModal(false);
      fetchHMSData();
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  // Close shift API handler
  const handleCloseShift = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hms/shifts/close', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ closedCash: Number(shiftClosingBalance) })
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error);

      triggerSuccess(`تم إغلاق الوردية المالية بنجاح وتسوية فروقات الخزنة بقيمة: ${resJson.shift.difference} ج.م`);
      setShowCloseShiftModal(false);
      setShiftClosingBalance('');
      fetchHMSData();
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  // Register Withdrawal/Expense handler
  const handleAddWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawalAmount || !withdrawalReason) {
      triggerError("يرجى ملء جميع الخانات الشاغرة.");
      return;
    }
    try {
      const res = await fetch('/api/hms/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Number(withdrawalAmount), reason: withdrawalReason })
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error);

      triggerSuccess("تم قيد المصاريف اليومية والمسحوبات وتحديث رصيد العهدة.");
      setShowWithdrawalModal(false);
      setWithdrawalAmount('');
      setWithdrawalReason('');
      fetchHMSData();
    } catch (err: any) {
      triggerError(err.message);
    }
  };

// Checkout and Invoice settlement handler
  const handleCheckout = async (bookingId: string) => {
    try {
      const res = await fetch('/api/hms/bookings/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, paymentMethod: checkoutPaymentMethod })
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error);

      triggerSuccess(`تمت تصفية الحساب بنجاح وإصدار الفاتورة الفردية بنجاح.`);
      setViewingInvoice(resJson.invoice);
      setCheckoutBooking(null);
      fetchHMSData();
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  // Cancel a reservation with no payment involved (e.g. guest didn't like the room and wants to leave)
  const handleCancelBooking = async (booking: Booking) => {
    const confirmMsg = booking.status === 'checked_in'
      ? 'هل أنت متأكد من إلغاء هذا الحجز؟ سيتم إخراج النزيل من الغرفة بدون تحصيل أي مبلغ أو إصدار فاتورة.'
      : 'هل أنت متأكد من إلغاء هذا الحجز المحجوز مسبقاً؟ لن يتم تحصيل أي مبلغ.';
    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await fetch('/api/hms/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: booking.id })
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error);

      triggerSuccess('تم إلغاء الحجز وتحرير الغرفة بدون أي تحصيل مالي.');
      fetchHMSData();
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  // Room Management handlers
  const openAddRoomModal = () => {
    setEditingRoom(null);
    setRoomForm(emptyRoomForm);
    setShowRoomFormModal(true);
  };

  const openEditRoomModal = (room: Room) => {
    setEditingRoom(room);
    setRoomForm({
      id: String(room.id),
      floor: String(room.floor),
      type: room.type,
      capacity: String(room.capacity),
      price_full_daily: String(room.price_full_daily),
      price_full_corporate: String(room.price_full_corporate),
      price_full_monthly: String(room.price_full_monthly),
      price_bed_daily: String(room.price_bed_daily),
      price_bed_corporate: String(room.price_bed_corporate),
      price_bed_monthly: String(room.price_bed_monthly),
    });
    setShowRoomFormModal(true);
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const endpoint = editingRoom ? '/api/hms/rooms/update' : '/api/hms/rooms/create';
      const body = editingRoom ? { ...roomForm, currentId: editingRoom.id } : roomForm;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error);

      triggerSuccess(editingRoom ? "تم تحديث بيانات الغرفة بنجاح." : "تمت إضافة الغرفة الجديدة بنجاح.");
      setShowRoomFormModal(false);
      setEditingRoom(null);
      await fetchHMSData();
      setSelectedRoom(resJson.room);
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  const handleDeleteRoom = async () => {
    if (!deletingRoom) return;
    try {
      const res = await fetch('/api/hms/rooms/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId: deletingRoom.id })
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error);

      triggerSuccess("تم حذف الغرفة بنجاح.");
      if (selectedRoom?.id === deletingRoom.id) setSelectedRoom(null);
      setDeletingRoom(null);
      fetchHMSData();
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  // Utility alerts triggers
  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => setErrorMsg(null), 8000);
  };

  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => setSuccessMsg(null), 8000);
  };

  // Arabic room type lookup helper
  const getRoomTypeName = (type: RoomType) => {
    switch (type) {
      case 'single': return 'غرفة فردية';
      case 'double': return 'غرفة زوجية مشتركة';
      case 'triple': return 'غرفة ثلاثية مشتركة';
      case 'suite': return 'جناح فندقي';
    }
  };

  // Derives a business-meaningful status label/color for a booking, accounting for
  // dates that have already passed (overstay, missed arrival) rather than just the raw status
  const getBookingStatusInfo = (booking: Booking) => {
    const today = toWesternDigits(new Date().toISOString().split('T')[0]);
    if (booking.status === 'reserved') {
      if (booking.checkInDate > today) {
        return { label: 'حجز قادم', className: 'bg-sky-500/15 text-sky-400 border-sky-500/10' };
      }
      return { label: 'تأخر في تسجيل الوصول', className: 'bg-rose-500/15 text-rose-400 border-rose-500/10' };
    }
    if (booking.status === 'checked_in') {
      if (booking.checkOutDate < today) {
        return { label: 'تجاوز موعد المغادرة', className: 'bg-rose-500/15 text-rose-400 border-rose-500/10' };
      }
      if (booking.checkOutDate === today) {
        return { label: 'يغادر اليوم', className: 'bg-amber-500/15 text-amber-400 border-amber-500/10' };
      }
      return { label: 'مقيم بالداخل', className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/10' };
    }
    return { label: 'محجوز مؤقت', className: 'bg-amber-500/15 text-amber-400 border-amber-500/10' };
  };

  // Global search filtering mechanism
  const getFilteredBookings = () => {
    if (!searchQuery.trim()) return [];
    const query = toWesternDigits(searchQuery.toLowerCase().trim());
    return data.bookings?.filter(b =>
      b.status !== 'checked_out' && b.status !== 'cancelled' && (
        b.guest.fullName.toLowerCase().includes(query) ||
        b.guest.phone.includes(query) ||
        b.guest.nationalId.includes(query) ||
        b.roomId.toString().includes(query)
      )
    ) || [];
  };

  const activeFilteredResult = getFilteredBookings();

  // Fetch the daily/monthly report from the backend whenever the reports page is open and the period changes
  useEffect(() => {
    if (currentPage !== 'reports') return;
    const period = reportMode === 'daily' ? reportDate : reportMonth;
    if (!period) return;

    let cancelled = false;
    setReportLoading(true);
    setReportError(null);
    fetch(`/api/hms/reports?mode=${reportMode}&period=${period}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "فشل تحميل التقرير من الخادم.");
        if (!cancelled) setReportData(json);
      })
      .catch((err: any) => {
        if (!cancelled) setReportError(err.message);
      })
      .finally(() => {
        if (!cancelled) setReportLoading(false);
      });

    return () => { cancelled = true; };
  }, [currentPage, reportMode, reportDate, reportMonth]);

  // Print Invoice utility
  const handlePrint = (invoiceId: string) => {
    window.print();
  };

  return (
    <CacheProvider value={rtlCache}>
    <ThemeProvider theme={muiTheme}>
    <div dir="rtl" className="flex flex-col h-screen w-full bg-[var(--app-bg)] text-[var(--text-strong)] font-sans overflow-hidden select-none">

      {/* Dynamic Alert Overlays */}
      {errorMsg && (
        <div className="bg-rose-900/95 text-rose-100 px-6 py-3 border-b border-rose-500 flex items-center justify-between text-xs font-bold z-[60] animate-pulse sticky top-0">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="hover:text-[var(--text-strong)] p-1">
            <X className="w-4.5 h-4.5" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-900/95 text-emerald-100 px-6 py-3 border-b border-emerald-500 flex items-center justify-between text-xs font-bold z-[60] sticky top-0">
          <div className="flex items-center gap-2">
            <Check className="w-4.5 h-4.5 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="hover:text-[var(--text-strong)] p-1">
            <X className="w-4.5 h-4.5" />
          </button>
        </div>
      )}

      {/* Main HMS System Header */}
      <header className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 sm:py-5 bg-[var(--surface)] border-b border-[var(--border-subtle)] shadow-2xl z-30">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-12 h-12 bg-indigo-600 flex items-center justify-center rounded-lg font-extrabold text-white text-xl tracking-wider shadow-md">
            نزيل
          </div>
          <div>
            <h1 className="text-base font-black tracking-wide text-[var(--text-strong)] uppercase">
              نظام إدارة الفنادق والسكن المشترك HMS
            </h1>
            <p className="text-[11px] text-zinc-500 uppercase tracking-widest font-mono">نزيل - إصدار الجيل الثاني | طابق 7</p>
          </div>
        </div>

        {/* Global Search Bar input */}
        <div className="flex-1 max-w-xl mx-4 sm:mx-8 lg:mx-14">
          <div className="relative flex items-center text-[var(--text-faint)]">
            <Search className="absolute right-4 w-4.5 h-4.5 text-zinc-500 pointer-events-none" />
            <input
              type="text"
              placeholder="البحث السريع بنظام البحث الشامل (الاسم الرباعي، رقم الهاتف، الرقم القومي، رقم الغرفة)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[var(--surface-alt)] border border-[var(--border)]/80 rounded px-11 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-[var(--text-strong)] placeholder-zinc-500 transition-all font-sans"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute left-3.5 p-1 hover:text-[var(--text-strong)] text-zinc-500"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Shift Details and Cabinet Cash status */}
        <div className="flex items-center gap-3 sm:gap-5 lg:gap-7 text-xs font-medium">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title={theme === 'dark' ? 'تفعيل المظهر الفاتح' : 'تفعيل المظهر الداكن'}
            className="bg-[var(--surface-raised)] border border-[var(--border)] hover:bg-[var(--border)] transition p-2 rounded-lg text-[var(--text-strong)] flex items-center justify-center"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          </button>

          <div className="flex flex-col items-end">
            <span className="text-zinc-500 text-[11px] uppercase">وردية العمل المفتوحة</span>
            {activeShift ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1.5 text-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                نشطة من {new Date(activeShift.startTime).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
              </span>
            ) : (
              <span className="text-rose-400 font-bold flex items-center gap-1.5 text-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                الوردية مغلقة حالياً
              </span>
            )}
          </div>

          <div className="h-10 w-[1px] bg-[var(--border)]"></div>

          <div className="flex flex-col items-end font-mono">
            <span className="text-zinc-500 text-[11px] uppercase">رصيد أدراج الخزنة</span>
            {activeShift ? (
              <span className="text-emerald-400 font-black text-sm">
                {activeShift.expectedCash.toLocaleString('ar-EG', { minimumFractionDigits: 2 })} ج.م
              </span>
            ) : (
              <span className="text-[var(--text-faint)] font-bold">--- ج.م</span>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Workspace Layout */}
      <main className="flex-1 flex overflow-hidden">

        {/* Professional navigation sidebar (right side in RTL) */}
        <aside className="w-16 lg:w-60 shrink-0 bg-[var(--surface)] border-l border-[var(--border-subtle)] flex flex-col z-20">
          <div className="hidden lg:block px-4 pt-4 pb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">القائمة الرئيسية</span>
          </div>
          <nav className="flex-1 p-2 lg:p-3 space-y-1.5">
            {([
              { key: 'rooms', label: 'مخطط الغرف', desc: 'إدارة الإشغال والحجوزات', icon: Building2 },
              { key: 'guests', label: 'إدارة النزلاء', desc: 'بيانات الزوار وتعديلها', icon: Users },
              { key: 'cashier', label: 'إدارة وردية الخزينة', desc: 'الخزينة والحركات المالية', icon: DollarSign },
              { key: 'expenses', label: 'المسحوبات والمصروفات', desc: 'سجل المصروفات النقدية', icon: TrendingDown },
            ] as const).map(item => {
              const active = currentPage === item.key;
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  onClick={() => setCurrentPage(item.key)}
                  title={item.label}
                  className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30' : 'text-[var(--text-faint)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-strong)]'}`}
                >
                  {active && <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-7 bg-white/90 rounded-l hidden lg:block"></span>}
                  <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-white' : 'text-indigo-400'}`} />
                  <div className="hidden lg:block text-right min-w-0">
                    <div className="text-xs font-black truncate">{item.label}</div>
                    <div className={`text-[10px] truncate ${active ? 'text-indigo-200' : 'text-zinc-500'}`}>{item.desc}</div>
                  </div>
                </button>
              );
            })}

            {/* Reports page */}
            <button
              onClick={() => setCurrentPage('reports')}
              title="التقارير"
              className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${currentPage === 'reports' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30' : 'text-[var(--text-faint)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-strong)]'}`}
            >
              {currentPage === 'reports' && <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-7 bg-white/90 rounded-l hidden lg:block"></span>}
              <BarChart3 className={`w-5 h-5 shrink-0 ${currentPage === 'reports' ? 'text-white' : 'text-indigo-400'}`} />
              <div className="hidden lg:block text-right min-w-0">
                <div className="text-xs font-black truncate">التقارير</div>
                <div className={`text-[10px] truncate ${currentPage === 'reports' ? 'text-indigo-200' : 'text-zinc-500'}`}>تقارير الإيرادات والإشغال</div>
              </div>
            </button>
          </nav>

          {/* Sidebar footer — live shift status indicator */}
          <div className="p-2 lg:p-3 border-t border-[var(--border-subtle)]">
            <div className="flex items-center gap-2.5 px-2 lg:px-3 py-2.5 rounded-lg bg-[var(--surface-sunken)] border border-[var(--border-soft)]">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${activeShift ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
              <div className="hidden lg:block min-w-0">
                <div className="text-[10px] text-zinc-500 leading-tight">حالة الوردية</div>
                <div className={`text-xs font-black truncate ${activeShift ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {activeShift ? 'مفتوحة الآن' : 'مغلقة'}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Cashier / Treasury Shift Management — dedicated page */}
        {currentPage === 'cashier' && (
        <section className="flex-1 bg-[var(--surface-sunken)] overflow-y-auto p-4 sm:p-6 lg:p-10">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-lg font-black text-[var(--text-strong)] mb-1 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-indigo-400" />
              إدارة وردية الخزينة والعمليات المالية
            </h1>
            <p className="text-[11px] text-zinc-500 mb-5">متابعة العهدة والورديات المفتوحة، تسجيل المسحوبات، وتقفيل الخزنة.</p>
            {/* Shift state banner + primary actions */}
            <div className="bg-[var(--surface)] rounded-lg border border-[var(--border)]/60 p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${activeShift ? 'bg-emerald-500/15' : 'bg-rose-500/15'}`}>
                  <Wallet className={`w-6 h-6 ${activeShift ? 'text-emerald-400' : 'text-rose-400'}`} />
                </div>
                <div>
                  <div className="text-sm font-black text-[var(--text-strong)] flex items-center gap-2">
                    {activeShift ? 'وردية الخزينة مفتوحة' : 'لا توجد وردية مفتوحة حالياً'}
                    <span className={`w-2 h-2 rounded-full ${activeShift ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
                  </div>
                  <div className="text-[11px] text-zinc-500 font-mono mt-0.5">
                    {activeShift
                      ? `بدأت ${new Date(activeShift.startTime).toLocaleString('ar-EG', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })} • ${activeShift.id}`
                      : 'يجب فتح وردية جديدة قبل تسجيل أي حجوزات أو مدفوعات.'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={async () => { await fetchHMSData(); setSuccessMsg('تم تحديث قاعدة البيانات بنجاح.'); }}
                  disabled={loading}
                  className="bg-[var(--surface-raised)] border border-[var(--border)] hover:bg-[var(--border)] transition text-xs font-bold px-3 py-2 rounded-lg text-[var(--text-faint)] hover:text-[var(--text-strong)] flex items-center gap-1.5 disabled:opacity-60"
                  title="تحديث البيانات"
                >
                  <RefreshCw className={`w-4 h-4 text-indigo-400 ${loading ? 'animate-spin' : ''}`} />
                </button>
                {activeShift ? (
                  <>
                    <button
                      onClick={() => setShowWithdrawalModal(true)}
                      className="bg-[var(--surface-raised)] border border-[var(--border)] hover:bg-[var(--border)] transition text-xs font-bold px-3.5 py-2 rounded-lg text-[var(--text-strong)] flex items-center gap-1.5"
                    >
                      <TrendingDown className="w-4 h-4 text-rose-400" />
                      تسجيل مصروف / مسحوب
                    </button>
                    <button
                      onClick={() => setShowCloseShiftModal(true)}
                      className="bg-rose-600 hover:bg-rose-700 text-white text-xs px-3.5 py-2 font-bold rounded-lg flex items-center gap-1.5 transition"
                    >
                      <LogOut className="w-4 h-4" />
                      تقفيل الوردية
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setShowShiftModal(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-4 py-2 font-bold rounded-lg flex items-center gap-1.5 transition"
                  >
                    <Plus className="w-4 h-4" />
                    بدء وردية جديدة (فتح الخزنة)
                  </button>
                )}
              </div>
            </div>

            {/* KPI summary cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-5">
              <div className="bg-[var(--surface)] rounded-lg border border-[var(--border)]/60 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">العهدة الافتتاحية</span>
                  <DoorOpen className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="text-xl font-black font-mono text-[var(--text-strong)]">{(activeShift?.openingBalance ?? 0).toLocaleString('ar-EG')} <span className="text-xs font-bold text-zinc-500">ج.م</span></div>
              </div>
              <div className="bg-[var(--surface)] rounded-lg border border-emerald-500/20 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">إجمالي المحصّل</span>
                  <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-xl font-black font-mono text-emerald-400">{totalIncome.toLocaleString('ar-EG')} <span className="text-xs font-bold text-emerald-700">ج.م</span></div>
                <div className="text-[10px] text-zinc-500 mt-1">{shiftInvoices.length} فاتورة محصّلة</div>
              </div>
              <div className="bg-[var(--surface)] rounded-lg border border-rose-500/20 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">إجمالي المصروفات</span>
                  <ArrowDownRight className="w-4 h-4 text-rose-400" />
                </div>
                <div className="text-xl font-black font-mono text-rose-400">{totalExpenses.toLocaleString('ar-EG')} <span className="text-xs font-bold text-rose-800">ج.م</span></div>
                <div className="text-[10px] text-zinc-500 mt-1">{shiftWithdrawals.length} حركة سحب</div>
              </div>
              <div className="bg-gradient-to-bl from-indigo-600/20 to-[var(--surface)] rounded-lg border border-indigo-500/30 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-indigo-300 font-bold uppercase tracking-wider">العهدة المتوقعة بالخزنة</span>
                  <Wallet className="w-4 h-4 text-indigo-300" />
                </div>
                <div className="text-xl font-black font-mono text-[var(--text-strong)]">{(activeShift?.expectedCash ?? 0).toLocaleString('ar-EG')} <span className="text-xs font-bold text-zinc-500">ج.م</span></div>
                <div className="text-[10px] text-zinc-500 mt-1">الافتتاحية + المحصّل − المصروفات</div>
              </div>
            </div>

            {/* Full financial transactions ledger */}
            <div className="bg-[var(--surface)] rounded-lg border border-[var(--border)]/60 overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
                <h2 className="text-sm font-black text-[var(--text-strong)] flex items-center gap-2">
                  <History className="w-4.5 h-4.5 text-indigo-400" />
                  <span>سجل كل الحركات المالية</span>
                  <span className="text-[10px] font-bold bg-[var(--surface-raised)] border border-[var(--border)] text-zinc-400 px-2 py-0.5 rounded-full">{transactions.length}</span>
                </h2>
                <div className="flex items-center gap-3 text-[11px] font-bold">
                  <span className="flex items-center gap-1.5 text-emerald-400"><span className="w-2 h-2 rounded-full bg-emerald-500"></span>إيراد</span>
                  <span className="flex items-center gap-1.5 text-rose-400"><span className="w-2 h-2 rounded-full bg-rose-500"></span>مصروف</span>
                </div>
              </div>

              {transactions.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-right">
                    <thead>
                      <tr className="text-[10px] uppercase tracking-wider text-zinc-500 bg-[var(--surface-sunken)]/60">
                        <th className="font-bold px-4 py-2.5 text-right">النوع</th>
                        <th className="font-bold px-4 py-2.5 text-right">البيان</th>
                        <th className="font-bold px-4 py-2.5 text-right">المرجع</th>
                        <th className="font-bold px-4 py-2.5 text-right">التاريخ والوقت</th>
                        <th className="font-bold px-4 py-2.5 text-left">المبلغ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map(t => (
                        <tr
                          key={`${t.kind}-${t.id}`}
                          onClick={() => t.invoice && setViewingInvoice(t.invoice)}
                          className={`border-t border-[var(--border-soft)]/60 transition-colors ${t.invoice ? 'cursor-pointer hover:bg-[var(--surface-raised)]/60' : ''}`}
                        >
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold border ${t.kind === 'income' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                              {t.kind === 'income' ? <Receipt className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                              {t.kind === 'income' ? 'إيراد فاتورة' : 'مصروف / مسحوب'}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-bold text-[var(--text-strong)] max-w-[220px] truncate">{t.title}</td>
                          <td className="px-4 py-3 text-zinc-500">{t.subtitle}</td>
                          <td className="px-4 py-3 text-zinc-500 font-mono">
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3 h-3 text-zinc-600" />
                              {new Date(t.createdAt).toLocaleString('ar-EG', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </td>
                          <td className={`px-4 py-3 text-left font-black font-mono ${t.kind === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {t.kind === 'income' ? '+' : '−'}{t.amount.toLocaleString('ar-EG')} ج.م
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-16 text-center text-zinc-500 space-y-2">
                  <History className="w-10 h-10 mx-auto text-zinc-700" />
                  <p className="text-xs">لا توجد أي حركات مالية مسجلة حتى الآن.</p>
                </div>
              )}
            </div>
          </div>
        </section>
        )}

        {/* Central UI Workspace: Main Hotel Rooms Grid */}
        {currentPage === 'rooms' && (
        <section className="flex-1 flex flex-col bg-[var(--surface-sunken)] overflow-y-auto">

          {/* Overlapping Search results preview */}
          {searchQuery && (
            <div className="bg-[var(--surface-sunken)] border-b border-indigo-500/20 p-3 sm:p-4 shrink-0 shadow-lg">
              <div className="flex justify-between items-center mb-2.5">
                <h3 className="text-xs font-black text-indigo-300 uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded bg-indigo-400 animate-ping"></span>
                  نتائج البحث الشامل لـ: &quot;{searchQuery}&quot; ({activeFilteredResult.length} حجز متطابق)
                </h3>
                <button onClick={() => setSearchQuery('')} className="text-zinc-500 hover:text-[var(--text-strong)] text-xs">إغلاق البحث</button>
              </div>
              
              {activeFilteredResult.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {activeFilteredResult.map(booking => {
                    const room = data.rooms.find(r => r.id === booking.roomId);
                    const statusInfo = getBookingStatusInfo(booking);
                    return (
                      <div 
                        key={booking.id}
                        onClick={() => {
                          if (room) {
                            setSelectedRoom(room);
                            setSearchQuery('');
                          }
                        }}
                        className="p-2.5 bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)]/80 rounded cursor-pointer transition flex justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-[var(--text-strong)] mb-0.5">{booking.guest.fullName}</div>
                          <div className="text-[10px] text-zinc-500 space-x-2 space-x-reverse">
                            <span>هاتف: {booking.guest.phone}</span>
                            <span>•</span>
                            <span>غرفة: <strong className="text-[var(--text-strong)]">{booking.roomId}</strong></span>
                          </div>
                          <div className="text-[10px] text-indigo-400 mt-1 uppercase">
                            تاريخ الخروج المتوقع: {booking.checkOutDate}
                          </div>
                        </div>
                        <div className="flex flex-col items-end justify-between">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border font-bold uppercase ${statusInfo.className}`}>
                            {statusInfo.label}
                          </span>
                          <span className="font-mono text-emerald-400 font-bold mt-1">{booking.totalAmount} ج.م</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-zinc-500">لم يتم العثور على أي نزلاء أو حجوزات نشطة تطابق الكلمات المدخلة.</p>
              )}
            </div>
          )}

          {/* Rooms Grid System Header block */}
          <div className="p-3 sm:p-4 border-b border-[var(--border-subtle)] bg-[var(--app-bg)] flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-zinc-500 sticky top-0 z-10 shadow-md">
            <span className="flex items-center gap-1 text-[var(--text-strong)]">
              <Building2 className="w-4 h-4 text-indigo-500" />
              <span>مخطط السكن الفندقي ({data.rooms?.length || 0} غرفة)</span>
            </span>

            <div className="flex gap-4 items-center">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500"></span> متاحة بالكامل ({data.rooms?.filter(r => getRoomStatus(r) === 'empty').length || 0})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-orange-500"></span> حجز مشترك ({data.rooms?.filter(r => getRoomStatus(r) === 'partial').length || 0})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-rose-500"></span> مشغولة بالكامل ({data.rooms?.filter(r => getRoomStatus(r) === 'occupied').length || 0})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-yellow-500"></span> محجوزة مسبقاً ({data.rooms?.filter(r => getRoomStatus(r) === 'reserved').length || 0})</span>
              <button
                onClick={openAddRoomModal}
                className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1.5 rounded text-[10px] font-bold normal-case tracking-normal transition"
              >
                <Plus className="w-3 h-3" />
                <span>إضافة غرفة</span>
              </button>
            </div>
          </div>

          {/* Actual grid list of room cards — fixed to exactly 4 per row via MUI Grid */}
          <Box sx={{ p: { xs: 2, sm: 3, lg: 4 } }}>
            <Grid container spacing={2.5}>
              {data.rooms && data.rooms.map((room) => {
                const rStatus = getRoomStatus(room);
                const activeBookings = getRoomBookings(room.id);

                // Map room accent colors per status for stronger contrast
                let accent = '#10b981'; // emerald — available
                let statusText = 'متاح بالكامل';

                if (rStatus === 'occupied') {
                  accent = '#f43f5e'; // rose
                  statusText = 'مشغولة بالكامل';
                } else if (rStatus === 'partial') {
                  accent = '#f97316'; // orange
                  statusText = `${activeBookings.length}/${room.capacity} أسِرة مشغولة`;
                } else if (rStatus === 'reserved') {
                  accent = '#eab308'; // yellow
                  statusText = 'محجوزة مسبقاً';
                }

                const isSelected = selectedRoom?.id === room.id;
                const typeLabel = room.type === 'single' ? 'فردي' : room.type === 'double' ? 'مزدوجـة' : room.type === 'triple' ? 'ثلاثية' : 'جناح';

                // Occupancy + pricing details surfaced on the card
                const hasFullRoom = activeBookings.some(b => b.bookingType === 'full_room');
                const occupiedBeds = hasFullRoom ? room.capacity : activeBookings.length;
                const occupancyPct = Math.round((occupiedBeds / room.capacity) * 100);
                const priceFrom = room.price_bed_daily > 0 ? room.price_bed_daily : room.price_full_daily;
                const statusBadge =
                  rStatus === 'occupied' ? 'مشغولة' :
                  rStatus === 'partial' ? 'جزئي' :
                  rStatus === 'reserved' ? 'محجوزة' : 'متاحة';

                return (
                  <Grid key={room.id} size={3}>
                    <Card
                      id={`room-card-${room.id}`}
                      elevation={isSelected ? 8 : 1}
                      sx={{
                        minHeight: 200,
                        bgcolor: isSelected ? 'var(--surface-raised)' : 'var(--surface)',
                        border: '2px solid',
                        borderColor: isSelected ? 'primary.main' : `${accent}66`,
                        borderInlineEndWidth: rStatus === 'occupied' || rStatus === 'partial' ? 6 : 2,
                        backgroundImage: `linear-gradient(${accent}11, ${accent}00)`,
                        transition: 'all .15s ease',
                        '&:hover': { borderColor: isSelected ? 'primary.main' : accent, transform: 'translateY(-2px)' },
                      }}
                    >
                      <CardActionArea onClick={() => setSelectedRoom(room)} sx={{ height: '100%', p: 2 }}>
                        <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', p: 0 }}>
                          {/* Header: room number + status pill */}
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                              <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: accent, boxShadow: `0 0 8px ${accent}` }} />
                              <Typography sx={{ fontWeight: 900, fontFamily: 'monospace', fontSize: '1.6rem', lineHeight: 1, color: 'var(--text-strong)' }}>
                                {room.id}
                              </Typography>
                            </Box>
                            <Chip
                              label={statusBadge}
                              size="small"
                              sx={{ fontWeight: 800, fontSize: '0.62rem', height: 20, bgcolor: `${accent}22`, color: accent, border: `1px solid ${accent}55` }}
                            />
                          </Box>

                          {/* Type + capacity meta row */}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1 }}>
                            <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-faint)', display: 'flex', alignItems: 'center', gap: 0.4 }}>
                              <BedDouble size={13} /> {typeLabel}
                            </Typography>
                            <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-faint)', display: 'flex', alignItems: 'center', gap: 0.4 }}>
                              <Users size={13} /> {occupiedBeds}/{room.capacity}
                            </Typography>
                          </Box>

                          {/* Occupancy progress bar */}
                          <Box sx={{ mt: 1.25 }}>
                            <Box sx={{ height: 5, borderRadius: 3, bgcolor: 'var(--surface-sunken)', overflow: 'hidden' }}>
                              <Box sx={{ height: '100%', width: `${occupancyPct}%`, bgcolor: accent, borderRadius: 3, transition: 'width .3s ease' }} />
                            </Box>
                            <Typography sx={{ fontSize: '0.66rem', fontWeight: 700, color: accent, mt: 0.5 }} noWrap>
                              {statusText}
                            </Typography>
                            {activeBookings.length > 0 && (
                              <Typography sx={{ fontSize: '0.66rem', mt: 0.25, color: 'var(--text-faint)' }} noWrap>
                                <User size={11} style={{ verticalAlign: '-1px' }} /> {activeBookings.map(b => b.guest.fullName.split(' ')[0]).join(' / ')}
                              </Typography>
                            )}
                          </Box>

                          {/* Footer: floor + starting price */}
                          <Box sx={{ mt: 'auto', pt: 1.25, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed var(--border-soft)' }}>
                            <Typography sx={{ fontSize: '0.62rem', color: 'var(--text-faint)', display: 'flex', alignItems: 'center', gap: 0.4 }}>
                              <DoorOpen size={12} /> الطابق {room.floor}
                            </Typography>
                            <Typography sx={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--text-strong)', fontFamily: 'monospace' }}>
                              من {priceFrom} <span style={{ fontWeight: 400, fontSize: '0.58rem', color: 'var(--text-faint)' }}>ج.م</span>
                            </Typography>
                          </Box>
                        </CardContent>
                      </CardActionArea>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          </Box>
        </section>
        )}

        {/* Expenses / withdrawals — dedicated page */}
        {currentPage === 'expenses' && (
          <WithdrawalsPage
            withdrawals={data.withdrawals || []}
            activeShift={activeShift}
            loading={loading}
            onRecord={() => setShowWithdrawalModal(true)}
            onRefresh={async () => { await fetchHMSData(); setSuccessMsg('تم تحديث البيانات بنجاح.'); }}
          />
        )}

        {/* Visitors / guests management — dedicated page */}
        {currentPage === 'guests' && (
          <GuestsPage
            guests={guests}
            bookings={data.bookings || []}
            loading={guestsLoading}
            onRefresh={fetchGuests}
            onSave={handleSaveGuest}
          />
        )}

        {/* Financial & operational Reports — dedicated page */}
        {currentPage === 'reports' && (
          <ReportsPage
            mode={reportMode}
            onModeChange={setReportMode}
            date={reportDate}
            onDateChange={setReportDate}
            month={reportMonth}
            onMonthChange={setReportMonth}
            loading={reportLoading}
            error={reportError}
            data={reportData}
          />
        )}

      </main>

      {/* Reservation Details popup — opens when a room is selected on the rooms plan */}
      {currentPage === 'rooms' && selectedRoom && (
        <div
          className="fixed inset-0 bg-black/80 flex items-start sm:items-center justify-center z-50 p-2 sm:p-4 backdrop-blur-xs overflow-y-auto"
          onClick={() => setSelectedRoom(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--surface-sunken)] border border-[var(--border)] rounded-lg shadow-2xl w-full max-w-md sm:max-w-2xl my-4 max-h-[95vh] overflow-y-auto flex flex-col"
          >

              {/* Selected Room Header info */}
              <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--surface)] relative">
                <div className="absolute left-3 top-3.5 flex items-center gap-1">
                  <button
                    onClick={() => openEditRoomModal(selectedRoom)}
                    className="text-zinc-500 hover:text-indigo-400 p-1"
                    title="تعديل الغرفة"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeletingRoom(selectedRoom)}
                    className="text-zinc-500 hover:text-rose-500 p-1"
                    title="حذف الغرفة"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setSelectedRoom(null)}
                    className="text-zinc-500 hover:text-[var(--text-strong)] p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black font-mono text-indigo-400">{selectedRoom.id}</span>
                  <div>
                    <h3 className="font-black text-sm text-[var(--text-strong)]">{getRoomTypeName(selectedRoom.type)}</h3>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-tighter mt-0.5">
                      الطابق {selectedRoom.floor} • قدرة مأوى: {selectedRoom.capacity} أسرة
                    </p>
                  </div>
                </div>
              </div>

              {/* Occupants list block */}
              <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--surface-sunken)]/40">
                <h4 className="text-[10px] font-black uppercase text-[var(--text-faint)] mb-2.5 tracking-wider">
                  الأشخاص والأسرة المشغولة حالياً بالداخل:
                </h4>
                
                {getRoomBookings(selectedRoom.id).length > 0 ? (
                  <div className="space-y-2">
                    {getRoomBookings(selectedRoom.id).map((booking) => (
                      <div 
                        key={booking.id}
                        className="bg-[var(--surface)] p-3 rounded border border-[var(--border)]/80 relative overflow-hidden flex flex-col justify-between"
                      >
                        <div className="absolute top-0 right-0 h-full w-1.5 bg-rose-500"></div>
                        <div className="flex justify-between items-start text-[10px] mb-1">
                          <span className="text-indigo-300 font-bold">
                            {booking.bookingType === 'full_room' ? 'كامل الغرفة' : `السرير رقم ${Number(booking.bedIndex) + 1}`}
                          </span>
                          <span className="text-[9px] text-zinc-500">رقم الحجز: {booking.id}</span>
                        </div>
                        <div className="text-xs font-bold text-[var(--text-strong)]">{booking.guest.fullName}</div>
                        <div className="text-[10px] text-[var(--text-faint)] mt-1">تاريخ الميلاد: {booking.guest.dob} | الرقم القومي: {booking.guest.nationalId}</div>
                        <div className="text-[10px] text-[var(--text-faint)]">الهاتف: {booking.guest.phone}</div>
                        
                        <div className="mt-2.5 pt-2 border-t border-[var(--border-soft)]/80 flex items-center justify-between text-[10px] gap-1.5">
                          <div className="text-rose-400">تاريخ الخروج: {booking.checkOutDate}</div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleCancelBooking(booking)}
                              title="إلغاء الحجز بدون دفع (مثلاً: لم تعجب الغرفة النزيل)"
                              className="bg-zinc-700/30 hover:bg-zinc-600 border border-zinc-600/50 text-zinc-400 hover:text-white px-2 py-1 rounded text-[9px] font-bold font-sans tracking-wide transition-all"
                            >
                              إلغاء الحجز
                            </button>
                            <button
                              onClick={() => setCheckoutBooking(booking)}
                              className="bg-rose-500/20 hover:bg-rose-600 border border-rose-500/40 text-rose-300 hover:text-white px-2 py-1 rounded text-[9px] font-bold font-sans tracking-wide transition-all"
                            >
                              تسجيل المغادرة (تفويت الحساب)
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-2.5 text-center text-xs text-zinc-500 border border-[var(--border-soft)] border-dashed rounded">
                    الغرفة فارغة تماماً بالوقت الحالي، لا يوجد نزلاء مقيمين.
                  </div>
                )}
              </div>

              {/* Dynamic Rates Display card */}
              <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--surface-sunken)]/40 space-y-1.5 text-xs text-[var(--text-faint)]">
                <span className="text-[10px] font-black uppercase text-zinc-500 block tracking-wider mb-1">تسعيرة الغرفة والأسرة المعتمدة:</span>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-[var(--surface-sunken)] p-2 rounded border border-[var(--border-soft)]/80">
                    <span className="text-[9px] text-zinc-500 block">يومي عادي:</span>
                    <span className="text-[var(--text-strong)] font-mono font-bold">{selectedRoom.price_full_daily} ج.م / ليلة</span>
                  </div>
                  <div className="bg-[var(--surface-sunken)] p-2 rounded border border-zinc-805">
                    <span className="text-[9px] text-zinc-500 block">شركات اليومي:</span>
                    <span className="text-[var(--text-strong)] font-mono font-bold">{selectedRoom.price_full_corporate} ج.م</span>
                  </div>
                  <div className="bg-[var(--surface-sunken)] p-2 rounded border border-[var(--border-soft)]/80">
                    <span className="text-[9px] text-zinc-500 block">أساس شهري (متوسط يومي):</span>
                    <span className="text-[var(--text-strong)] font-mono font-bold">{selectedRoom.price_full_monthly} ج.م</span>
                  </div>
                  {selectedRoom.price_bed_daily > 0 && (
                    <div className="bg-[var(--surface)] p-2 rounded border border-indigo-900/30 col-span-2">
                      <span className="text-[9px] text-indigo-400 block font-bold">تسعير السرير المشترك بالفرد:</span>
                      <div className="flex justify-between mt-1 text-[10px]">
                        <span>يومي: {selectedRoom.price_bed_daily} ج.م</span>
                        <span>شركات: {selectedRoom.price_bed_corporate} ج.م</span>
                        <span>شهري: {selectedRoom.price_bed_monthly} ج.م</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Create New Booking form panel */}
              <form onSubmit={handleCreateBooking} className="p-4 space-y-3 flex-1">
                <h4 className="text-xs font-black text-[var(--text-strong)] pb-1 border-b border-[var(--border-soft)]/80 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-emerald-400" />
                  <span>تسجيل حجز نزيل جديد للأشغال</span>
                </h4>

                {/* Booking Type selection */}
                <div>
                  <label className="text-[10px] text-zinc-500 font-bold block mb-1">طريقة الإيجار للحجز:</label>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    <button 
                      type="button"
                      onClick={() => setBookingType('full_room')}
                      className={`py-1.5 rounded font-bold border transition ${bookingType === 'full_room' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-[var(--surface-sunken)] border-[#222] text-[var(--text-faint)]'}`}
                    >
                      كامل الغرفة
                    </button>
                    <button 
                      type="button"
                      disabled={selectedRoom.type === 'single'}
                      onClick={() => setBookingType('shared_bed')}
                      className={`py-1.5 rounded font-bold border transition ${selectedRoom.type === 'single' ? 'opacity-40 cursor-not-allowed' : ''} ${bookingType === 'shared_bed' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-[var(--surface-sunken)] border-[#222] text-indigo-400/80'}`}
                    >
                      سرير مشترك بالفرد
                    </button>
                  </div>
                </div>

                {/* Bed list choices if shared_bed selected */}
                {bookingType === 'shared_bed' && (
                  <div>
                    <label className="text-[10px] text-zinc-500 block mb-1">اختر السرير الشاغر بالفرد:</label>
                    <div className="flex gap-1">
                      {Array.from({ length: selectedRoom.capacity }).map((_, idx) => {
                        const isBedOccupied = getRoomBookings(selectedRoom.id).some(b => b.bookingType === 'shared_bed' && b.bedIndex === idx);
                        const isChosen = selectedBedIndex === idx;
                        return (
                          <button 
                            key={idx}
                            type="button"
                            disabled={isBedOccupied}
                            onClick={() => setSelectedBedIndex(idx)}
                            className={`flex-1 py-1.5 rounded text-[11px] font-black border transition-all ${isBedOccupied ? 'bg-rose-950/20 border-rose-900/40 text-rose-500 cursor-not-allowed' : isChosen ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-[var(--surface-sunken)] border-[var(--border-soft)] text-[var(--text-faint)] hover:border-[var(--border)]'}`}
                          >
                            سرير {idx + 1}
                            {isBedOccupied && <span className="block text-[8px] font-normal">مشغول</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Sub-form: Guest registration properties */}
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-zinc-500 block tracking-wider">بيانات بطاقة الهوية والزائر:</span>
                  
                  <div className="relative">
                    <input
                      type="text"
                      required
                      dir="auto"
                      placeholder="الاسم الرباعي الكامل للنزيل..."
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      onFocus={() => setShowNameSuggestions(true)}
                      onBlur={() => setShowNameSuggestions(false)}
                      autoComplete="off"
                      className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2.5 py-1.5 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500 font-sans"
                    />
                    {showNameSuggestions && nameSuggestions.length > 0 && (
                      <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-[var(--surface)] border border-[var(--border)] rounded shadow-xl max-h-48 overflow-y-auto">
                        {nameSuggestions.map((g) => (
                          <div
                            key={g.nationalId}
                            onMouseDown={() => applyGuestSuggestion(g)}
                            className="px-2.5 py-1.5 text-xs text-white hover:bg-indigo-600/30 cursor-pointer border-b border-[var(--border-soft)]/60 last:border-b-0"
                          >
                            <div className="font-bold">{g.fullName}</div>
                            <div className="text-[10px] text-zinc-500 font-mono">{g.nationalId} • {g.phone}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="relative">
                      <input
                        type="text"
                        required
                        dir="ltr"
                        inputMode="numeric"
                        maxLength={14}
                        placeholder="الرقم القومي (14 رقم البطاقة)"
                        value={guestNationalId}
                        onChange={(e) => setGuestNationalId(toWesternDigits(e.target.value))}
                        onFocus={() => setShowIdSuggestions(true)}
                        onBlur={() => setShowIdSuggestions(false)}
                        autoComplete="off"
                        className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2.5 py-1.5 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500 font-mono tracking-wider"
                      />
                      {showIdSuggestions && idSuggestions.length > 0 && (
                        <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-[var(--surface)] border border-[var(--border)] rounded shadow-xl max-h-48 overflow-y-auto">
                          {idSuggestions.map((g) => (
                            <div
                              key={g.nationalId}
                              onMouseDown={() => applyGuestSuggestion(g)}
                              className="px-2.5 py-1.5 text-xs text-white hover:bg-indigo-600/30 cursor-pointer border-b border-[var(--border-soft)]/60 last:border-b-0"
                            >
                              <div className="font-bold font-mono">{g.nationalId}</div>
                              <div className="text-[10px] text-zinc-500">{g.fullName} • {g.phone}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <input
                        type="text"
                        required
                        dir="ltr"
                        inputMode="tel"
                        placeholder="رقم الهاتف الخلوي"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(toWesternDigits(e.target.value))}
                        className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2.5 py-1.5 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] text-zinc-500 block mb-0.5">تاريخ الميلاد:</label>
                      <DateField
                        required
                        value={guestDob}
                        onChange={setGuestDob}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-zinc-500 block mb-0.5">الجنس:</label>
                      <select 
                        value={guestGender}
                        onChange={(e: any) => setGuestGender(e.target.value)}
                        className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2 py-1 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="male">ذكر</option>
                        <option value="female">أنثى</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1">
                    <input
                      type="text"
                      dir="auto"
                      placeholder="الجنسية"
                      value={guestNationality}
                      onChange={(e) => setGuestNationality(e.target.value)}
                      className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2 py-1 text-[11px] focus:outline-none text-[var(--text-strong)] focus:border-indigo-500"
                    />
                    <input
                      type="text"
                      dir="auto"
                      placeholder="المهنة لو وجدت"
                      value={guestProfession}
                      onChange={(e) => setGuestProfession(e.target.value)}
                      className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2 py-1 text-[11px] focus:outline-none text-[var(--text-strong)] focus:border-indigo-500"
                    />
                    <select 
                      value={guestGovernorate}
                      onChange={(e) => setGuestGovernorate(e.target.value)}
                      className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2 py-1 text-[11px] focus:outline-none text-[var(--text-faint)] focus:border-indigo-500"
                    >
                      <option value="القاهرة">القاهرة</option>
                      <option value="الجيزة">الجيزة</option>
                      <option value="الإسكندرية">الإسكندرية</option>
                      <option value="القليوبية">القليوبية</option>
                      <option value="الدقهلية">الدقهلية</option>
                      <option value="الشرقية">الشرقية</option>
                      <option value="المنوفية">المنوفية</option>
                      <option value="الغربية">الغربية</option>
                      <option value="البحيرة">البحيرة</option>
                      <option value="دمياط">دمياط</option>
                      <option value="بورسعيد">بورسعيد</option>
                      <option value="الإسماعيلية">الإسماعيلية</option>
                      <option value="السويس">السويس</option>
                      <option value="شمال سيناء">شمال سيناء</option>
                      <option value="جنوب سيناء">جنوب سيناء</option>
                      <option value="كفر الشيخ">كفر الشيخ</option>
                      <option value="الفيوم">الفيوم</option>
                      <option value="بني سويف">بني سويف</option>
                      <option value="المنيا">المنيا</option>
                      <option value="أسيوط">أسيوط</option>
                      <option value="سوهاج">سوهاج</option>
                      <option value="قنا">قنا</option>
                      <option value="الأقصر">الأقصر</option>
                      <option value="أسوان">أسوان</option>
                      <option value="البحر الأحمر">البحر الأحمر</option>
                      <option value="الوادي الجديد">الوادي الجديد</option>
                      <option value="مطروح">مطروح</option>
                      <option value="خارج مصر">أجنبي / مغترب</option>
                    </select>
                  </div>

                  <div>
                    <input
                      type="text"
                      dir="auto"
                      placeholder="عنوان المراسلات التفصيلي للنزيل..."
                      value={guestAddress}
                      onChange={(e) => setGuestAddress(e.target.value)}
                      className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2.5 py-1.5 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Accomodation Dates Section */}
                <div className="space-y-2 pt-1">
                  <span className="text-[10px] font-black uppercase text-zinc-500 block tracking-wider">تفاصيل الإقامة والتواريخ:</span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] text-zinc-500 block mb-0.5">تاريخ الدخول:</label>
                      <DateField
                        required
                        value={checkInDate}
                        onChange={setCheckInDate}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-zinc-500 block mb-0.5">تاريخ الخروج:</label>
                      <DateField
                        required
                        value={checkOutDate}
                        onChange={setCheckOutDate}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Rate Type options */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-500 font-bold block">مخطط السعر المطلوب للزائر:</label>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <label className="flex items-center gap-1.5 p-1.5 bg-[var(--surface-alt)] rounded border border-[var(--border-soft)] cursor-pointer hover:bg-[var(--surface-sunken)]">
                      <input 
                        type="radio" 
                        name="rate_type" 
                        checked={rateType === 'daily'}
                        onChange={() => setRateType('daily')}
                        className="accent-indigo-600"
                      />
                      <span>السعر اليومي الافتراضي</span>
                    </label>
                    <label className="flex items-center gap-1.5 p-1.5 bg-[var(--surface-alt)] rounded border border-[var(--border-soft)] cursor-pointer hover:bg-[var(--surface-sunken)]">
                      <input 
                        type="radio" 
                        name="rate_type" 
                        checked={rateType === 'corporate'}
                        onChange={() => setRateType('corporate')}
                        className="accent-indigo-600"
                      />
                      <span>سعر خصم الشركات</span>
                    </label>
                    <label className="flex items-center gap-1.5 p-1.5 bg-[var(--surface-alt)] rounded border border-[var(--border-soft)] cursor-pointer hover:bg-[var(--surface-sunken)]">
                      <input 
                        type="radio" 
                        name="rate_type" 
                        checked={rateType === 'monthly'}
                        onChange={() => setRateType('monthly')}
                        className="accent-indigo-600"
                      />
                      <span>الموازنة على المدى الطويل (شهري)</span>
                    </label>
                    <label className="flex items-center gap-1.5 p-1.5 bg-[var(--surface-alt)] rounded border border-[var(--border-soft)] cursor-pointer hover:bg-[var(--surface-sunken)] col-span-1">
                      <input 
                        type="radio" 
                        name="rate_type" 
                        checked={rateType === 'custom_room' || rateType === 'custom_bed'}
                        onChange={() => setRateType('custom_room')}
                        className="accent-indigo-600"
                      />
                      <span>تسعير استثنائي محدد</span>
                    </label>
                  </div>

                  {(rateType === 'custom_room' || rateType === 'custom_bed') && (
                    <div className="mt-1 transition-all">
                      <input 
                        type="number" 
                        required
                        placeholder="أدخل السعر اليدوي الاستثنائي لليلة (ج.م)..." 
                        value={customRate}
                        onChange={(e) => setCustomRate(e.target.value)}
                        className="w-full bg-[var(--surface-alt)] border border-indigo-500/55 rounded px-2.5 py-1 text-xs text-[var(--text-strong)] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* Subtotal preview Card before submit */}
                <div className="p-3 bg-white border border-indigo-500/20 rounded space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] text-[var(--text-faint)] font-bold uppercase">
                    <span>التكلفة الإجمالية المؤقتة للمبيت:</span>
                    <span>{getDurationDays()} ليالي</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-[11px] text-indigo-300">سعر الليلة/السرير المختار: {getSelectedRateValue()} ج.م</span>
                    <span className="text-sm font-black text-emerald-400 font-mono">{calculatedTotal} ج.م</span>
                  </div>
                </div>

                {/* Action button submit */}
                <button 
                  type="submit" 
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded text-xs shadow-lg shadow-indigo-900/30 transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>تأكيد الحجز وتسكين النزيل بأسرّة الغرفة</span>
                </button>

              </form>

          </div>
        </div>
      )}

      {showShiftModal && (
        <ShiftOpenModal
          openingBalance={shiftOpeningBalance}
          onOpeningBalanceChange={setShiftOpeningBalance}
          onSubmit={handleOpenShift}
          onClose={() => setShowShiftModal(false)}
        />
      )}

      {showCloseShiftModal && (
        <CloseShiftModal
          activeShift={activeShift}
          closingBalance={shiftClosingBalance}
          onClosingBalanceChange={setShiftClosingBalance}
          onSubmit={handleCloseShift}
          onClose={() => setShowCloseShiftModal(false)}
        />
      )}

      {showWithdrawalModal && (
        <WithdrawalModal
          amount={withdrawalAmount}
          onAmountChange={setWithdrawalAmount}
          reason={withdrawalReason}
          onReasonChange={setWithdrawalReason}
          onSubmit={handleAddWithdrawal}
          onClose={() => setShowWithdrawalModal(false)}
        />
      )}

      {checkoutBooking && (
        <CheckoutModal
          booking={checkoutBooking}
          paymentMethod={checkoutPaymentMethod}
          onPaymentMethodChange={setCheckoutPaymentMethod}
          onConfirm={() => handleCheckout(checkoutBooking.id)}
          onClose={() => setCheckoutBooking(null)}
        />
      )}

      {showRoomFormModal && (
        <RoomFormModal
          editingRoom={editingRoom}
          roomForm={roomForm}
          onRoomFormChange={setRoomForm}
          onSubmit={handleSaveRoom}
          onClose={() => setShowRoomFormModal(false)}
        />
      )}

      {deletingRoom && (
        <DeleteRoomModal
          room={deletingRoom}
          onConfirm={handleDeleteRoom}
          onClose={() => setDeletingRoom(null)}
        />
      )}

      {viewingInvoice && (
        <InvoiceModal
          invoice={viewingInvoice}
          onPrint={handlePrint}
          onClose={() => setViewingInvoice(null)}
        />
      )}

      {/* High Density Layout Footer bar */}
      <footer className="h-10 bg-[var(--surface-sunken)] border-t border-[var(--border-subtle)] flex items-center px-6 justify-between text-[11px] font-mono text-zinc-500 shrink-0 z-10 select-none">
        <div>مستضيف النظام: <span className="text-zinc-300">خوادم Node.js HMS</span></div>
        <div className="flex gap-6">
          <div>النظام الداخلي: <span className="text-zinc-300">إجمالي {data.rooms?.length || 0} غرفة</span></div>
          <div>سرعة استجابة العمليات: <span className="text-emerald-500">لحظية (25 ملي ثانية)</span></div>
        </div>
        <div className="flex items-center gap-1.5 font-bold">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
          <span className="text-[var(--text-strong)]">حالة النظام الفندقي: جاهز للتسكين اليومي</span>
        </div>
      </footer>

    </div>
    </ThemeProvider>
    </CacheProvider>
  );
}
