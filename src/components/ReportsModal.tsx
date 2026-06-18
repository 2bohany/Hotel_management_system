/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef } from 'react';
import { X, BarChart3, FileDown, FileSpreadsheet } from 'lucide-react';
import { Invoice, Withdrawal } from '../types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';

export interface ReportData {
  invoices: Invoice[];
  withdrawals: Withdrawal[];
  newBookingsCount: number;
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

  const handleExportExcel = () => {
    if (!data) return;
    const summarySheet = XLSX.utils.json_to_sheet([
      { 'البيان': 'إجمالي الفواتير المحصلة', 'القيمة': data.totalRevenue },
      { 'البيان': 'عدد الفواتير', 'القيمة': data.invoices.length },
      { 'البيان': 'إجمالي المسحوبات والمصروفات', 'القيمة': data.totalWithdrawals },
      { 'البيان': 'عدد عمليات السحب', 'القيمة': data.withdrawals.length },
      { 'البيان': 'صافي النقدية', 'القيمة': data.netCash },
      { 'البيان': 'عدد الحجوزات الجديدة', 'القيمة': data.newBookingsCount },
      { 'البيان': 'نقدي (كاش)', 'القيمة': data.byPaymentMethod.cash },
      { 'البيان': 'إنستاباي', 'القيمة': data.byPaymentMethod.instapay },
      { 'البيان': 'محفظة إلكترونية', 'القيمة': data.byPaymentMethod.wallet },
    ]);
    const invoicesSheet = XLSX.utils.json_to_sheet(data.invoices.map(inv => ({
      'رقم الفاتورة': inv.id,
      'الغرفة': inv.roomId,
      'النزيل': inv.guestName,
      'طريقة السداد': inv.paymentMethod,
      'المبلغ': inv.amount,
      'التاريخ': inv.createdAt,
    })));
    const withdrawalsSheet = XLSX.utils.json_to_sheet(data.withdrawals.map(w => ({
      'المبلغ': w.amount,
      'السبب': w.reason,
      'التاريخ': w.createdAt,
    })));

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'الملخص');
    XLSX.utils.book_append_sheet(workbook, invoicesSheet, 'الفواتير');
    XLSX.utils.book_append_sheet(workbook, withdrawalsSheet, 'المسحوبات');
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
            <input
              type="date"
              value={date}
              onChange={(e) => onDateChange(e.target.value)}
              className="bg-[var(--surface-alt)] border border-[var(--border)] rounded px-2.5 py-1.5 text-[11px] text-[var(--text-strong)] focus:outline-none focus:border-indigo-500"
            />
          ) : (
            <input
              type="month"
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
            <div className="grid grid-cols-3 gap-2.5 text-center">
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
          </div>
        )}
      </div>
    </div>
  );
}
