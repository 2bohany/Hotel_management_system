/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { TrendingDown, Plus, Clock, Calendar, RefreshCw } from 'lucide-react';
import { Withdrawal, Shift } from '../types';
import DateField from './DateField';

interface WithdrawalsPageProps {
  withdrawals: Withdrawal[];
  activeShift: Shift | null;
  loading: boolean;
  onRecord: () => void;
  onRefresh: () => void;
}

export default function WithdrawalsPage({ withdrawals, activeShift, loading, onRecord, onRefresh }: WithdrawalsPageProps) {
  const [mode, setMode] = useState<'all' | 'daily' | 'monthly'>('all');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));

  const filtered = useMemo(() => {
    let list = withdrawals;
    if (mode === 'daily') {
      list = withdrawals.filter(w => (w.createdAt || '').slice(0, 10) === date);
    } else if (mode === 'monthly') {
      list = withdrawals.filter(w => (w.createdAt || '').slice(0, 7) === month);
    }
    return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [withdrawals, mode, date, month]);

  const periodTotal = useMemo(() => filtered.reduce((s, w) => s + w.amount, 0), [filtered]);
  const allTimeTotal = useMemo(() => withdrawals.reduce((s, w) => s + w.amount, 0), [withdrawals]);

  return (
    <section className="flex-1 bg-[var(--surface-sunken)] overflow-y-auto p-4 sm:p-6 lg:p-10">
      <div className="max-w-6xl mx-auto">

        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-1">
          <h1 className="text-lg font-black text-[var(--text-strong)] flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-rose-400" />
            المسحوبات والمصروفات
          </h1>
          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              disabled={loading}
              className="bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-raised)] transition text-xs font-bold px-3 py-2 rounded-lg text-[var(--text-faint)] hover:text-[var(--text-strong)] flex items-center gap-1.5 disabled:opacity-60"
              title="تحديث"
            >
              <RefreshCw className={`w-4 h-4 text-indigo-400 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onRecord}
              disabled={!activeShift}
              title={activeShift ? 'تسجيل مصروف / مسحوب جديد' : 'يجب فتح وردية أولاً'}
              className="bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs px-4 py-2 font-bold rounded-lg flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              تسجيل مصروف / مسحوب
            </button>
          </div>
        </div>
        <p className="text-[11px] text-zinc-500 mb-5">سجل كل المصروفات والمسحوبات النقدية من الخزينة، قابل للتصفية حسب الفترة.</p>

        {/* Filter toolbar + KPIs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
          <div className="lg:col-span-2 bg-[var(--surface)] rounded-lg border border-[var(--border)]/60 p-4">
            <label className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block mb-1.5">تصفية حسب الفترة</label>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex bg-[var(--surface-alt)] border border-[var(--border)] rounded-lg overflow-hidden">
                {([
                  { k: 'all', l: 'الكل' },
                  { k: 'daily', l: 'يومي' },
                  { k: 'monthly', l: 'شهري' },
                ] as const).map(t => (
                  <button
                    key={t.k}
                    onClick={() => setMode(t.k)}
                    className={`px-4 py-2 text-xs font-bold transition ${mode === t.k ? 'bg-indigo-600 text-white' : 'text-[var(--text-faint)] hover:text-[var(--text-strong)]'}`}
                  >
                    {t.l}
                  </button>
                ))}
              </div>
              {mode === 'daily' && <DateField value={date} onChange={setDate} className="w-44" />}
              {mode === 'monthly' && (
                <input
                  type="month"
                  dir="ltr"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="bg-[var(--surface-alt)] border border-[var(--border)] rounded-lg px-3 py-2 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500"
                />
              )}
              {mode !== 'all' && (
                <span className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                  <Calendar className="w-4 h-4 text-indigo-400" />
                  {mode === 'daily' ? date : month}
                </span>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-bl from-rose-600/15 to-[var(--surface)] rounded-lg border border-rose-500/25 p-4 flex flex-col justify-center">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">إجمالي الفترة المحددة</span>
              <TrendingDown className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-2xl font-black font-mono text-rose-400">{periodTotal.toLocaleString('ar-EG')} <span className="text-xs font-bold text-rose-800">ج.م</span></div>
            <div className="text-[10px] text-zinc-500 mt-1">{filtered.length} حركة • الإجمالي الكلي {allTimeTotal.toLocaleString('ar-EG')} ج.م</div>
          </div>
        </div>

        {/* Withdrawals table */}
        <div className="bg-[var(--surface)] rounded-lg border border-[var(--border)]/60 overflow-hidden">
          <h2 className="text-sm font-black text-[var(--text-strong)] p-4 border-b border-[var(--border)] flex items-center gap-2">
            <TrendingDown className="w-4.5 h-4.5 text-rose-400" />
            <span>المسحوبات والمصروفات في الفترة المحددة</span>
            <span className="text-[10px] font-bold bg-[var(--surface-raised)] border border-[var(--border)] text-zinc-400 px-2 py-0.5 rounded-full">{filtered.length}</span>
          </h2>

          {loading ? (
            <p className="text-xs text-zinc-500 text-center py-16">جاري التحميل...</p>
          ) : filtered.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-zinc-500 bg-[var(--surface-sunken)]/60">
                    <th className="font-bold px-4 py-3 text-right">السبب / البيان</th>
                    <th className="font-bold px-4 py-3 text-right">المرجع</th>
                    <th className="font-bold px-4 py-3 text-right">التاريخ والوقت</th>
                    <th className="font-bold px-4 py-3 text-left">المبلغ</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(w => (
                    <tr key={w.id} className="border-t border-[var(--border-soft)]/60 hover:bg-[var(--surface-raised)]/40 transition-colors">
                      <td className="px-4 py-3 font-bold text-[var(--text-strong)]">{w.reason || 'مصروف نقدي'}</td>
                      <td className="px-4 py-3 text-zinc-500 font-mono text-[10px]">{w.id}</td>
                      <td className="px-4 py-3 text-zinc-500 font-mono">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-zinc-600" />
                          {new Date(w.createdAt).toLocaleString('ar-EG', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-left font-black font-mono text-rose-400">−{w.amount.toLocaleString('ar-EG')} ج.م</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-[var(--border)] bg-[var(--surface-sunken)]/60 font-black">
                    <td className="px-4 py-3 text-[var(--text-strong)]" colSpan={3}>إجمالي الفترة</td>
                    <td className="px-4 py-3 text-left font-mono text-rose-400">{periodTotal.toLocaleString('ar-EG')} ج.م</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className="py-16 text-center text-zinc-500 space-y-2">
              <TrendingDown className="w-10 h-10 mx-auto text-zinc-700" />
              <p className="text-xs">لا توجد مسحوبات أو مصروفات في هذه الفترة.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
