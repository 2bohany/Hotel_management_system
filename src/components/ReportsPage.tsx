/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef, useState } from 'react';
import { BarChart3, FileDown, FileSpreadsheet, Calendar, TrendingUp, TrendingDown, Wallet, Ban, Receipt, Clock, Filter, ChevronRight, ChevronLeft } from 'lucide-react';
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

interface ReportsPageProps {
  mode: 'daily' | 'monthly';
  onModeChange: (mode: 'daily' | 'monthly') => void;
  date: string;
  onDateChange: (value: string) => void;
  month: string;
  onMonthChange: (value: string) => void;
  loading: boolean;
  error: string | null;
  data: ReportData | null;
}

export default function ReportsPage({
  mode, onModeChange, date, onDateChange, month, onMonthChange, loading, error, data
}: ReportsPageProps) {
  const exportRef = useRef<HTMLDivElement>(null);
  const periodLabel = mode === 'daily' ? date : month;

  // Filter the report sections by transaction type
  const [txFilter, setTxFilter] = useState<'all' | 'income' | 'expense' | 'cancelled'>('all');
  const showIncome = txFilter === 'all' || txFilter === 'income';
  const showExpense = txFilter === 'all' || txFilter === 'expense';
  const showCancelled = txFilter === 'all' || txFilter === 'cancelled';

  // Pagination state per table
  const PAGE_SIZE = 15;
  const [invPage, setInvPage] = useState(0);
  const [wdPage, setWdPage] = useState(0);
  const [canPage, setCanPage] = useState(0);

  const resetPages = () => { setInvPage(0); setWdPage(0); setCanPage(0); };

  // Reusable pagination bar
  const Pager = ({ page, setPage, total }: { page: number; setPage: (p: number) => void; total: number }) => {
    const pages = Math.ceil(total / PAGE_SIZE);
    if (pages <= 1) return null;
    return (
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-[var(--border-soft)] bg-[var(--surface-sunken)]/40">
        <button
          onClick={() => setPage(Math.max(0, page - 1))}
          disabled={page === 0}
          className="flex items-center gap-1 text-[11px] font-bold text-[var(--text-faint)] hover:text-[var(--text-strong)] disabled:opacity-30 transition"
        >
          <ChevronRight className="w-3.5 h-3.5" />
          السابق
        </button>
        <span className="text-[11px] text-zinc-500 font-mono">
          {page + 1} / {pages} <span className="text-zinc-600">({total} سجل)</span>
        </span>
        <button
          onClick={() => setPage(Math.min(pages - 1, page + 1))}
          disabled={page >= pages - 1}
          className="flex items-center gap-1 text-[11px] font-bold text-[var(--text-faint)] hover:text-[var(--text-strong)] disabled:opacity-30 transition"
        >
          التالي
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  };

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

    // Export only the transaction sheets that match the active type filter — no summary sheet.
    const workbook = XLSX.utils.book_new();
    if (showIncome) XLSX.utils.book_append_sheet(workbook, invoicesSheet, 'تفاصيل الفواتير');
    if (showExpense) XLSX.utils.book_append_sheet(workbook, withdrawalsSheet, 'المسحوبات والمصروفات');
    if (showCancelled) XLSX.utils.book_append_sheet(workbook, cancelledSheet, 'الحجوزات الملغاة');
    XLSX.writeFile(workbook, `حركات-${mode === 'daily' ? 'يومي' : 'شهري'}-${periodLabel}.xlsx`);
  };

  const handleExportPDF = async () => {
    if (!data) return;

    const periodText = mode === 'daily' ? `تقرير يومي — ${date}` : `تقرير شهري — ${month}`;
    const lostRev = data.cancelledBookings.reduce((s, b) => s + b.totalAmount, 0);

    const tableStyle = 'width:100%;border-collapse:collapse;font-size:12.5px;margin-bottom:28px;';
    const thStyle = (bg: string, color: string, border: string) =>
      `padding:11px 13px;text-align:right;font-weight:700;border:1px solid ${border};background:${bg};color:${color};`;
    const tdStyle = (border: string, extra = '') =>
      `padding:11px 13px;border:1px solid ${border};${extra}`;

    const invoicesHtml = showIncome && data.invoices.length > 0 ? `
      <div style="margin-bottom:28px;">
        <div style="background:#065f46;color:#fff;padding:11px 16px;border-radius:6px 6px 0 0;font-weight:700;font-size:13px;">
          تفاصيل الفواتير — ${data.invoices.length} فاتورة
        </div>
        <table style="${tableStyle}margin-bottom:0;">
          <thead><tr>
            <th style="${thStyle('#d1fae5','#065f46','#a7f3d0')}">م</th>
            <th style="${thStyle('#d1fae5','#065f46','#a7f3d0')}">رقم الفاتورة</th>
            <th style="${thStyle('#d1fae5','#065f46','#a7f3d0')}">النزيل</th>
            <th style="${thStyle('#d1fae5','#065f46','#a7f3d0')}">الغرفة</th>
            <th style="${thStyle('#d1fae5','#065f46','#a7f3d0')}">طريقة السداد</th>
            <th style="${thStyle('#d1fae5','#065f46','#a7f3d0')}">التاريخ والوقت</th>
            <th style="${thStyle('#d1fae5','#065f46','#a7f3d0')}text-align:left;">المبلغ</th>
          </tr></thead>
          <tbody>
            ${data.invoices.map((inv, i) => `
              <tr style="background:${i % 2 === 0 ? '#fff' : '#f0fdf4'};">
                <td style="${tdStyle('#d1fae5')}color:#9ca3af;">${i + 1}</td>
                <td style="${tdStyle('#d1fae5')}font-family:monospace;font-size:10px;color:#6b7280;">${inv.id}</td>
                <td style="${tdStyle('#d1fae5')}font-weight:700;">${inv.guestName}</td>
                <td style="${tdStyle('#d1fae5')}color:#6b7280;">${inv.roomId}</td>
                <td style="${tdStyle('#d1fae5')}color:#6b7280;">${paymentMethodLabel(inv.paymentMethod)}</td>
                <td style="${tdStyle('#d1fae5')}font-family:monospace;font-size:10px;color:#6b7280;">${new Date(inv.createdAt).toLocaleString('ar-EG', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                <td style="${tdStyle('#d1fae5')}font-weight:900;font-family:monospace;color:#16a34a;text-align:left;">${inv.amount.toLocaleString('ar-EG')} ج.م</td>
              </tr>`).join('')}
            <tr style="background:#d1fae5;font-weight:900;">
              <td colspan="6" style="${tdStyle('#a7f3d0')}color:#065f46;">الإجمالي الكلي</td>
              <td style="${tdStyle('#a7f3d0')}font-family:monospace;color:#065f46;text-align:left;">${data.totalRevenue.toLocaleString('ar-EG')} ج.م</td>
            </tr>
          </tbody>
        </table>
      </div>` : '';

    const withdrawalsHtml = showExpense && data.withdrawals.length > 0 ? `
      <div style="margin-bottom:28px;">
        <div style="background:#9f1239;color:#fff;padding:11px 16px;border-radius:6px 6px 0 0;font-weight:700;font-size:13px;">
          المسحوبات والمصروفات — ${data.withdrawals.length} عملية
        </div>
        <table style="${tableStyle}margin-bottom:0;">
          <thead><tr>
            <th style="${thStyle('#ffe4e6','#9f1239','#fecdd3')}">م</th>
            <th style="${thStyle('#ffe4e6','#9f1239','#fecdd3')}">السبب / البيان</th>
            <th style="${thStyle('#ffe4e6','#9f1239','#fecdd3')}">التاريخ والوقت</th>
            <th style="${thStyle('#ffe4e6','#9f1239','#fecdd3')}text-align:left;">المبلغ</th>
          </tr></thead>
          <tbody>
            ${data.withdrawals.map((w, i) => `
              <tr style="background:${i % 2 === 0 ? '#fff' : '#fff1f2'};">
                <td style="${tdStyle('#fecdd3')}color:#9ca3af;">${i + 1}</td>
                <td style="${tdStyle('#fecdd3')}font-weight:700;">${w.reason || 'مصروف نقدي'}</td>
                <td style="${tdStyle('#fecdd3')}font-family:monospace;font-size:10px;color:#6b7280;">${new Date(w.createdAt).toLocaleString('ar-EG', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                <td style="${tdStyle('#fecdd3')}font-weight:900;font-family:monospace;color:#dc2626;text-align:left;">−${w.amount.toLocaleString('ar-EG')} ج.م</td>
              </tr>`).join('')}
            <tr style="background:#ffe4e6;font-weight:900;">
              <td colspan="3" style="${tdStyle('#fecdd3')}color:#9f1239;">الإجمالي الكلي</td>
              <td style="${tdStyle('#fecdd3')}font-family:monospace;color:#9f1239;text-align:left;">${data.totalWithdrawals.toLocaleString('ar-EG')} ج.م</td>
            </tr>
          </tbody>
        </table>
      </div>` : '';

    const cancelledHtml = showCancelled && data.cancelledBookings.length > 0 ? `
      <div style="margin-bottom:28px;">
        <div style="background:#92400e;color:#fff;padding:11px 16px;border-radius:6px 6px 0 0;font-weight:700;font-size:13px;">
          الحجوزات الملغاة — ${data.cancelledBookings.length} حجز
        </div>
        <table style="${tableStyle}margin-bottom:0;">
          <thead><tr>
            <th style="${thStyle('#fef3c7','#92400e','#fde68a')}">م</th>
            <th style="${thStyle('#fef3c7','#92400e','#fde68a')}">رقم الحجز</th>
            <th style="${thStyle('#fef3c7','#92400e','#fde68a')}">النزيل</th>
            <th style="${thStyle('#fef3c7','#92400e','#fde68a')}">الغرفة</th>
            <th style="${thStyle('#fef3c7','#92400e','#fde68a')}">الفترة المخططة</th>
            <th style="${thStyle('#fef3c7','#92400e','#fde68a')}text-align:left;">القيمة المتوقعة</th>
          </tr></thead>
          <tbody>
            ${data.cancelledBookings.map((b, i) => `
              <tr style="background:${i % 2 === 0 ? '#fff' : '#fffbeb'};">
                <td style="${tdStyle('#fde68a')}color:#9ca3af;">${i + 1}</td>
                <td style="${tdStyle('#fde68a')}font-family:monospace;font-size:10px;color:#6b7280;">${b.id}</td>
                <td style="${tdStyle('#fde68a')}font-weight:700;">${b.guest.fullName}</td>
                <td style="${tdStyle('#fde68a')}color:#6b7280;">${b.roomId}</td>
                <td style="${tdStyle('#fde68a')}font-family:monospace;font-size:10px;">${b.checkInDate} → ${b.checkOutDate}</td>
                <td style="${tdStyle('#fde68a')}font-weight:900;font-family:monospace;color:#d97706;text-align:left;">${b.totalAmount.toLocaleString('ar-EG')} ج.م</td>
              </tr>`).join('')}
            <tr style="background:#fef3c7;font-weight:900;">
              <td colspan="5" style="${tdStyle('#fde68a')}color:#92400e;">إجمالي القيمة الضائعة</td>
              <td style="${tdStyle('#fde68a')}font-family:monospace;color:#92400e;text-align:left;">${lostRev.toLocaleString('ar-EG')} ج.م</td>
            </tr>
          </tbody>
        </table>
      </div>` : '';

    const wrapper = document.createElement('div');
    wrapper.style.cssText = `position:fixed;left:-9999px;top:0;width:794px;background:#fff;
      font-family:'Segoe UI',Arial,sans-serif;direction:rtl;padding:36px;box-sizing:border-box;color:#111;`;
    wrapper.innerHTML = `
      <div style="border-bottom:3px solid #4f46e5;padding-bottom:14px;margin-bottom:22px;">
        <div style="font-size:22px;font-weight:900;color:#4f46e5;">نزيل HMS — التقارير المالية</div>
        <div style="font-size:13px;color:#6b7280;margin-top:5px;">${periodText}</div>
        <div style="font-size:10.5px;color:#9ca3af;margin-top:3px;">تاريخ التصدير: ${new Date().toLocaleString('ar-EG')}</div>
      </div>
      <div style="display:flex;gap:12px;margin-bottom:28px;">
        <div style="flex:1;background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:13px;">
          <div style="font-size:10px;color:#6b7280;margin-bottom:4px;">إجمالي المحصّل</div>
          <div style="font-size:17px;font-weight:900;color:#16a34a;">${data.totalRevenue.toLocaleString('ar-EG')} ج.م</div>
          <div style="font-size:10px;color:#6b7280;margin-top:2px;">${data.invoices.length} فاتورة</div>
        </div>
        <div style="flex:1;background:#fff1f2;border:1px solid #fca5a5;border-radius:8px;padding:13px;">
          <div style="font-size:10px;color:#6b7280;margin-bottom:4px;">المسحوبات</div>
          <div style="font-size:17px;font-weight:900;color:#dc2626;">${data.totalWithdrawals.toLocaleString('ar-EG')} ج.م</div>
          <div style="font-size:10px;color:#6b7280;margin-top:2px;">${data.withdrawals.length} عملية</div>
        </div>
        <div style="flex:1;background:#f0f9ff;border:1px solid #7dd3fc;border-radius:8px;padding:13px;">
          <div style="font-size:10px;color:#6b7280;margin-bottom:4px;">صافي النقدية</div>
          <div style="font-size:17px;font-weight:900;color:${data.netCash >= 0 ? '#16a34a' : '#dc2626'};">${data.netCash.toLocaleString('ar-EG')} ج.م</div>
          <div style="font-size:10px;color:#6b7280;margin-top:2px;">المحصّل − المصروفات</div>
        </div>
        <div style="flex:1;background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:13px;">
          <div style="font-size:10px;color:#6b7280;margin-bottom:4px;">الحجوزات الملغاة</div>
          <div style="font-size:17px;font-weight:900;color:#d97706;">${data.cancelledCount}</div>
          <div style="font-size:10px;color:#6b7280;margin-top:2px;">حجز ملغي</div>
        </div>
      </div>
      ${invoicesHtml}${withdrawalsHtml}${cancelledHtml}
      <div style="border-top:1px solid #e5e7eb;padding-top:10px;text-align:center;font-size:10px;color:#9ca3af;">
        نظام إدارة الفندق — نزيل HMS
      </div>`;

    document.body.appendChild(wrapper);

    try {
      const canvas = await html2canvas(wrapper, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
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
      document.body.removeChild(wrapper);
    }
  };

  // Reusable export buttons (rendered at both the top and the bottom of the page)
  const ExportButtons = ({ size = 'sm' }: { size?: 'sm' | 'lg' }) => {
    if (loading || error || !data) return null;
    const pad = size === 'lg' ? 'px-4 py-2.5 text-xs' : 'px-3 py-1.5 text-[11px]';
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={handleExportExcel}
          className={`flex items-center gap-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-600/30 rounded-lg font-bold transition ${pad}`}
          title="تنزيل التقرير بصيغة Excel"
        >
          <FileSpreadsheet className="w-4 h-4" />
          تنزيل Excel
        </button>
        <button
          onClick={handleExportPDF}
          className={`flex items-center gap-1.5 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-600/30 rounded-lg font-bold transition ${pad}`}
          title="تنزيل التقرير بصيغة PDF"
        >
          <FileDown className="w-4 h-4" />
          تنزيل PDF
        </button>
      </div>
    );
  };

  const avgInvoice = data && data.invoices.length ? Math.round(data.totalRevenue / data.invoices.length) : 0;
  const totalPayments = data ? data.byPaymentMethod.cash + data.byPaymentMethod.instapay + data.byPaymentMethod.wallet : 0;
  const pct = (v: number) => (totalPayments > 0 ? Math.round((v / totalPayments) * 100) : 0);
  const lostRevenue = data ? data.cancelledBookings.reduce((s, b) => s + b.totalAmount, 0) : 0;

  return (
    <section className="flex-1 bg-[var(--surface-sunken)] overflow-y-auto p-4 sm:p-6 lg:p-10">
      <div className="max-w-6xl mx-auto">

        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-1">
          <h1 className="text-lg font-black text-[var(--text-strong)] flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            التقارير المالية والتشغيلية
          </h1>
          {/* Top export buttons */}
          <ExportButtons />
        </div>
        <p className="text-[11px] text-zinc-500 mb-5">تقارير الإيرادات والمصروفات والإشغال — قابلة للتصفية يومياً أو شهرياً وللتنزيل.</p>

        {/* Organized period selection toolbar */}
        <div className="bg-[var(--surface)] rounded-lg border border-[var(--border)]/60 p-4 mb-5">
          <div className="flex flex-col md:flex-row md:items-end gap-4">
            <div>
              <label className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block mb-1.5">نوع التقرير</label>
              <div className="flex bg-[var(--surface-alt)] border border-[var(--border)] rounded-lg overflow-hidden">
                <button
                  onClick={() => { onModeChange('daily'); resetPages(); }}
                  className={`px-4 py-2 text-xs font-bold transition ${mode === 'daily' ? 'bg-indigo-600 text-white' : 'text-[var(--text-faint)] hover:text-[var(--text-strong)]'}`}
                >
                  تقرير يومي
                </button>
                <button
                  onClick={() => { onModeChange('monthly'); resetPages(); }}
                  className={`px-4 py-2 text-xs font-bold transition ${mode === 'monthly' ? 'bg-indigo-600 text-white' : 'text-[var(--text-faint)] hover:text-[var(--text-strong)]'}`}
                >
                  تقرير شهري
                </button>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block mb-1.5">
                {mode === 'daily' ? 'اختر اليوم' : 'اختر الشهر'}
              </label>
              {mode === 'daily' ? (
                <DateField value={date} onChange={(v) => { onDateChange(v); resetPages(); }} className="w-44" />
              ) : (
                <input
                  type="month"
                  dir="ltr"
                  value={month}
                  onChange={(e) => { onMonthChange(e.target.value); resetPages(); }}
                  className="bg-[var(--surface-alt)] border border-[var(--border)] rounded-lg px-3 py-2 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500"
                />
              )}
            </div>

            <div className="md:mr-auto flex items-center gap-2 text-[11px] text-zinc-500">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <span>الفترة الحالية: <strong className="text-[var(--text-strong)] font-mono">{periodLabel}</strong></span>
            </div>
          </div>

          {/* Transaction-type filter */}
          <div className="mt-4 pt-4 border-t border-[var(--border-soft)]">
            <label className="text-[10px] font-black uppercase tracking-wider text-zinc-500 mb-1.5 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-indigo-400" />
              نوع الحركات المعروضة
            </label>
            <div className="flex flex-wrap gap-2">
              {([
                { k: 'all', l: 'كل الحركات', icon: BarChart3, active: 'bg-indigo-600 border-indigo-500 text-white' },
                { k: 'income', l: 'الإيرادات (الفواتير)', icon: TrendingUp, active: 'bg-emerald-600 border-emerald-500 text-white' },
                { k: 'expense', l: 'المصروفات والمسحوبات', icon: TrendingDown, active: 'bg-rose-600 border-rose-500 text-white' },
                { k: 'cancelled', l: 'الحجوزات الملغاة', icon: Ban, active: 'bg-amber-600 border-amber-500 text-white' },
              ] as const).map(opt => {
                const Icon = opt.icon;
                const on = txFilter === opt.k;
                return (
                  <button
                    key={opt.k}
                    onClick={() => { setTxFilter(opt.k); resetPages(); }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition ${on ? opt.active : 'bg-[var(--surface-alt)] border-[var(--border)] text-[var(--text-faint)] hover:text-[var(--text-strong)]'}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {opt.l}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {loading && (
          <p className="text-xs text-zinc-500 text-center py-16">جاري تحميل التقرير من الخادم...</p>
        )}

        {!loading && error && (
          <p className="text-xs text-rose-400 text-center py-16">{error}</p>
        )}

        {!loading && !error && data && (
          <>
            <div className="space-y-5">

              {/* Summary KPI cards */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="bg-[var(--surface)] p-4 rounded-lg border border-emerald-500/20">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-zinc-500 font-bold">إجمالي المحصّل</span>
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  </div>
                  <span className="text-emerald-400 font-black text-lg font-mono block">{data.totalRevenue.toLocaleString('ar-EG')} <span className="text-[10px]">ج.م</span></span>
                  <span className="text-[10px] text-zinc-500 block mt-1">{data.invoices.length} فاتورة</span>
                </div>
                <div className="bg-[var(--surface)] p-4 rounded-lg border border-rose-500/20">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-zinc-500 font-bold">المسحوبات والمصروفات</span>
                    <TrendingDown className="w-4 h-4 text-rose-400" />
                  </div>
                  <span className="text-rose-400 font-black text-lg font-mono block">{data.totalWithdrawals.toLocaleString('ar-EG')} <span className="text-[10px]">ج.م</span></span>
                  <span className="text-[10px] text-zinc-500 block mt-1">{data.withdrawals.length} عملية</span>
                </div>
                <div className="bg-[var(--surface)] p-4 rounded-lg border border-[var(--border)]/60">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-zinc-500 font-bold">صافي النقدية</span>
                    <Wallet className="w-4 h-4 text-indigo-400" />
                  </div>
                  <span className={`font-black text-lg font-mono block ${data.netCash >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{data.netCash.toLocaleString('ar-EG')} <span className="text-[10px]">ج.م</span></span>
                  <span className="text-[10px] text-zinc-500 block mt-1">المحصّل − المصروفات</span>
                </div>
                <div className="bg-[var(--surface)] p-4 rounded-lg border border-[var(--border)]/60">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-zinc-500 font-bold">متوسط الفاتورة</span>
                    <Receipt className="w-4 h-4 text-indigo-400" />
                  </div>
                  <span className="text-[var(--text-strong)] font-black text-lg font-mono block">{avgInvoice.toLocaleString('ar-EG')} <span className="text-[10px]">ج.م</span></span>
                  <span className="text-[10px] text-zinc-500 block mt-1">{data.newBookingsCount} حجز جديد</span>
                </div>
                <div className="bg-[var(--surface)] p-4 rounded-lg border border-amber-700/40">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-zinc-500 font-bold">الحجوزات الملغاة</span>
                    <Ban className="w-4 h-4 text-amber-400" />
                  </div>
                  <span className="text-amber-400 font-black text-lg font-mono block">{data.cancelledCount}</span>
                  <span className="text-[10px] text-zinc-500 block mt-1">قيمة ضائعة {lostRevenue.toLocaleString('ar-EG')} ج.م</span>
                </div>
              </div>

              {showIncome && (<>
              {/* Payment method breakdown with shares */}
              <div className="bg-[var(--surface)] rounded-lg border border-[var(--border)]/60 p-4">
                <h4 className="text-xs font-black text-[var(--text-strong)] mb-3 flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-indigo-400" />
                  توزيع الإيرادات بحسب طريقة السداد
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {([
                    { label: 'نقدي (كاش)', value: data.byPaymentMethod.cash, color: 'bg-emerald-500', text: 'text-emerald-400' },
                    { label: 'إنستاباي', value: data.byPaymentMethod.instapay, color: 'bg-indigo-500', text: 'text-indigo-400' },
                    { label: 'محفظة إلكترونية', value: data.byPaymentMethod.wallet, color: 'bg-amber-500', text: 'text-amber-400' },
                  ]).map(m => (
                    <div key={m.label} className="bg-[var(--surface-alt)] rounded-lg border border-[var(--border-soft)] p-3">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[11px] text-zinc-500">{m.label}</span>
                        <span className={`text-[11px] font-bold ${m.text}`}>{pct(m.value)}%</span>
                      </div>
                      <span className="text-[var(--text-strong)] font-black font-mono block mb-2">{m.value.toLocaleString('ar-EG')} ج.م</span>
                      <div className="h-1.5 rounded-full bg-[var(--surface-sunken)] overflow-hidden">
                        <div className={`h-full ${m.color} rounded-full`} style={{ width: `${pct(m.value)}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              </>)}

              {/* ===== Transactions export region — this is the only content downloaded ===== */}
              <div ref={exportRef} className="space-y-5 bg-[var(--surface-sunken)] p-3 rounded-lg">
                <h3 className="text-sm font-black text-[var(--text-strong)] flex items-center gap-2 px-1 pt-1">
                  <BarChart3 className="w-4 h-4 text-indigo-400" />
                  سجل الحركات المالية — {mode === 'daily' ? `تقرير يومي ${date}` : `تقرير شهري ${month}`}
                </h3>

              {showIncome && (<>
              {/* Invoice details table */}
              <div className="bg-[var(--surface)] rounded-lg border border-[var(--border)]/60 overflow-hidden">
                <h4 className="text-xs font-black text-[var(--text-strong)] p-4 border-b border-[var(--border)] flex items-center gap-1.5">
                  <Receipt className="w-4 h-4 text-emerald-400" />
                  تفاصيل الفواتير في الفترة المحددة ({data.invoices.length})
                </h4>
                {data.invoices.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-right">
                      <thead>
                        <tr className="text-[10px] uppercase text-zinc-500 bg-[var(--surface-sunken)]/60">
                          <th className="font-bold px-4 py-2 text-right">رقم الفاتورة</th>
                          <th className="font-bold px-4 py-2 text-right">النزيل</th>
                          <th className="font-bold px-4 py-2 text-right">الغرفة</th>
                          <th className="font-bold px-4 py-2 text-right">السداد</th>
                          <th className="font-bold px-4 py-2 text-right">الوقت</th>
                          <th className="font-bold px-4 py-2 text-left">المبلغ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.invoices.slice(invPage * PAGE_SIZE, (invPage + 1) * PAGE_SIZE).map(inv => (
                          <tr key={inv.id} className="border-t border-[var(--border-soft)]/60">
                            <td className="px-4 py-2.5 font-mono text-zinc-500">{inv.id}</td>
                            <td className="px-4 py-2.5 font-bold text-[var(--text-strong)]">{inv.guestName}</td>
                            <td className="px-4 py-2.5 text-zinc-500">{inv.roomId}</td>
                            <td className="px-4 py-2.5 text-zinc-500">{paymentMethodLabel(inv.paymentMethod)}</td>
                            <td className="px-4 py-2.5 text-zinc-500 font-mono">
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-zinc-600" />{new Date(inv.createdAt).toLocaleString('ar-EG', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                            </td>
                            <td className="px-4 py-2.5 text-left font-black font-mono text-emerald-400">{inv.amount.toLocaleString('ar-EG')} ج.م</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-[var(--border)] bg-[var(--surface-sunken)]/60 font-black">
                          <td className="px-4 py-2.5 text-[var(--text-strong)]" colSpan={5}>الإجمالي الكلي</td>
                          <td className="px-4 py-2.5 text-left font-mono text-emerald-400">{data.totalRevenue.toLocaleString('ar-EG')} ج.م</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 text-center py-8">لا توجد فواتير في هذه الفترة.</p>
                )}
                <Pager page={invPage} setPage={setInvPage} total={data.invoices.length} />
              </div>

              </>)}

              {showExpense && (<>
              {/* Withdrawals details table */}
              <div className="bg-[var(--surface)] rounded-lg border border-[var(--border)]/60 overflow-hidden">
                <h4 className="text-xs font-black text-[var(--text-strong)] p-4 border-b border-[var(--border)] flex items-center gap-1.5">
                  <TrendingDown className="w-4 h-4 text-rose-400" />
                  المسحوبات والمصروفات في الفترة المحددة ({data.withdrawals.length})
                </h4>
                {data.withdrawals.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-right">
                      <thead>
                        <tr className="text-[10px] uppercase text-zinc-500 bg-[var(--surface-sunken)]/60">
                          <th className="font-bold px-4 py-2 text-right">السبب / البيان</th>
                          <th className="font-bold px-4 py-2 text-right">الوقت</th>
                          <th className="font-bold px-4 py-2 text-left">المبلغ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.withdrawals.slice(wdPage * PAGE_SIZE, (wdPage + 1) * PAGE_SIZE).map(w => (
                          <tr key={w.id} className="border-t border-[var(--border-soft)]/60">
                            <td className="px-4 py-2.5 font-bold text-[var(--text-strong)]">{w.reason || 'مصروف نقدي'}</td>
                            <td className="px-4 py-2.5 text-zinc-500 font-mono">
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-zinc-600" />{new Date(w.createdAt).toLocaleString('ar-EG', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                            </td>
                            <td className="px-4 py-2.5 text-left font-black font-mono text-rose-400">{w.amount.toLocaleString('ar-EG')} ج.م</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-[var(--border)] bg-[var(--surface-sunken)]/60 font-black">
                          <td className="px-4 py-2.5 text-[var(--text-strong)]" colSpan={2}>الإجمالي الكلي</td>
                          <td className="px-4 py-2.5 text-left font-mono text-rose-400">{data.totalWithdrawals.toLocaleString('ar-EG')} ج.م</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 text-center py-8">لا توجد مسحوبات في هذه الفترة.</p>
                )}
                <Pager page={wdPage} setPage={setWdPage} total={data.withdrawals.length} />
              </div>

              </>)}

              {showCancelled && (<>
              {/* Cancelled reservations table */}
              <div className="bg-[var(--surface)] rounded-lg border border-amber-700/30 overflow-hidden">
                <h4 className="text-xs font-black text-[var(--text-strong)] p-4 border-b border-amber-700/30 flex items-center gap-1.5">
                  <Ban className="w-4 h-4 text-amber-400" />
                  الحجوزات الملغاة في الفترة المحددة — بدون دفع ({data.cancelledBookings.length})
                </h4>
                {data.cancelledBookings.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-right">
                      <thead>
                        <tr className="text-[10px] uppercase text-zinc-500 bg-[var(--surface-sunken)]/60">
                          <th className="font-bold px-4 py-2 text-right">رقم الحجز</th>
                          <th className="font-bold px-4 py-2 text-right">النزيل</th>
                          <th className="font-bold px-4 py-2 text-right">الغرفة</th>
                          <th className="font-bold px-4 py-2 text-right">الفترة المخططة</th>
                          <th className="font-bold px-4 py-2 text-left">القيمة المتوقعة</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.cancelledBookings.slice(canPage * PAGE_SIZE, (canPage + 1) * PAGE_SIZE).map(b => (
                          <tr key={b.id} className="border-t border-[var(--border-soft)]/60">
                            <td className="px-4 py-2.5 font-mono text-zinc-500">{b.id}</td>
                            <td className="px-4 py-2.5 font-bold text-[var(--text-strong)]">{b.guest.fullName}</td>
                            <td className="px-4 py-2.5 text-zinc-500">{b.roomId}</td>
                            <td className="px-4 py-2.5 text-zinc-500 font-mono text-[10px]">{b.checkInDate} → {b.checkOutDate}</td>
                            <td className="px-4 py-2.5 text-left font-mono text-amber-400">{b.totalAmount.toLocaleString('ar-EG')} ج.م</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-amber-700/30 bg-[var(--surface-sunken)]/60 font-black">
                          <td className="px-4 py-2.5 text-[var(--text-strong)]" colSpan={4}>إجمالي القيمة الضائعة</td>
                          <td className="px-4 py-2.5 text-left font-mono text-amber-400">{lostRevenue.toLocaleString('ar-EG')} ج.م</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 text-center py-8">لا توجد حجوزات ملغاة في هذه الفترة.</p>
                )}
                <Pager page={canPage} setPage={setCanPage} total={data.cancelledBookings.length} />
              </div>
              </>)}
              </div>{/* end transactions export region */}

              {txFilter !== 'all' && (
                <p className="text-[11px] text-zinc-500 text-center py-2">
                  يتم عرض «{txFilter === 'income' ? 'الإيرادات (الفواتير)' : txFilter === 'expense' ? 'المصروفات والمسحوبات' : 'الحجوزات الملغاة'}» فقط — اختر «كل الحركات» لعرض التقرير الكامل.
                </p>
              )}
            </div>

            {/* Bottom export buttons */}
            <div className="flex items-center justify-between gap-3 mt-6 pt-5 border-t border-[var(--border-subtle)]">
              <span className="text-[11px] text-zinc-500">تنزيل نسخة كاملة من التقرير الحالي ({periodLabel}):</span>
              <ExportButtons size="lg" />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
