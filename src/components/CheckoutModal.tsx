/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Check } from 'lucide-react';
import { Booking } from '../types';

interface CheckoutModalProps {
  booking: Booking;
  paymentMethod: 'cash' | 'instapay' | 'wallet';
  onPaymentMethodChange: (method: 'cash' | 'instapay' | 'wallet') => void;
  onConfirm: () => void;
  onClose: () => void;
}

export default function CheckoutModal({ booking, paymentMethod, onPaymentMethodChange, onConfirm, onClose }: CheckoutModalProps) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-xs">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg max-w-sm w-full p-5 space-y-4">
        <div className="flex justify-between items-start pb-2 border-b border-[var(--border-soft)]">
          <h3 className="font-black text-sm text-[var(--text-strong)]">إنهاء إقامة زائر وتسجيل المغادرة</h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-[var(--text-strong)]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2 text-xs">
          <p className="text-[var(--text-faint)]">يرجى مراجعة بيانات نزيل الحساب قبل إصدار الفاتورة المنفصلة:</p>
          <div className="bg-[var(--surface-alt)] p-3 rounded border border-[var(--border-soft)] space-y-1">
            <div>الاسم: <strong className="text-[var(--text-strong)]">{booking.guest.fullName}</strong></div>
            <div>رقم الغرفة: <strong className="text-[var(--text-strong)]">{booking.roomId}</strong></div>
            {booking.bookingType === 'shared_bed' && (
              <div>حجز سرير: <strong className="text-[var(--text-strong)]">سرير رقم {Number(booking.bedIndex) + 1}</strong></div>
            )}
            <div>فترة الإقامة: <strong className="text-zinc-300">{booking.checkInDate} إلى {booking.checkOutDate}</strong></div>
            <div className="pt-2 border-t border-[var(--border-soft)] mt-2 flex justify-between text-sm font-black text-emerald-400 font-mono">
              <span>إجمالي الحساب المستحق للتصفية:</span>
              <span>{booking.totalAmount} ج.م</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-[11px] text-[var(--text-faint)] block font-bold">طريقة تحصيل وتصفية الأموال المقبولة:</label>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onPaymentMethodChange('cash')}
              className={`py-2 rounded font-bold border text-xs transition ${paymentMethod === 'cash' ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-[var(--surface-alt)] border-[var(--border)] text-[var(--text-faint)]'}`}
            >
              نقدي (كاش)
            </button>
            <button
              onClick={() => onPaymentMethodChange('instapay')}
              className={`py-2 rounded font-bold border text-xs transition ${paymentMethod === 'instapay' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-[var(--surface-alt)] border-[var(--border)] text-indigo-400'}`}
            >
              أنستاباي
            </button>
            <button
              onClick={() => onPaymentMethodChange('wallet')}
              className={`py-2 rounded font-bold border text-xs transition ${paymentMethod === 'wallet' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-[var(--surface-alt)] border-[var(--border)] text-indigo-400'}`}
            >
              محفظة مالية
            </button>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            onClick={onConfirm}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded text-xs transition flex items-center justify-center gap-1"
          >
            <Check className="w-4 h-4" />
            تحصيل وتصفية الحساب
          </button>
          <button
            onClick={onClose}
            className="px-4 bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-faint)] text-xs rounded hover:bg-[var(--border-soft)] transition"
          >
            تراجع
          </button>
        </div>
      </div>
    </div>
  );
}
