/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X } from 'lucide-react';
import { Shift } from '../types';

interface CloseShiftModalProps {
  activeShift: Shift | null;
  closingBalance: string;
  onClosingBalanceChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export default function CloseShiftModal({ activeShift, closingBalance, onClosingBalanceChange, onSubmit, onClose }: CloseShiftModalProps) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-xs">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg max-w-sm w-full p-5 space-y-4">
        <div className="flex justify-between items-start pb-2 border-b border-[var(--border-soft)]">
          <h3 className="font-black text-sm text-[var(--text-strong)]">إغلاق وتسوية وردية الصندوق</h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-[var(--text-strong)]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {activeShift && (
          <div className="p-3 bg-[var(--surface-alt)] rounded border border-[var(--border-soft)] space-y-1 text-xs">
            <div className="flex justify-between"><span className="text-[var(--text-faint)]">العهدة الابتدائية:</span><span className="text-[var(--text-strong)] font-bold">{activeShift.openingBalance} ج.م</span></div>
            <div className="flex justify-between"><span className="text-[var(--text-faint)]">التحصيلات:</span><span className="text-emerald-400 font-bold">+{activeShift.paymentsReceived} ج.م</span></div>
            <div className="flex justify-between"><span className="text-[var(--text-faint)]">المسحوبات:</span><span className="text-rose-400 font-bold">-{activeShift.withdrawals} ج.م</span></div>
            <div className="pt-1.5 border-t border-[var(--border-soft)] flex justify-between font-bold text-indigo-300">
              <span>العهدة المتوقعة بالصندوق:</span>
              <span>{activeShift.expectedCash} ج.م</span>
            </div>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-[11px] text-[var(--text-faint)] block mb-1">المبلغ الفعلي الحقيقي الموجود بأدراج الصندوق (ج.م):</label>
            <input
              type="number"
              required
              value={closingBalance}
              onChange={(e) => onClosingBalanceChange(e.target.value)}
              className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-3 py-2 text-sm text-[var(--text-strong)] font-mono focus:outline-none focus:border-indigo-500"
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
              onClick={onClose}
              className="px-4 bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-faint)] text-xs rounded hover:bg-[var(--border-soft)] transition"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
