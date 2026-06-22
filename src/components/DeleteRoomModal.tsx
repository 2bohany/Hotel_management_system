/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { Room } from '../types';

interface DeleteRoomModalProps {
  room: Room;
  onConfirm: () => void;
  onClose: () => void;
}

export default function DeleteRoomModal({ room, onConfirm, onClose }: DeleteRoomModalProps) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-xs">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg max-w-sm w-full p-5 space-y-4">
        <div className="flex justify-between items-start pb-2 border-b border-[var(--border-soft)]">
          <h3 className="font-black text-sm text-[var(--text-strong)] flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-rose-500" />
            تأكيد حذف الغرفة
          </h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-[var(--text-strong)]">
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-[var(--text-faint)]">
          هل أنت متأكد من حذف الغرفة <strong className="text-[var(--text-strong)] font-mono">{room.id}</strong>؟ لا يمكن التراجع عن هذا الإجراء.
        </p>
        <div className="flex gap-2">
          <button
            onClick={onConfirm}
            className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 rounded text-xs transition"
          >
            حذف الغرفة نهائياً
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
