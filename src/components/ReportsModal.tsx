/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef } from 'react';
import { X, BarChart3, FileDown, FileSpreadsheet } from 'lucide-react';
import { Invoice, Withdrawal, Booking } from '../types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';
import DateField from './DateField';

export interface ReportData {
  invoices: Invoice[];
  withdrawals: Withdrawal[];
  newBookingsCount: number;
  cancelledBookings: Booking[];
  cancelledCount: number;
  totalRevenue: number;
  totalWithdrawals: number;
  netCash: number;
  byPaymentMethod: { cash: number; instapay: number; wallet: number };
}

interface ReportsModalProps {
  mode: 'daily' | 'monthly';
  onModeChange: (mode: 'daily' | 'monthly') => void;
  date: string;
  onDateChange: (value: string) => void;
  month: string;
  onMonthChange: (value: string) => void;
  loading: boolean;
  error: string | null;
  data: ReportData | null;
  onClose: () => void;
}

export default function ReportsModal({
  mode, onModeChange, date, onDateChange, month, onMonthChange, loading, error, data, onClose
}: ReportsModalProps) {
  const exportRef = useRef<HTMLDivElement>(null);
  const periodLabel = mode === 'daily' ? date : month;

  const paymentMethodLabel = (m: 'cash' | 'instapay' | 'wallet') =>
    m === 'cash' ? 'نقدي (كاش)' : m === 'instapay' ? 'إنستاباي' : 'محفظة إلكترونية';

  const bookingTypeLabel = (t: 'full_room' | 'shared_bed') =>
    t === 'full_room' ? 'كامل الغرفة' : 'سرير مشترك';

  const nightsBetween = (checkIn: string, checkOut: string) =>
    Math.max(1, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)));

  // Tags every numeric cell in a column range with an Egyptian-pound currency format
  const formatCurrencyColumn = (sheet: XLSX.WorkSheet, col: number, startRow: number, endRow: number) => {
    for (let r = startRow; r <= endRow; r++) {
      const cell = sheet[XLSX.utils.encode_cell({ r, c: col })];
      if (cell && typeof cell.v === 'number') {
        cell.z = '#,##0.00" ج.م"';
      }
    }
  };

  const handleExportExcel = () => {
    if (!data) return;
    const generatedAt = new Date().toLocaleString('ar-EG');
    const periodTitle = mode === 'daily' ? `تقرير يومي — ${date}` : `تقرير شهري — ${month}`;
    const avgInvoice = data.invoices.length ? Math.round(data.totalRevenue / data.invoices.length) : 0;

    // --- Summary sheet ---
    const summarySheet = XLSX.utils.aoa_to_sheet([
      [`نزيل - تقرير الإيرادات والتشغيل | ${periodTitle}`],
      [`تاريخ إصدار التقرير: ${generatedAt}`],
      [],
      ['البيان', 'القيمة'],
      ['إجمالي الفواتير المحصلة (ج.م)', data.totalRevenue],
      ['عدد الفواتير', data.invoices.length],
      ['متوسط قيمة الفاتورة (ج.م)', avgInvoice],
      ['إجمالي المسحوبات والمصروفات (ج.م)', data.totalWithdrawals],
      ['عدد عمليات السحب', data.withdrawals.length],
      ['صافي النقدية (ج.م)', data.netCash],
      ['عدد الحجوزات الجديدة', data.newBookingsCount],
      ['عدد الحجوزات الملغاة (بدون دفع)', data.cancelledCount],
      ['نقدي (كاش) (ج.م)', data.byPaymentMethod.cash],
      ['إنستاباي (ج.م)', data.byPaymentMethod.instapay],
      ['محفظة إلكترونية (ج.م)', data.byPaymentMethod.wallet],
    ]);
    summarySheet['!cols'] = [{ wch: 38 }, { wch: 20 }];
    summarySheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 1 } },
    ];
    formatCurrencyColumn(summarySheet, 1, 4, 4);
    formatCurrencyColumn(summarySheet, 1, 6, 7);
    formatCurrencyColumn(summarySheet, 1, 9, 9);
    formatCurrencyColumn(summarySheet, 1, 12, 14);

    // --- Invoices sheet ---
    const invoiceHeaderRow = ['م', 'رقم الفاتورة', 'الغرفة', 'نوع الحجز', 'النزيل', 'الرقم القومي', 'تاريخ الدخول', 'تاريخ الخروج', 'طريقة السداد', 'المبلغ', 'تاريخ تحرير الفاتورة'];
    const invoiceRows = data.invoices.map((inv, i) => [
      i + 1, inv.id, inv.roomId, bookingTypeLabel(inv.bookingType), inv.guestName, inv.nationalId,
      inv.checkInDate, inv.checkOutDate, paymentMethodLabel(inv.paymentMethod), inv.amount,
      new Date(inv.createdAt).toLocaleString('ar-EG'),
    ]);
    const invoiceTotalRowIndex = invoiceRows.length + 2; // header(0) + data rows + 1 blank row
    const invoicesSheet = XLSX.utils.aoa_to_sheet([
      invoiceHeaderRow,
      ...invoiceRows,
      [],
      ['', '', '', '', '', '', '', '', 'الإجمالي', data.totalRevenue, ''],
    ]);
    invoicesSheet['!cols'] = [{ wch: 4 }, { wch: 14 }, { wch: 8 }, { wch: 12 }, { wch: 22 }, { wch: 16 }, { wch: 12 }, { wch: 12 }, { wch: 16 }, { wch: 14 }, { wch: 20 }];
    formatCurrencyColumn(invoicesSheet, 9, 1, invoiceTotalRowIndex);

    // --- Withdrawals sheet ---
    const withdrawalRows = data.withdrawals.map((w, i) => [i + 1, w.amount, w.reason, new Date(w.createdAt).toLocaleString('ar-EG')]);
    const withdrawalTotalRowIndex = withdrawalRows.length + 2;
    const withdrawalsSheet = XLSX.utils.aoa_to_sheet([
      ['م', 'المبلغ', 'السبب', 'تاريخ ووقت السحب'],
      ...withdrawalRows,
      [],
      ['', data.totalWithdrawals, 'الإجمالي', ''],
    ]);
    withdrawalsSheet['!cols'] = [{ wch: 4 }, { wch: 14 }, { wch: 42 }, { wch: 20 }];
    formatCurrencyColumn(withdrawalsSheet, 1, 1, withdrawalTotalRowIndex);

    // --- Cancelled reservations sheet ---
    const cancelledRows = data.cancelledBookings.map((b, i) => [
      i + 1, b.id, b.roomId, bookingTypeLabel(b.bookingType), b.guest.fullName, b.guest.phone,
      b.checkInDate, b.checkOutDate, nightsBetween(b.checkInDate, b.checkOutDate), b.totalAmount,
      b.cancelledAt ? new Date(b.cancelledAt).toLocaleString('ar-EG') : '—',
    ]);
    const lostRevenue = data.cancelledBookings.reduce((sum, b) => sum + b.totalAmount, 0);
    const cancelledTotalRowIndex = cancelledRows.length + 2;
    const cancelledSheet = XLSX.utils.aoa_to_sheet([
      ['م', 'رقم الحجز', 'الغرفة', 'نوع الحجز', 'النزيل', 'الهاتف', 'تاريخ الدخول المخطط', 'تاريخ الخروج المخطط', 'عدد الليالي', 'القيمة المتوقعة', 'تاريخ ووقت الإلغاء'],
      ...cancelledRows,
      [],
      ['', '', '', '', '', '', '', '', 'إجمالي القيمة الضائعة', lostRevenue, ''],
    ]);
    cancelledSheet['!cols'] = [{ wch: 4 }, { wch: 14 }, { wch: 8 }, { wch: 12 }, { wch: 22 }, { wch: 14 }, { wch: 16 }, { wch: 16 }, { wch: 10 }, { wch: 16 }, { wch: 20 }];
    formatCurrencyColumn(cancelledSheet, 9, 1, cancelledTotalRowIndex);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'ملخص التقرير');
    XLSX.utils.book_append_sheet(workbook, invoicesSheet, 'تفاصيل الفواتير');
    XLSX.utils.book_append_sheet(workbook, withdrawalsSheet, 'المسحوبات والمصروفات');
    XLSX.utils.book_append_sheet(workbook, cancelledSheet, 'الحجوزات الملغاة');
    XLSX.writeFile(workbook, `تقرير-${mode === 'daily' ? 'يومي' : 'شهري'}-${periodLabel}.xlsx`);
  };

  const handleExportPDF = async () => {
    if (!exportRef.current) return;

    // Scrollable boxes (the invoice list, and the modal panel itself) clip their content
    // to the visible scroll area — expand them so the capture includes everything, not
    // just what's currently scrolled into view.
    const panel = exportRef.current.closest('.overflow-y-auto') as HTMLElement | null;
    const innerScrollers: HTMLElement[] = Array.from(exportRef.current.querySelectorAll('.overflow-y-auto'));
    const affected: HTMLElement[] = panel ? [panel, ...innerScrollers] : innerScrollers;
    const originalStyles = affected.map(el => ({ el, maxHeight: el.style.maxHeight, overflow: el.style.overflow }));
    affected.forEach(el => { el.style.maxHeight = 'none'; el.style.overflow = 'visible'; });

    try {
      const canvas = await html2canvas(exportRef.current, { scale: 2, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position -= pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save(`تقرير-${mode === 'daily' ? 'يومي' : 'شهري'}-${periodLabel}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
      alert('تعذر تصدير التقرير كملف PDF. يرجى المحاولة مرة أخرى.');
    } finally {
      originalStyles.forEach(({ el, maxHeight, overflow }) => {
        el.style.maxHeight = maxHeight;
        el.style.overflow = overflow;
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-xs">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg max-w-2xl w-full p-5 space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex justify-between items-start pb-2 border-b border-[var(--border-soft)]">
          <h3 className="font-black text-sm text-[var(--text-strong)] flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-indigo-400" />
            التقارير المالية والتشغيلية
          </h3>
          <div className="flex items-center gap-2">
            {!loading && !error && data && (
              <>
                <button
                  onClick={handleExportExcel}
                  className="flex items-center gap-1 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-600/30 rounded px-2 py-1 text-[10px] font-bold transition"
                  title="تصدير Excel"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  Excel
                </button>
                <button
                  onClick={handleExportPDF}
                  className="flex items-center gap-1 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-600/30 rounded px-2 py-1 text-[10px] font-bold transition"
                  title="تصدير PDF"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  PDF
                </button>
              </>
            )}
            <button onClick={onClose} className="text-zinc-500 hover:text-[var(--text-strong)]">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Period selector */}
        <div className="flex items-center gap-3">
          <div className="flex bg-[var(--surface-alt)] border border-[var(--border)] rounded overflow-hidden">
            <button
              onClick={() => onModeChange('daily')}
              className={`px-3 py-1.5 text-[11px] font-bold transition ${mode === 'daily' ? 'bg-indigo-600 text-white' : 'text-[var(--text-faint)] hover:text-white'}`}
            >
              تقرير يومي
            </button>
            <button
              onClick={() => onModeChange('monthly')}
              className={`px-3 py-1.5 text-[11px] font-bold transition ${mode === 'monthly' ? 'bg-indigo-600 text-white' : 'text-[var(--text-faint)] hover:text-white'}`}
            >
              تقرير شهري
            </button>
          </div>

          {mode === 'daily' ? (
            <DateField
              value={date}
              onChange={onDateChange}
              className="w-32"
            />
          ) : (
            <input
              type="month"
              dir="ltr"
              value={month}
              onChange={(e) => onMonthChange(e.target.value)}
              className="bg-[var(--surface-alt)] border border-[var(--border)] rounded px-2.5 py-1.5 text-[11px] text-[var(--text-strong)] focus:outline-none focus:border-indigo-500"
            />
          )}
        </div>

        {loading && (
          <p className="text-[11px] text-zinc-500 text-center py-6">جاري تحميل التقرير من الخادم...</p>
        )}

        {!loading && error && (
          <p className="text-[11px] text-rose-400 text-center py-6">{error}</p>
        )}

        {!loading && !error && data && (
          <div ref={exportRef} className="space-y-4">
            {/* Summary cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-center">
              <div className="bg-[var(--surface-alt)] p-3 rounded border border-[var(--border-soft)]">
                <span className="text-[10px] text-zinc-500 block mb-1">إجمالي الفواتير المحصلة</span>
                <span className="text-emerald-400 font-black text-base font-mono">{data.totalRevenue.toLocaleString('ar-EG')} ج.م</span>
                <span className="text-[10px] text-zinc-500 block mt-1">{data.invoices.length} فاتورة</span>
              </div>
              <div className="bg-[var(--surface-alt)] p-3 rounded border border-[var(--border-soft)]">
                <span className="text-[10px] text-zinc-500 block mb-1">إجمالي المسحوبات والمصروفات</span>
                <span className="text-rose-400 font-black text-base font-mono">{data.totalWithdrawals.toLocaleString('ar-EG')} ج.م</span>
                <span className="text-[10px] text-zinc-500 block mt-1">{data.withdrawals.length} عملية</span>
              </div>
              <div className="bg-[var(--surface-alt)] p-3 rounded border border-[var(--border-soft)]">
                <span className="text-[10px] text-zinc-500 block mb-1">صافي النقدية</span>
                <span className={`font-black text-base font-mono ${data.netCash >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{data.netCash.toLocaleString('ar-EG')} ج.م</span>
                <span className="text-[10px] text-zinc-500 block mt-1">{data.newBookingsCount} حجز جديد</span>
              </div>
              <div className="bg-[var(--surface-alt)] p-3 rounded border border-amber-700/40">
                <span className="text-[10px] text-zinc-500 block mb-1">الحجوزات الملغاة</span>
                <span className="text-amber-400 font-black text-base font-mono">{data.cancelledCount}</span>
                <span className="text-[10px] text-zinc-500 block mt-1">بدون أي تحصيل مالي</span>
              </div>
            </div>

            {/* Payment method breakdown */}
            <div className="bg-[var(--surface-alt)] rounded border border-[var(--border-soft)] p-3">
              <h4 className="text-[11px] font-bold text-zinc-300 mb-2">توزيع الإيرادات بحسب طريقة السداد</h4>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                <div>
                  <span className="text-zinc-500 block">نقدي (كاش)</span>
                  <span className="text-[var(--text-strong)] font-bold font-mono">{data.byPaymentMethod.cash.toLocaleString('ar-EG')} ج.م</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">إنستاباي</span>
                  <span className="text-[var(--text-strong)] font-bold font-mono">{data.byPaymentMethod.instapay.toLocaleString('ar-EG')} ج.م</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">محفظة إلكترونية</span>
                  <span className="text-[var(--text-strong)] font-bold font-mono">{data.byPaymentMethod.wallet.toLocaleString('ar-EG')} ج.م</span>
                </div>
              </div>
            </div>

            {/* Invoice list within period */}
            <div className="bg-[var(--surface-alt)] rounded border border-[var(--border-soft)] p-3 max-h-56 overflow-y-auto">
              <h4 className="text-[11px] font-bold text-zinc-300 mb-2">تفاصيل الفواتير في الفترة المحددة</h4>
              {data.invoices.length > 0 ? (
                <div className="space-y-1.5 text-[11px]">
                  {data.invoices.map(inv => (
                    <div key={inv.id} className="flex justify-between items-center border-b border-[var(--border-soft)] pb-1.5">
                      <span className="text-[var(--text-faint)]">
                        {inv.id} — غرفة {inv.roomId} — {inv.guestName}
                      </span>
                      <span className="text-emerald-400 font-mono font-bold">{inv.amount.toLocaleString('ar-EG')} ج.م</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-zinc-500 text-center py-2">لا توجد فواتير في هذه الفترة.</p>
              )}
            </div>

            {/* Cancelled reservations list within period */}
            <div className="bg-[var(--surface-alt)] rounded border border-amber-700/30 p-3 max-h-56 overflow-y-auto">
              <h4 className="text-[11px] font-bold text-zinc-300 mb-2">الحجوزات الملغاة في الفترة المحددة (بدون دفع)</h4>
              {data.cancelledBookings.length > 0 ? (
                <div className="space-y-1.5 text-[11px]">
                  {data.cancelledBookings.map(b => (
                    <div key={b.id} className="flex justify-between items-center border-b border-[var(--border-soft)] pb-1.5">
                      <span className="text-[var(--text-faint)]">
                        {b.id} — غرفة {b.roomId} — {b.guest.fullName}
                      </span>
                      <span className="text-amber-400 font-mono text-[10px]">{b.checkInDate} → {b.checkOutDate}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-zinc-500 text-center py-2">لا توجد حجوزات ملغاة في هذه الفترة.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
