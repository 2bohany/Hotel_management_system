/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X } from 'lucide-react';

interface ShiftOpenModalProps {
  openingBalance: string;
  onOpeningBalanceChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export default function ShiftOpenModal({ openingBalance, onOpeningBalanceChange, onSubmit, onClose }: ShiftOpenModalProps) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-xs">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg max-w-sm w-full p-5 space-y-4">
        <div className="flex justify-between items-start pb-2 border-b border-[var(--border-soft)]">
          <h3 className="font-black text-sm text-[var(--text-strong)]">بدء وردية جديدة (فتح الخزنة والصندوق)</h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-[var(--text-strong)]">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-[11px] text-[var(--text-faint)] block mb-1">العهدة الافتتاحية المدخلة بالصندوق (ج.م):</label>
            <input
              type="number"
              required
              value={openingBalance}
              onChange={(e) => onOpeningBalanceChange(e.target.value)}
              className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-3 py-2 text-sm text-[var(--text-strong)] font-mono focus:outline-none focus:border-indigo-500"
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
