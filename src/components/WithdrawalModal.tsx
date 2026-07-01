/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X } from 'lucide-react';

interface WithdrawalModalProps {
  amount: string;
  onAmountChange: (value: string) => void;
  reason: string;
  onReasonChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export default function WithdrawalModal({ amount, onAmountChange, reason, onReasonChange, onSubmit, onClose }: WithdrawalModalProps) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-xs">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg max-w-sm w-full p-5 space-y-4">
        <div className="flex justify-between items-start pb-2 border-b border-[var(--border-soft)]">
          <h3 className="font-black text-sm text-[var(--text-strong)]">تسجيل مسحوبات / مصروفات يومية</h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-[var(--text-strong)]">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-[11px] text-[var(--text-faint)] block mb-1">قيمة المصروف المطلوب سحبه (ج.م):</label>
            <input
              type="number"
              required
              value={amount}
              onChange={(e) => onAmountChange(e.target.value)}
              className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-3 py-2 text-sm text-[var(--text-strong)] font-mono focus:outline-none focus:border-indigo-500"
              placeholder="مثال: 150"
            />
          </div>
          <div>
            <label className="text-[11px] text-[var(--text-faint)] block mb-1">سبب صرف واستخدام العهدة المالية:</label>
            <textarea
              required
              dir="auto"
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-3 py-2 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500 h-20"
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
