/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X } from 'lucide-react';
import { Room, RoomType } from '../types';

export interface RoomFormState {
  id: string;
  floor: string;
  type: RoomType;
  capacity: string;
  price_full_daily: string;
  price_full_corporate: string;
  price_full_monthly: string;
  price_bed_daily: string;
  price_bed_corporate: string;
  price_bed_monthly: string;
}

interface RoomFormModalProps {
  editingRoom: Room | null;
  roomForm: RoomFormState;
  onRoomFormChange: (form: RoomFormState) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export default function RoomFormModal({ editingRoom, roomForm, onRoomFormChange, onSubmit, onClose }: RoomFormModalProps) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-xs">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg max-w-md w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start pb-2 border-b border-[var(--border-soft)]">
          <h3 className="font-black text-sm text-[var(--text-strong)]">{editingRoom ? `تعديل بيانات الغرفة ${editingRoom.id}` : 'إضافة غرفة جديدة'}</h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-[var(--text-strong)]">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-[var(--text-faint)] block mb-1">رقم الغرفة:</label>
              <input
                type="number"
                required
                value={roomForm.id}
                onChange={(e) => onRoomFormChange({ ...roomForm, id: e.target.value })}
                className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-3 py-2 text-sm text-[var(--text-strong)] font-mono focus:outline-none focus:border-indigo-500"
                placeholder="مثال: 750"
              />
              {editingRoom && (
                <p className="text-[9px] text-amber-500/80 mt-1">تغيير رقم الغرفة سينقل كل سجلات الحجوزات المرتبطة بها للرقم الجديد.</p>
              )}
            </div>
            <div>
              <label className="text-[11px] text-[var(--text-faint)] block mb-1">الطابق:</label>
              <input
                type="number"
                required
                value={roomForm.floor}
                onChange={(e) => onRoomFormChange({ ...roomForm, floor: e.target.value })}
                className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-3 py-2 text-sm text-[var(--text-strong)] font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-[var(--text-faint)] block mb-1">نوع الغرفة:</label>
              <select
                value={roomForm.type}
                onChange={(e) => onRoomFormChange({ ...roomForm, type: e.target.value as RoomType })}
                className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-3 py-2 text-sm text-[var(--text-strong)] focus:outline-none focus:border-indigo-500"
              >
                <option value="single">فردية</option>
                <option value="double">مزدوجة</option>
                <option value="triple">ثلاثية</option>
                <option value="suite">جناح</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] text-[var(--text-faint)] block mb-1">السعة (عدد الأسرة):</label>
              <input
                type="number"
                required
                min={1}
                value={roomForm.capacity}
                onChange={(e) => onRoomFormChange({ ...roomForm, capacity: e.target.value })}
                className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-3 py-2 text-sm text-[var(--text-strong)] font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[var(--border-soft)]/80">
            <span className="text-[10px] font-black uppercase text-zinc-500 block tracking-wider">تسعيرة الغرفة كاملة:</span>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-zinc-500 block mb-1">يومي</label>
                <input type="number" required min={0} value={roomForm.price_full_daily} onChange={(e) => onRoomFormChange({ ...roomForm, price_full_daily: e.target.value })} className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-2 py-1.5 text-xs text-[var(--text-strong)] font-mono focus:outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="text-[10px] text-zinc-500 block mb-1">شركات</label>
                <input type="number" required min={0} value={roomForm.price_full_corporate} onChange={(e) => onRoomFormChange({ ...roomForm, price_full_corporate: e.target.value })} className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-2 py-1.5 text-xs text-[var(--text-strong)] font-mono focus:outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="text-[10px] text-zinc-500 block mb-1">شهري</label>
                <input type="number" required min={0} value={roomForm.price_full_monthly} onChange={(e) => onRoomFormChange({ ...roomForm, price_full_monthly: e.target.value })} className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-2 py-1.5 text-xs text-[var(--text-strong)] font-mono focus:outline-none focus:border-indigo-500" />
              </div>
            </div>
          </div>

          {roomForm.type !== 'single' && (
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase text-zinc-500 block tracking-wider">تسعيرة السرير المشترك بالفرد:</span>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-1">يومي</label>
                  <input type="number" min={0} value={roomForm.price_bed_daily} onChange={(e) => onRoomFormChange({ ...roomForm, price_bed_daily: e.target.value })} className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-2 py-1.5 text-xs text-[var(--text-strong)] font-mono focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-1">شركات</label>
                  <input type="number" min={0} value={roomForm.price_bed_corporate} onChange={(e) => onRoomFormChange({ ...roomForm, price_bed_corporate: e.target.value })} className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-2 py-1.5 text-xs text-[var(--text-strong)] font-mono focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-1">شهري</label>
                  <input type="number" min={0} value={roomForm.price_bed_monthly} onChange={(e) => onRoomFormChange({ ...roomForm, price_bed_monthly: e.target.value })} className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded px-2 py-1.5 text-xs text-[var(--text-strong)] font-mono focus:outline-none focus:border-indigo-500" />
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded text-xs transition"
            >
              {editingRoom ? 'حفظ التعديلات' : 'إضافة الغرفة'}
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
