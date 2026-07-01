/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { Users, Search, Pencil, X, Check, RefreshCw, Phone, IdCard, MapPin, Briefcase } from 'lucide-react';
import { Guest, Booking } from '../types';
import DateField from './DateField';

const GOVERNORATES = [
  'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية', 'المنوفية', 'الغربية',
  'البحيرة', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء', 'كفر الشيخ',
  'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر',
  'الوادي الجديد', 'مطروح', 'خارج مصر',
];

interface GuestsPageProps {
  guests: Guest[];
  bookings: Booking[];
  loading: boolean;
  onRefresh: () => void;
  onSave: (guest: Guest) => Promise<void>;
}

export default function GuestsPage({ guests, bookings, loading, onRefresh, onSave }: GuestsPageProps) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Guest | null>(null);
  const [saving, setSaving] = useState(false);

  // Count how many bookings (visits) each national ID has
  const bookingCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const b of bookings) {
      if (b.guest) map[b.guest.nationalId] = (map[b.guest.nationalId] || 0) + 1;
    }
    return map;
  }, [bookings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(g =>
      g.fullName.toLowerCase().includes(q) ||
      g.nationalId.includes(q) ||
      g.phone.includes(q)
    );
  }, [guests, search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await onSave(editing);
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const set = (patch: Partial<Guest>) => setEditing(prev => (prev ? { ...prev, ...patch } : prev));

  return (
    <section className="flex-1 bg-[var(--surface-sunken)] overflow-y-auto p-4 sm:p-6 lg:p-10">
      <div className="max-w-6xl mx-auto">

        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-1">
          <h1 className="text-lg font-black text-[var(--text-strong)] flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            إدارة النزلاء والزوار
          </h1>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-raised)] transition text-xs font-bold px-3 py-2 rounded-lg text-[var(--text-faint)] hover:text-[var(--text-strong)] flex items-center gap-1.5 disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 text-indigo-400 ${loading ? 'animate-spin' : ''}`} />
            تحديث القائمة
          </button>
        </div>
        <p className="text-[11px] text-zinc-500 mb-5">عرض كل النزلاء المسجلين بقاعدة البيانات وتعديل بياناتهم — يُحدّث التعديل كل الحجوزات المرتبطة بالنزيل.</p>

        {/* Search toolbar */}
        <div className="bg-[var(--surface)] rounded-lg border border-[var(--border)]/60 p-3 mb-5 flex items-center justify-between gap-3">
          <div className="relative flex items-center flex-1 max-w-md">
            <Search className="absolute right-3 w-4 h-4 text-zinc-500 pointer-events-none" />
            <input
              type="text"
              dir="auto"
              placeholder="ابحث بالاسم، الرقم القومي، أو رقم الهاتف..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[var(--surface-alt)] border border-[var(--border)] rounded-lg px-9 py-2 text-xs text-[var(--text-strong)] placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute left-3 text-zinc-500 hover:text-[var(--text-strong)]">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <span className="text-[11px] text-zinc-500 whitespace-nowrap">
            إجمالي النزلاء: <strong className="text-[var(--text-strong)] font-mono">{guests.length}</strong>
          </span>
        </div>

        {/* Guests table */}
        <div className="bg-[var(--surface)] rounded-lg border border-[var(--border)]/60 overflow-hidden">
          {loading ? (
            <p className="text-xs text-zinc-500 text-center py-16">جاري تحميل قائمة النزلاء...</p>
          ) : filtered.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-zinc-500 bg-[var(--surface-sunken)]/60">
                    <th className="font-bold px-4 py-3 text-right">النزيل</th>
                    <th className="font-bold px-4 py-3 text-right">الرقم القومي</th>
                    <th className="font-bold px-4 py-3 text-right">الهاتف</th>
                    <th className="font-bold px-4 py-3 text-right">المحافظة</th>
                    <th className="font-bold px-4 py-3 text-right">المهنة</th>
                    <th className="font-bold px-4 py-3 text-center">عدد الحجوزات</th>
                    <th className="font-bold px-4 py-3 text-left">إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(g => (
                    <tr key={g.nationalId} className="border-t border-[var(--border-soft)]/60 hover:bg-[var(--surface-raised)]/40 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-[var(--text-strong)]">{g.fullName}</div>
                        <div className="text-[10px] text-zinc-500">{g.gender === 'female' ? 'أنثى' : 'ذكر'} • {g.nationality || '—'}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-zinc-400">{g.nationalId}</td>
                      <td className="px-4 py-3 font-mono text-zinc-400">{g.phone || '—'}</td>
                      <td className="px-4 py-3 text-zinc-400">{g.governorate || '—'}</td>
                      <td className="px-4 py-3 text-zinc-400">{g.profession || '—'}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-block bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-faint)] font-mono font-bold px-2 py-0.5 rounded-full text-[11px]">
                          {bookingCounts[g.nationalId] || 0}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-left">
                        <button
                          onClick={() => setEditing(g)}
                          className="inline-flex items-center gap-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-600/30 rounded-lg px-3 py-1.5 text-[11px] font-bold transition"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          تعديل
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-16 text-center text-zinc-500 space-y-2">
              <Users className="w-10 h-10 mx-auto text-zinc-700" />
              <p className="text-xs">{search ? 'لا يوجد نزلاء مطابقون لبحثك.' : 'لا يوجد نزلاء مسجلون بعد.'}</p>
            </div>
          )}
        </div>
      </div>

      {/* Edit guest modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/80 flex items-start sm:items-center justify-center z-50 p-3 backdrop-blur-xs overflow-y-auto" onClick={() => !saving && setEditing(null)}>
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--surface)] border border-[var(--border)] rounded-lg w-full max-w-lg my-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start p-4 border-b border-[var(--border-soft)] sticky top-0 bg-[var(--surface)] z-10">
              <h3 className="font-black text-sm text-[var(--text-strong)] flex items-center gap-1.5">
                <Pencil className="w-4 h-4 text-indigo-400" />
                تعديل بيانات النزيل
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="text-zinc-500 hover:text-[var(--text-strong)]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              {/* National ID — read only (primary key) */}
              <div className="bg-[var(--surface-alt)] rounded border border-[var(--border-soft)] px-3 py-2 flex items-center justify-between">
                <span className="text-[10px] text-zinc-500 flex items-center gap-1.5"><IdCard className="w-3.5 h-3.5" /> الرقم القومي (لا يمكن تعديله)</span>
                <span className="font-mono font-bold text-[var(--text-strong)] tracking-wider">{editing.nationalId}</span>
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 font-bold block mb-1">الاسم الرباعي الكامل</label>
                <input
                  type="text"
                  required
                  dir="auto"
                  value={editing.fullName}
                  onChange={(e) => set({ fullName: e.target.value })}
                  className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2.5 py-1.5 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-zinc-500 font-bold block mb-1 flex items-center gap-1"><Phone className="w-3 h-3" /> رقم الهاتف</label>
                  <input
                    type="text"
                    dir="ltr"
                    inputMode="tel"
                    value={editing.phone}
                    onChange={(e) => set({ phone: e.target.value })}
                    className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2.5 py-1.5 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 font-bold block mb-1">الجنس</label>
                  <select
                    value={editing.gender}
                    onChange={(e) => set({ gender: e.target.value as 'male' | 'female' })}
                    className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2 py-1.5 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500"
                  >
                    <option value="male">ذكر</option>
                    <option value="female">أنثى</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-zinc-500 font-bold block mb-1">تاريخ الميلاد</label>
                  <DateField value={editing.dob} onChange={(v) => set({ dob: v })} className="w-full" />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 font-bold block mb-1">الجنسية</label>
                  <input
                    type="text"
                    dir="auto"
                    value={editing.nationality}
                    onChange={(e) => set({ nationality: e.target.value })}
                    className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2.5 py-1.5 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-zinc-500 font-bold block mb-1 flex items-center gap-1"><Briefcase className="w-3 h-3" /> المهنة</label>
                  <input
                    type="text"
                    dir="auto"
                    value={editing.profession}
                    onChange={(e) => set({ profession: e.target.value })}
                    className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2.5 py-1.5 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 font-bold block mb-1 flex items-center gap-1"><MapPin className="w-3 h-3" /> المحافظة</label>
                  <select
                    value={editing.governorate}
                    onChange={(e) => set({ governorate: e.target.value })}
                    className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2 py-1.5 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500"
                  >
                    {!GOVERNORATES.includes(editing.governorate) && editing.governorate && (
                      <option value={editing.governorate}>{editing.governorate}</option>
                    )}
                    {GOVERNORATES.map(gov => <option key={gov} value={gov}>{gov}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 font-bold block mb-1">عنوان المراسلات التفصيلي</label>
                <input
                  type="text"
                  dir="auto"
                  value={editing.address}
                  onChange={(e) => set({ address: e.target.value })}
                  className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2.5 py-1.5 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 p-4 border-t border-[var(--border-soft)] sticky bottom-0 bg-[var(--surface)]">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg text-xs font-bold text-[var(--text-faint)] hover:text-[var(--text-strong)] border border-[var(--border)]">
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5 transition disabled:opacity-60"
              >
                <Check className="w-4 h-4" />
                {saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
