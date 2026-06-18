/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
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
  Printer,
  ChevronRight,
  User,
  MapPin,
  Briefcase,
  Layers,
  HeartHandshake
} from 'lucide-react';
import { Room, Booking, Invoice, Shift, Withdrawal, Guest, RateType, RoomType } from './types';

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

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  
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
  const [checkInDate, setCheckInDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkOutDate, setCheckOutDate] = useState('');
  const [rateType, setRateType] = useState<RateType>('daily');
  const [customRate, setCustomRate] = useState<string>('');

  // Active Checkout state
  const [checkoutBooking, setCheckoutBooking] = useState<Booking | null>(null);
  const [checkoutPaymentMethod, setCheckoutPaymentMethod] = useState<'cash' | 'instapay' | 'wallet'>('cash');
  
  // Invoice viewing modal
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);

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

  const activeShift = data.shifts?.find(s => s.status === 'open') || null;

  // Helpers to fetch room statuses
  const getRoomBookings = (roomId: number) => {
    return data.bookings?.filter(b => b.roomId === roomId && b.status !== 'checked_out') || [];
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
    if (!/^\d{14}$/.test(guestNationalId.trim())) {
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
        nationalId: guestNationalId,
        phone: guestPhone,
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

  // Global search filtering mechanism
  const getFilteredBookings = () => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase().trim();
    return data.bookings?.filter(b => 
      b.guest.fullName.toLowerCase().includes(query) ||
      b.guest.phone.includes(query) ||
      b.guest.nationalId.includes(query) ||
      b.roomId.toString().includes(query)
    ) || [];
  };

  const activeFilteredResult = getFilteredBookings();

  // Print Invoice utility
  const handlePrint = (invoiceId: string) => {
    window.print();
  };

  return (
    <div dir="rtl" className="flex flex-col h-screen w-full bg-[#0F1115] text-[#E0E2E6] font-sans overflow-hidden select-none">
      
      {/* Dynamic Alert Overlays */}
      {errorMsg && (
        <div className="bg-rose-900/95 text-rose-100 px-6 py-3 border-b border-rose-500 flex items-center justify-between text-xs font-bold z-50 animate-pulse sticky top-0">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="hover:text-white p-1">
            <X className="w-4.5 h-4.5" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-900/95 text-emerald-100 px-6 py-3 border-b border-emerald-500 flex items-center justify-between text-xs font-bold z-50 sticky top-0">
          <div className="flex items-center gap-2">
            <Check className="w-4.5 h-4.5 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="hover:text-white p-1">
            <X className="w-4.5 h-4.5" />
          </button>
        </div>
      )}

      {/* Main HMS System Header */}
      <header className="flex items-center justify-between px-6 py-3.5 bg-[#1A1D23] border-b border-white/5 shadow-2xl z-30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 flex items-center justify-center rounded font-extrabold text-white text-lg tracking-wider shadow-md">
            نزيل
          </div>
          <div>
            <h1 className="text-sm font-black tracking-wide text-white uppercase flex items-center gap-1.5">
              <span>نظام إدارة الفنادق والسكن المشترك HMS</span>
              <span className="text-[9px] px-1.5 py-0.5 bg-indigo-600/30 text-indigo-400 rounded border border-indigo-500/30">مستخدم واحد</span>
            </h1>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">نزيل - إصدار الجيل الثاني | طابق 7</p>
          </div>
        </div>

        {/* Global Search Bar input */}
        <div className="flex-1 max-w-lg mx-12">
          <div className="relative flex items-center text-zinc-400">
            <Search className="absolute right-3.5 w-4 h-4 text-zinc-500 pointer-events-none" />
            <input 
              type="text" 
              placeholder="البحث السريع بنظام البحث الشامل (الاسم الرباعي، رقم الهاتف، الرقم القومي، رقم الغرفة)..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#121419] border border-zinc-700/80 rounded px-10 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white placeholder-zinc-500 transition-all font-sans"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute left-3 p-1 hover:text-white text-zinc-500"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Shift Details and Cabinet Cash status */}
        <div className="flex items-center gap-6 text-[11px] font-medium">
          <div className="flex flex-col items-end">
            <span className="text-zinc-500 text-[10px] uppercase">وردية العمل المفتوحة</span>
            {activeShift ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                نشطة من {new Date(activeShift.startTime).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
              </span>
            ) : (
              <span className="text-rose-400 font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                الوردية مغلقة حالياً
              </span>
            )}
          </div>
          
          <div className="h-8 w-[1px] bg-zinc-700"></div>

          <div className="flex flex-col items-end font-mono">
            <span className="text-zinc-500 text-[10px] uppercase">رصيد أدراج الخزنة</span>
            {activeShift ? (
              <span className="text-emerald-400 font-black text-xs">
                {activeShift.expectedCash.toLocaleString('ar-EG', { minimumFractionDigits: 2 })} ج.م
              </span>
            ) : (
              <span className="text-zinc-400 font-bold">--- ج.م</span>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Workspace Layout */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* Left Side: Shift Control & Financial Reports Operations panel */}
        <aside className="w-64 bg-[#14161C] border-l border-white/5 flex flex-col p-4 overflow-y-auto z-20 space-y-4">
          
          {/* Shift status card */}
          <div className="bg-[#1A1D23] rounded p-3 border border-zinc-700/60">
            <h2 className="text-xs font-black text-white mb-2 pb-1.5 border-b border-zinc-700 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-indigo-400" />
              <span>إدارة وردية الخزينة</span>
            </h2>
            {activeShift ? (
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-400">العهدة الافتتاحية:</span>
                  <span className="font-mono text-white font-bold">{activeShift.openingBalance} ج.م</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">فواتير محصلة:</span>
                  <span className="font-mono text-emerald-400 font-bold">+{activeShift.paymentsReceived} ج.m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">المسحوبات والمصروفات:</span>
                  <span className="font-mono text-rose-400 font-bold">-{activeShift.withdrawals} ج.m</span>
                </div>
                <div className="pt-1.5 border-t border-zinc-700 flex justify-between font-bold">
                  <span className="text-indigo-300">العهدة الفعلية المتوقعة:</span>
                  <span className="font-mono text-emerald-300">{activeShift.expectedCash} ج.م</span>
                </div>
                
                <div className="pt-2 gap-1.5 flex flex-col">
                  <button 
                    onClick={() => setShowWithdrawalModal(true)}
                    className="w-full bg-[#242A36] border border-zinc-700 text-[10px] hover:bg-zinc-700 transition font-bold py-1.5 rounded text-white flex items-center justify-center gap-1"
                  >
                    <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                    تسجيل مصروفات / مسحوبات
                  </button>
                  <button 
                    onClick={() => setShowCloseShiftModal(true)}
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white text-[10px] py-1.5 font-bold rounded flex items-center justify-center gap-1 transition"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    تقفيل الوردية وتسليم النقدية
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-4 space-y-3">
                <p className="text-[11px] text-zinc-500">لا توجد وردية عمل مفعلة بالوقت الحالي.</p>
                <button 
                  onClick={() => setShowShiftModal(true)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 rounded text-[11px] transition inline-flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  بدء وردية جديدة (فتح الخزنة)
                </button>
              </div>
            )}
          </div>

          {/* Quick Stats Block of HMS */}
          <div className="bg-[#1A1D23] rounded p-3 border border-zinc-700/60 space-y-2">
            <h2 className="text-xs font-black text-white mb-2 pb-1.5 border-b border-zinc-700 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>إحصائيات الإشغال اليومي</span>
            </h2>
            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="bg-[#121419] p-2 rounded border border-zinc-800">
                <span className="text-[10px] text-zinc-500 block">غرف فارغة</span>
                <span className="text-emerald-400 font-black text-sm">
                  {data.rooms?.filter(r => getRoomStatus(r) === 'empty').length || 0}
                </span>
              </div>
              <div className="bg-[#121419] p-2 rounded border border-zinc-800">
                <span className="text-[10px] text-zinc-500 block">إشغال جزئي</span>
                <span className="text-orange-400 font-black text-sm">
                  {data.rooms?.filter(r => getRoomStatus(r) === 'partial').length || 0}
                </span>
              </div>
              <div className="bg-[#121419] p-2 rounded border border-zinc-800">
                <span className="text-[10px] text-zinc-500 block">مشغولة بالكامل</span>
                <span className="text-rose-400 font-black text-sm">
                  {data.rooms?.filter(r => getRoomStatus(r) === 'occupied').length || 0}
                </span>
              </div>
              <div className="bg-[#121419] p-2 rounded border border-zinc-800">
                <span className="text-[10px] text-zinc-500 block">محجوزة مسبقاً</span>
                <span className="text-yellow-400 font-black text-sm">
                  {data.rooms?.filter(r => getRoomStatus(r) === 'reserved').length || 0}
                </span>
              </div>
            </div>
          </div>

          {/* List of Recent Invoices in current session */}
          <div className="bg-[#1A1D23] rounded p-3 border border-zinc-700/60 flex-1 flex flex-col min-h-[180px]">
            <h2 className="text-xs font-black text-white mb-2 pb-1.5 border-b border-zinc-700 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>آخر الفواتير الفردية</span>
            </h2>
            <div className="space-y-1.5 overflow-y-auto flex-1 pr-1 text-[11px]">
              {data.invoices && data.invoices.length > 0 ? (
                data.invoices.slice(-5).map(inv => (
                  <div 
                    key={inv.id} 
                    onClick={() => setViewingInvoice(inv)}
                    className="p-2 bg-[#121419] hover:bg-[#20242D] border border-zinc-800 hover:border-zinc-700 rounded cursor-pointer transition-all flex flex-col justify-between"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-white text-right truncate max-w-[120px]">{inv.guestName}</span>
                      <span className="text-emerald-400 font-bold font-mono">{inv.amount} ج.م</span>
                    </div>
                    <div className="flex justify-between text-[10px] text-zinc-500">
                      <span>غرفة {inv.roomId} | {inv.paymentMethod === 'cash' ? 'نقدي' : inv.paymentMethod === 'instapay' ? 'إنستاباي' : 'محفظة'}</span>
                      <span>سجل {new Date(inv.createdAt).toLocaleTimeString('ar-EG', {hour:'2-digit', minute:'2-digit'})}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-zinc-600 py-6">لا توجد حركات تسوية مالية اليوم.</p>
              )}
            </div>
          </div>

          {/* Quick Database Refresher Action */}
          <button 
            onClick={fetchHMSData}
            className="w-full bg-[#1A1D23] border border-zinc-700/60 text-zinc-400 hover:text-white transition font-bold py-1.5 text-xs rounded flex items-center justify-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4 text-indigo-400" />
            <span>تحديث قاعدة البيانات</span>
          </button>
        </aside>

        {/* Central UI Workspace: Main Hotel Rooms Grid */}
        <section className="flex-1 flex flex-col bg-zinc-950 overflow-y-auto">
          
          {/* Overlapping Search results preview */}
          {searchQuery && (
            <div className="bg-[#161920] border-b border-indigo-500/20 p-4 shrink-0 shadow-lg">
              <div className="flex justify-between items-center mb-2.5">
                <h3 className="text-xs font-black text-indigo-300 uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded bg-indigo-400 animate-ping"></span>
                  نتائج البحث الشامل لـ: &quot;{searchQuery}&quot; ({activeFilteredResult.length} حجز متطابق)
                </h3>
                <button onClick={() => setSearchQuery('')} className="text-zinc-500 hover:text-white text-xs">إغلاق البحث</button>
              </div>
              
              {activeFilteredResult.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {activeFilteredResult.map(booking => {
                    const room = data.rooms.find(r => r.id === booking.roomId);
                    return (
                      <div 
                        key={booking.id}
                        onClick={() => {
                          if (room) {
                            setSelectedRoom(room);
                            setSearchQuery('');
                          }
                        }}
                        className="p-2.5 bg-[#21242E] hover:bg-[#282C38] border border-zinc-700/80 rounded cursor-pointer transition flex justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-white mb-0.5">{booking.guest.fullName}</div>
                          <div className="text-[10px] text-zinc-500 space-x-2 space-x-reverse">
                            <span>هاتف: {booking.guest.phone}</span>
                            <span>•</span>
                            <span>غرفة: <strong className="text-white">{booking.roomId}</strong></span>
                          </div>
                          <div className="text-[10px] text-indigo-400 mt-1 uppercase">
                            تاريخ الخروج المتوقع: {booking.checkOutDate}
                          </div>
                        </div>
                        <div className="flex flex-col items-end justify-between">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/10 font-bold uppercase">
                            {booking.status === 'checked_in' ? 'مقيم بالداخل' : 'محجوز مؤقت'}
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
          <div className="p-4 border-b border-white/5 bg-[#101217] flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-zinc-500 sticky top-0 z-10 shadow-md">
            <span className="flex items-center gap-1 text-white">
              <Building2 className="w-4 h-4 text-indigo-500" />
              <span>مخطط السكن الفندقي: الطابق السابع (47 غرفة 701-749)</span>
            </span>
            
            <div className="flex gap-4 items-center">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500"></span> متاحة بالكامل ({data.rooms?.filter(r => getRoomStatus(r) === 'empty').length || 0})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-orange-500"></span> حجز مشترك ({data.rooms?.filter(r => getRoomStatus(r) === 'partial').length || 0})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-rose-500"></span> مشغولة بالكامل ({data.rooms?.filter(r => getRoomStatus(r) === 'occupied').length || 0})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-yellow-500"></span> محجوزة مسبقاً ({data.rooms?.filter(r => getRoomStatus(r) === 'reserved').length || 0})</span>
            </div>
          </div>

          {/* Actual grid list of room cards */}
          <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-2">
            {data.rooms && data.rooms.map((room) => {
              const rStatus = getRoomStatus(room);
              const activeBookings = getRoomBookings(room.id);
              
              // Map room background and border colors
              let borderClass = 'border-emerald-500/30 hover:border-emerald-500';
              let statusText = 'متاح بالكامل';
              let statusColor = 'text-zinc-500';

              if (rStatus === 'occupied') {
                borderClass = 'border-rose-500/30 hover:border-rose-500 border-r-4 border-r-rose-500';
                statusText = 'مشغولة بالكامل';
                statusColor = 'text-rose-400';
              } else if (rStatus === 'partial') {
                borderClass = 'border-orange-500/30 hover:border-orange-500 border-r-4 border-r-orange-500';
                statusText = `${activeBookings.length}/${room.capacity} أسِرة مشغولة`;
                statusColor = 'text-orange-400';
              } else if (rStatus === 'reserved') {
                borderClass = 'border-yellow-500/30 hover:border-yellow-500';
                statusText = 'محجوزة مسبقاً';
                statusColor = 'text-yellow-400';
              }

              const isSelected = selectedRoom?.id === room.id;

              return (
                <div 
                  key={room.id}
                  id={`room-card-${room.id}`}
                  onClick={() => setSelectedRoom(room)}
                  className={`bg-[#14161B] border rounded p-2.5 flex flex-col justify-between cursor-pointer transition-all ${borderClass} ${isSelected ? 'ring-2 ring-indigo-500 border-transparent bg-[#1C1F28]' : 'hover:bg-[#1A1D24]'}`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-base font-black font-mono leading-none tracking-tight text-white">{room.id}</span>
                    <span className="text-[8px] px-1.5 py-0.5 bg-[#1E2129] text-zinc-400 rounded font-bold uppercase">
                      {room.type === 'single' ? 'فردي' : room.type === 'double' ? 'مزدوجـة' : room.type === 'triple' ? 'ثلاثية' : 'جناح'}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className={`text-[9px] font-bold ${statusColor} truncate`}>{statusText}</div>
                    
                    {/* Tiny guest names on card */}
                    {activeBookings.length > 0 && (
                      <div className="mt-1 text-[8px] text-zinc-500 font-normal truncate">
                        {activeBookings.map(b => b.guest.fullName.split(' ')[0]).join(' / ')}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Side: Selected Room Details, Dynamic Occupants & Reservation panel */}
        <aside className="w-96 bg-[#16181F] border-r border-white/5 flex flex-col shadow-2xl overflow-y-auto">
          {selectedRoom ? (
            <div className="flex flex-col h-full">
              
              {/* Selected Room Header info */}
              <div className="p-4 border-b border-white/5 bg-[#21242D] relative">
                <button 
                  onClick={() => setSelectedRoom(null)} 
                  className="absolute left-3 top-3.5 text-zinc-500 hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black font-mono text-indigo-400">{selectedRoom.id}</span>
                  <div>
                    <h3 className="font-black text-sm text-white">{getRoomTypeName(selectedRoom.type)}</h3>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-tighter mt-0.5">
                      الطابق السابع • قدرة مأوى: {selectedRoom.capacity} أسرة
                    </p>
                  </div>
                </div>
              </div>

              {/* Occupants list block */}
              <div className="p-4 border-b border-white/5 bg-zinc-900/40">
                <h4 className="text-[10px] font-black uppercase text-zinc-400 mb-2.5 tracking-wider">
                  الأشخاص والأسرة المشغولة حالياً بالداخل:
                </h4>
                
                {getRoomBookings(selectedRoom.id).length > 0 ? (
                  <div className="space-y-2">
                    {getRoomBookings(selectedRoom.id).map((booking) => (
                      <div 
                        key={booking.id}
                        className="bg-[#1C1F26] p-3 rounded border border-zinc-700/80 relative overflow-hidden flex flex-col justify-between"
                      >
                        <div className="absolute top-0 right-0 h-full w-1.5 bg-rose-500"></div>
                        <div className="flex justify-between items-start text-[10px] mb-1">
                          <span className="text-indigo-300 font-bold">
                            {booking.bookingType === 'full_room' ? 'كامل الغرفة' : `السرير رقم ${Number(booking.bedIndex) + 1}`}
                          </span>
                          <span className="text-[9px] text-zinc-500">رقم الحجز: {booking.id}</span>
                        </div>
                        <div className="text-xs font-bold text-white">{booking.guest.fullName}</div>
                        <div className="text-[10px] text-zinc-400 mt-1">تاريخ الميلاد: {booking.guest.dob} | الرقم القومي: {booking.guest.nationalId}</div>
                        <div className="text-[10px] text-zinc-400">الهاتف: {booking.guest.phone}</div>
                        
                        <div className="mt-2.5 pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[10px]">
                          <div className="text-rose-400">تاريخ الخروج: {booking.checkOutDate}</div>
                          <button 
                            onClick={() => setCheckoutBooking(booking)}
                            className="bg-rose-500/20 hover:bg-rose-600 border border-rose-500/40 text-rose-300 hover:text-white px-2 py-1 rounded text-[9px] font-bold font-sans tracking-wide transition-all"
                          >
                            تسجيل المغادرة (تفويت الحساب)
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-2.5 text-center text-xs text-zinc-500 border border-zinc-800 border-dashed rounded">
                    الغرفة فارغة تماماً بالوقت الحالي، لا يوجد نزلاء مقيمين.
                  </div>
                )}
              </div>

              {/* Dynamic Rates Display card */}
              <div className="p-4 border-b border-white/5 bg-zinc-950/40 space-y-1.5 text-xs text-zinc-400">
                <span className="text-[10px] font-black uppercase text-zinc-500 block tracking-wider mb-1">تسعيرة الغرفة والأسرة المعتمدة:</span>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-[#14161C] p-2 rounded border border-zinc-800/80">
                    <span className="text-[9px] text-zinc-500 block">يومي عادي:</span>
                    <span className="text-white font-mono font-bold">{selectedRoom.price_full_daily} ج.م / ليلة</span>
                  </div>
                  <div className="bg-[#14161C] p-2 rounded border border-zinc-805">
                    <span className="text-[9px] text-zinc-500 block">شركات اليومي:</span>
                    <span className="text-white font-mono font-bold">{selectedRoom.price_full_corporate} ج.م</span>
                  </div>
                  <div className="bg-[#14161C] p-2 rounded border border-zinc-800/80">
                    <span className="text-[9px] text-zinc-500 block">أساس شهري (متوسط يومي):</span>
                    <span className="text-white font-mono font-bold">{selectedRoom.price_full_monthly} ج.م</span>
                  </div>
                  {selectedRoom.price_bed_daily > 0 && (
                    <div className="bg-indigo-950/20 p-2 rounded border border-indigo-900/30 col-span-2">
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
                <h4 className="text-xs font-black text-white pb-1 border-b border-zinc-800/80 flex items-center gap-1.5">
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
                      className={`py-1.5 rounded font-bold border transition ${bookingType === 'full_room' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-[#14161C] border-[#222] text-zinc-400'}`}
                    >
                      كامل الغرفة
                    </button>
                    <button 
                      type="button"
                      disabled={selectedRoom.type === 'single'}
                      onClick={() => setBookingType('shared_bed')}
                      className={`py-1.5 rounded font-bold border transition ${selectedRoom.type === 'single' ? 'opacity-40 cursor-not-allowed' : ''} ${bookingType === 'shared_bed' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-[#14161C] border-[#222] text-indigo-400/80'}`}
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
                            className={`flex-1 py-1.5 rounded text-[11px] font-black border transition-all ${isBedOccupied ? 'bg-rose-950/20 border-rose-900/40 text-rose-500 cursor-not-allowed' : isChosen ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-[#14161C] border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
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
                  
                  <div>
                    <input 
                      type="text" 
                      required
                      placeholder="الاسم الرباعي الكامل للنزيل..." 
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full bg-[#121419] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-sans"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <input 
                        type="text" 
                        required
                        maxLength={14}
                        placeholder="الرقم القومي (14 رقم البطاقة)" 
                        value={guestNationalId}
                        onChange={(e) => setGuestNationalId(e.target.value)}
                        className="w-full bg-[#121419] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono tracking-wider"
                      />
                    </div>
                    <div>
                      <input 
                        type="tel" 
                        required
                        placeholder="رقم الهاتف الخلوي" 
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        className="w-full bg-[#121419] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] text-zinc-500 block mb-0.5">تاريخ الميلاد:</label>
                      <input 
                        type="date" 
                        required
                        value={guestDob}
                        onChange={(e) => setGuestDob(e.target.value)}
                        className="w-full bg-[#121419] border border-zinc-800 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-zinc-500 block mb-0.5">الجنس:</label>
                      <select 
                        value={guestGender}
                        onChange={(e: any) => setGuestGender(e.target.value)}
                        className="w-full bg-[#121419] border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="male">ذكر</option>
                        <option value="female">أنثى</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1">
                    <input 
                      type="text" 
                      placeholder="الجنسية" 
                      value={guestNationality}
                      onChange={(e) => setGuestNationality(e.target.value)}
                      className="w-full bg-[#121419] border border-zinc-800 rounded px-2 py-1 text-[11px] focus:outline-none text-white focus:border-indigo-500"
                    />
                    <input 
                      type="text" 
                      placeholder="المهنة لو وجدت" 
                      value={guestProfession}
                      onChange={(e) => setGuestProfession(e.target.value)}
                      className="w-full bg-[#121419] border border-zinc-800 rounded px-2 py-1 text-[11px] focus:outline-none text-white focus:border-indigo-500"
                    />
                    <select 
                      value={guestGovernorate}
                      onChange={(e) => setGuestGovernorate(e.target.value)}
                      className="w-full bg-[#121419] border border-zinc-800 rounded px-2 py-1 text-[11px] focus:outline-none text-zinc-400 focus:border-indigo-500"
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
                      <option value="خارج مصر">أجنبي / مغترب</option>
                    </select>
                  </div>

                  <div>
                    <input 
                      type="text" 
                      placeholder="عنوان المراسلات التفصيلي للنزيل..." 
                      value={guestAddress}
                      onChange={(e) => setGuestAddress(e.target.value)}
                      className="w-full bg-[#121419] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Accomodation Dates Section */}
                <div className="space-y-2 pt-1">
                  <span className="text-[10px] font-black uppercase text-zinc-500 block tracking-wider">تفاصيل الإقامة والتواريخ:</span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] text-zinc-500 block mb-0.5">تاريخ الدخول:</label>
                      <input 
                        type="date" 
                        required
                        value={checkInDate}
                        onChange={(e) => setCheckInDate(e.target.value)}
                        className="w-full bg-[#121419] border border-zinc-800 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-indigo-500 font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-zinc-500 block mb-0.5">تاريخ الخروج:</label>
                      <input 
                        type="date" 
                        required
                        value={checkOutDate}
                        onChange={(e) => setCheckOutDate(e.target.value)}
                        className="w-full bg-[#121419] border border-zinc-800 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-indigo-500 font-sans"
                      />
                    </div>
                  </div>
                </div>

                {/* Rate Type options */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-500 font-bold block">مخطط السعر المطلوب للزائر:</label>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <label className="flex items-center gap-1.5 p-1.5 bg-[#121419] rounded border border-zinc-800 cursor-pointer hover:bg-zinc-900">
                      <input 
                        type="radio" 
                        name="rate_type" 
                        checked={rateType === 'daily'}
                        onChange={() => setRateType('daily')}
                        className="accent-indigo-600"
                      />
                      <span>السعر اليومي الافتراضي</span>
                    </label>
                    <label className="flex items-center gap-1.5 p-1.5 bg-[#121419] rounded border border-zinc-800 cursor-pointer hover:bg-zinc-900">
                      <input 
                        type="radio" 
                        name="rate_type" 
                        checked={rateType === 'corporate'}
                        onChange={() => setRateType('corporate')}
                        className="accent-indigo-600"
                      />
                      <span>سعر خصم الشركات</span>
                    </label>
                    <label className="flex items-center gap-1.5 p-1.5 bg-[#121419] rounded border border-zinc-800 cursor-pointer hover:bg-zinc-900">
                      <input 
                        type="radio" 
                        name="rate_type" 
                        checked={rateType === 'monthly'}
                        onChange={() => setRateType('monthly')}
                        className="accent-indigo-600"
                      />
                      <span>الموازنة على المدى الطويل (شهري)</span>
                    </label>
                    <label className="flex items-center gap-1.5 p-1.5 bg-[#121419] rounded border border-zinc-800 cursor-pointer hover:bg-zinc-900 col-span-1">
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
                        className="w-full bg-[#121419] border border-indigo-500/55 rounded px-2.5 py-1 text-xs text-white focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* Subtotal preview Card before submit */}
                <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] text-zinc-400 font-bold uppercase">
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
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-6 text-center text-zinc-500 space-y-3 select-none">
              <Building2 className="w-12 h-12 text-zinc-700 stroke-[1.5]" />
              <div>
                <h3 className="font-bold text-sm text-zinc-400">يرجى الاختيار من مخطط الغرف</h3>
                <p className="text-[11px] text-zinc-500 mt-1 max-w-[200px] leading-relaxed mx-auto">
                  انقر على أي رقم غرفة من على المخطط العام لعرض كافة الأسِرة، وتسكين النزلاء، وتصفية الإيصالات المالية والورديات.
                </p>
              </div>
            </div>
          )}
        </aside>

      </main>

      {/* MODAL: Check-In/Check-Out active Shift Start */}
      {showShiftModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-xs">
          <div className="bg-[#1A1D23] border border-zinc-700 rounded-lg max-w-sm w-full p-5 space-y-4">
            <div className="flex justify-between items-start pb-2 border-b border-zinc-800">
              <h3 className="font-black text-sm text-white">بدء وردية جديدة (فتح الخزنة والصندوق)</h3>
              <button onClick={() => setShowShiftModal(false)} className="text-zinc-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleOpenShift} className="space-y-4">
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">العهدة الافتتاحية المدخلة بالصندوق (ج.م):</label>
                <input 
                  type="number" 
                  required
                  value={shiftOpeningBalance}
                  onChange={(e) => setShiftOpeningBalance(e.target.value)}
                  className="w-full bg-[#121419] border border-zinc-700 rounded px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
                  placeholder="مثال: 5000"
                />
              </div>
              <p className="text-[10px] text-zinc-500">
                من خلال تفعيل الوردية المالية، سيتم تمكين موظفي الاستقبال لتسجيل ودعم الحجوزات، تحصيل المبالغ، وإصدار الفواتير الفردية للسرير المشترك أو الغرفة بالكامل.
              </p>
              <div className="flex gap-2">
                <button 
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded text-xs transition"
                >
                  فتح الصندوق والبدء
                </button>
                <button 
                  type="button"
                  onClick={() => setShowShiftModal(false)}
                  className="px-4 bg-zinc-850 border border-zinc-700 text-zinc-400 text-xs rounded hover:bg-zinc-800 transition"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Close Shift settlement and cash calculation */}
      {showCloseShiftModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-xs">
          <div className="bg-[#1A1D23] border border-zinc-700 rounded-lg max-w-sm w-full p-5 space-y-4">
            <div className="flex justify-between items-start pb-2 border-b border-zinc-800">
              <h3 className="font-black text-sm text-white">إغلاق وتسوية وردية الصندوق</h3>
              <button onClick={() => setShowCloseShiftModal(false)} className="text-zinc-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {activeShift && (
              <div className="p-3 bg-[#121419] rounded border border-zinc-800 space-y-1 text-xs">
                <div className="flex justify-between"><span className="text-zinc-400">العهدة الابتدائية:</span><span className="text-white font-bold">{activeShift.openingBalance} ج.م</span></div>
                <div className="flex justify-between"><span className="text-zinc-400">التحصيلات:</span><span className="text-emerald-400 font-bold">+{activeShift.paymentsReceived} ج.م</span></div>
                <div className="flex justify-between"><span className="text-zinc-400">المسحوبات:</span><span className="text-rose-400 font-bold">-{activeShift.withdrawals} ج.م</span></div>
                <div className="pt-1.5 border-t border-zinc-800 flex justify-between font-bold text-indigo-300">
                  <span>العهدة المتوقعة بالصندوق:</span>
                  <span>{activeShift.expectedCash} ج.م</span>
                </div>
              </div>
            )}

            <form onSubmit={handleCloseShift} className="space-y-4">
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">المبلغ الفعلي الحقيقي الموجود بأدراج الصندوق (ج.م):</label>
                <input 
                  type="number" 
                  required
                  value={shiftClosingBalance}
                  onChange={(e) => setShiftClosingBalance(e.target.value)}
                  className="w-full bg-[#121419] border border-zinc-700 rounded px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
                  placeholder="أدخل المبلغ الفعلي للمطابقة"
                />
              </div>
              <p className="text-[10px] text-zinc-500">
                سيقوم النظام تلقائياً وبشكل دوري بحساب العجز أو الزيادة في العهدة وتسجيل الإغلاق بأمان.
              </p>
              <div className="flex gap-2">
                <button 
                  type="submit"
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 rounded text-xs transition"
                >
                  تأكيد الإغلاق والتسليم
                </button>
                <button 
                  type="button"
                  onClick={() => setShowCloseShiftModal(false)}
                  className="px-4 bg-zinc-850 border border-zinc-700 text-zinc-400 text-xs rounded hover:bg-zinc-800 transition"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Record withdrawing daily expenses */}
      {showWithdrawalModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-xs">
          <div className="bg-[#1A1D23] border border-zinc-700 rounded-lg max-w-sm w-full p-5 space-y-4">
            <div className="flex justify-between items-start pb-2 border-b border-zinc-800">
              <h3 className="font-black text-sm text-white">تسجيل مسحوبات / مصروفات يومية</h3>
              <button onClick={() => setShowWithdrawalModal(false)} className="text-zinc-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddWithdrawal} className="space-y-4">
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">قيمة المصروف المطلوب سحبه (ج.م):</label>
                <input 
                  type="number" 
                  required
                  value={withdrawalAmount}
                  onChange={(e) => setWithdrawalAmount(e.target.value)}
                  className="w-full bg-[#121419] border border-zinc-700 rounded px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
                  placeholder="مثال: 150"
                />
              </div>
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">سبب صرف واستخدام العهدة المالية:</label>
                <textarea 
                  required
                  value={withdrawalReason}
                  onChange={(e) => setWithdrawalReason(e.target.value)}
                  className="w-full bg-[#121419] border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 h-20"
                  placeholder="يرجى كتابة الشرح بالتفصيل لغرض الحوكمة والتدقيق، مثال: توريدات ونثرية..."
                ></textarea>
              </div>
              <div className="flex gap-2">
                <button 
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded text-xs transition"
                >
                  قيد المسحوبات المباشرة
                </button>
                <button 
                  type="button"
                  onClick={() => setShowWithdrawalModal(false)}
                  className="px-4 bg-zinc-850 border border-zinc-700 text-zinc-400 text-xs rounded hover:bg-zinc-800 transition"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Active Checkout Options dialog */}
      {checkoutBooking && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-xs">
          <div className="bg-[#1A1D23] border border-zinc-700 rounded-lg max-w-sm w-full p-5 space-y-4">
            <div className="flex justify-between items-start pb-2 border-b border-zinc-800">
              <h3 className="font-black text-sm text-white">إنهاء إقامة زائر وتسجيل المغادرة</h3>
              <button onClick={() => setCheckoutBooking(null)} className="text-zinc-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-2 text-xs">
              <p className="text-zinc-400">يرجى مراجعة بيانات نزيل الحساب قبل إصدار الفاتورة المنفصلة:</p>
              <div className="bg-[#121419] p-3 rounded border border-zinc-800 space-y-1">
                <div>الاسم: <strong className="text-white">{checkoutBooking.guest.fullName}</strong></div>
                <div>رقم الغرفة: <strong className="text-white">{checkoutBooking.roomId}</strong></div>
                {checkoutBooking.bookingType === 'shared_bed' && (
                  <div>حجز سرير: <strong className="text-white">سرير رقم {Number(checkoutBooking.bedIndex) + 1}</strong></div>
                )}
                <div>فترة الإقامة: <strong className="text-zinc-300">{checkoutBooking.checkInDate} إلى {checkoutBooking.checkOutDate}</strong></div>
                <div className="pt-2 border-t border-zinc-800 mt-2 flex justify-between text-sm font-black text-emerald-400 font-mono">
                  <span>إجمالي الحساب المستحق للتصفية:</span>
                  <span>{checkoutBooking.totalAmount} ج.م</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[11px] text-zinc-400 block font-bold">طريقة تحصيل وتصفية الأموال المقبولة:</label>
              <div className="grid grid-cols-3 gap-2">
                <button 
                  onClick={() => setCheckoutPaymentMethod('cash')}
                  className={`py-2 rounded font-bold border text-xs transition ${checkoutPaymentMethod === 'cash' ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-[#121419] border-zinc-850 text-zinc-400'}`}
                >
                  نقدي (كاش)
                </button>
                <button 
                  onClick={() => setCheckoutPaymentMethod('instapay')}
                  className={`py-2 rounded font-bold border text-xs transition ${checkoutPaymentMethod === 'instapay' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-[#121419] border-zinc-850 text-indigo-400'}`}
                >
                  أنستاباي
                </button>
                <button 
                  onClick={() => setCheckoutPaymentMethod('wallet')}
                  className={`py-2 rounded font-bold border text-xs transition ${checkoutPaymentMethod === 'wallet' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-[#121419] border-zinc-850 text-indigo-400'}`}
                >
                  محفظة مالية
                </button>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button 
                onClick={() => handleCheckout(checkoutBooking.id)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded text-xs transition flex items-center justify-center gap-1"
              >
                <Check className="w-4 h-4" />
                تحصيل وتصفية الحساب
              </button>
              <button 
                onClick={() => setCheckoutBooking(null)}
                className="px-4 bg-zinc-850 border border-zinc-700 text-zinc-400 text-xs rounded hover:bg-zinc-800 transition"
              >
                تراجع
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE WORKSPACE: Individual receipt invoice generator overlay */}
      {viewingInvoice && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center z-50 p-4 overflow-y-auto backdrop-blur-xs">
          <div className="bg-[#1A1D23] border border-zinc-700 rounded-lg max-w-md w-full p-6 space-y-4 print-invoice-card relative">
            
            {/* Control bar */}
            <div className="flex justify-between items-center pb-3 border-b border-zinc-800 print:hidden">
              <h3 className="font-black text-sm text-white flex items-center gap-1.5">
                <Check className="text-emerald-400 w-4 h-4" />
                <span>إيصال تصفية حساب الفاتورة المعتمد</span>
              </h3>
              <div className="flex gap-1.5">
                <button 
                  onClick={() => handlePrint(viewingInvoice.id)}
                  className="bg-[#242A36] border border-zinc-700 text-white text-[11px] font-bold px-2.5 py-1.5 rounded flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  طباعة الإيصال
                </button>
                <button onClick={() => setViewingInvoice(null)} className="text-zinc-500 hover:text-white p-1">
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Print Container area */}
            <div id={`invoice-print-area-${viewingInvoice.id}`} className="text-zinc-850 bg-white p-6 rounded shadow-inner text-xs font-sans print:p-0 print:shadow-none">
              
              {/* Hotel Header block */}
              <div className="text-center pb-4 border-b border-zinc-300">
                <h4 className="text-base font-black text-zinc-900">نزيل لفروق حجز وإقامة الفنادق والسكن المشترك</h4>
                <p className="text-[10px] text-zinc-500">العنوان: طوابق الطابق السابع (701-749) | القاهرة، جمهورية مصر العربية</p>
                <p className="text-[9px] text-zinc-400 mt-1">تاريخ الإصدار: {new Date(viewingInvoice.createdAt).toLocaleString('ar-EG')}</p>
              </div>

              {/* Bill to metadata */}
              <div className="py-4 space-y-2 border-b border-zinc-200 text-[11px] text-zinc-800">
                <div className="flex justify-between">
                  <span>موجّه إلى النزيل:</span>
                  <span className="font-bold text-zinc-950">{viewingInvoice.guestName}</span>
                </div>
                <div className="flex justify-between">
                  <span>الرقم القومي (14 رقماً):</span>
                  <span className="font-mono">{viewingInvoice.nationalId}</span>
                </div>
                <div className="flex justify-between">
                  <span>حساب المبيت لغرفة:</span>
                  <span className="font-bold text-zinc-950">
                    غرفة {viewingInvoice.roomId} 
                    {viewingInvoice.bookingType === 'shared_bed' ? ` (سرير فردي رقم ${Number(viewingInvoice.bedIndex) + 1})` : " (غرفة بالكامل)"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>من تاريخ الدخول:</span>
                  <span>{viewingInvoice.checkInDate}</span>
                </div>
                <div className="flex justify-between">
                  <span>إلى تاريخ المغادرة:</span>
                  <span>{viewingInvoice.checkOutDate}</span>
                </div>
              </div>

              {/* Total calculations */}
              <div className="pt-4 space-y-3">
                <div className="flex justify-between text-zinc-700">
                  <span>طريقة سداد الرسوم:</span>
                  <span className="font-bold">
                    {viewingInvoice.paymentMethod === 'cash' ? 'نقدي (كاش)' : viewingInvoice.paymentMethod === 'instapay' ? 'إنستاباي (InstaPay)' : 'محفظة إلكترونية'}
                  </span>
                </div>

                <div className="p-3 bg-zinc-100 rounded border border-zinc-200 flex justify-between items-center">
                  <span className="text-xs font-extrabold text-zinc-800">إجمالي المبلغ المسدد والذمة المالية:</span>
                  <span className="text-lg font-black text-zinc-950 font-mono">{viewingInvoice.amount} ج.م</span>
                </div>
              </div>

              {/* Signatures */}
              <div className="mt-8 pt-6 border-t border-zinc-200 flex justify-between text-[10px] text-zinc-500">
                <div className="text-right">توقيع موظف الاستقبال: _______________</div>
                <div className="text-left">ختم الفندق الرسمي المعتمد</div>
              </div>

            </div>

            <p className="text-center text-[10px] text-zinc-500 print:hidden">
              انقر على &quot;طباعة الإيصال&quot; لإرسال الأمر إلى الطابعة الفندقية مباشرة.
            </p>
          </div>
        </div>
      )}

      {/* High Density Layout Footer bar */}
      <footer className="h-10 bg-[#14161C] border-t border-white/5 flex items-center px-6 justify-between text-[11px] font-mono text-zinc-500 shrink-0 z-10 select-none">
        <div>مستضيف النظام: <span className="text-zinc-300">خوادم Node.js HMS</span></div>
        <div className="flex gap-6">
          <div>النظام الداخلي: <span className="text-zinc-300">علائقي علوي 47 غرفة</span></div>
          <div>سرعة استجابة العمليات: <span className="text-emerald-500">لحظية (25 ملي ثانية)</span></div>
        </div>
        <div className="flex items-center gap-1.5 font-bold">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
          <span className="text-[#E0E2E6]">حالة النظام الفندقي: جاهز للتسكين اليومي</span>
        </div>
      </footer>

    </div>
  );
}
