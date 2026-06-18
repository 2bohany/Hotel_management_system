/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { X, Check, Printer } from 'lucide-react';
import { Invoice } from '../types';

interface InvoiceModalProps {
  invoice: Invoice;
  onPrint: (invoiceId: string) => void;
  onClose: () => void;
}

export default function InvoiceModal({ invoice, onPrint, onClose }: InvoiceModalProps) {
  return (
    <div className="fixed inset-0 bg-black/85 flex items-center justify-center z-50 p-4 overflow-y-auto backdrop-blur-xs">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg max-w-md w-full p-6 space-y-4 print-invoice-card relative">

        {/* Control bar */}
        <div className="flex justify-between items-center pb-3 border-b border-[var(--border-soft)] print:hidden">
          <h3 className="font-black text-sm text-[var(--text-strong)] flex items-center gap-1.5">
            <Check className="text-emerald-400 w-4 h-4" />
            <span>إيصال تصفية حساب الفاتورة المعتمد</span>
          </h3>
          <div className="flex gap-1.5">
            <button
              onClick={() => onPrint(invoice.id)}
              className="bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-strong)] text-[11px] font-bold px-2.5 py-1.5 rounded flex items-center gap-1"
            >
              <Printer className="w-3.5 h-3.5" />
              طباعة الإيصال
            </button>
            <button onClick={onClose} className="text-zinc-500 hover:text-[var(--text-strong)] p-1">
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* Print Container area */}
        <div id={`invoice-print-area-${invoice.id}`} className="text-zinc-850 bg-white p-6 rounded shadow-inner text-xs font-sans print:p-0 print:shadow-none">

          {/* Hotel Header block */}
          <div className="text-center pb-4 border-b border-zinc-300">
            <h4 className="text-base font-black text-zinc-900">نزيل لفروق حجز وإقامة الفنادق والسكن المشترك</h4>
            <p className="text-[10px] text-zinc-500">العنوان: طوابق الطابق السابع (701-749) | القاهرة، جمهورية مصر العربية</p>
            <p className="text-[9px] text-zinc-400 mt-1">تاريخ الإصدار: {new Date(invoice.createdAt).toLocaleString('ar-EG')}</p>
          </div>

          {/* Bill to metadata */}
          <div className="py-4 space-y-2 border-b border-zinc-200 text-[11px] text-zinc-800">
            <div className="flex justify-between">
              <span>موجّه إلى النزيل:</span>
              <span className="font-bold text-zinc-950">{invoice.guestName}</span>
            </div>
            <div className="flex justify-between">
              <span>الرقم القومي (14 رقماً):</span>
              <span className="font-mono">{invoice.nationalId}</span>
            </div>
            <div className="flex justify-between">
              <span>حساب المبيت لغرفة:</span>
              <span className="font-bold text-zinc-950">
                غرفة {invoice.roomId}
                {invoice.bookingType === 'shared_bed' ? ` (سرير فردي رقم ${Number(invoice.bedIndex) + 1})` : " (غرفة بالكامل)"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>من تاريخ الدخول:</span>
              <span>{invoice.checkInDate}</span>
            </div>
            <div className="flex justify-between">
              <span>إلى تاريخ المغادرة:</span>
              <span>{invoice.checkOutDate}</span>
            </div>
          </div>

          {/* Total calculations */}
          <div className="pt-4 space-y-3">
            <div className="flex justify-between text-zinc-700">
              <span>طريقة سداد الرسوم:</span>
              <span className="font-bold">
                {invoice.paymentMethod === 'cash' ? 'نقدي (كاش)' : invoice.paymentMethod === 'instapay' ? 'إنستاباي (InstaPay)' : 'محفظة إلكترونية'}
              </span>
            </div>

            <div className="p-3 bg-zinc-100 rounded border border-zinc-200 flex justify-between items-center">
              <span className="text-xs font-extrabold text-zinc-800">إجمالي المبلغ المسدد والذمة المالية:</span>
              <span className="text-lg font-black text-zinc-950 font-mono">{invoice.amount} ج.م</span>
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
  );
}
