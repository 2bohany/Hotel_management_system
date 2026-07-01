/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { Calendar } from 'lucide-react';

// Converts Arabic-Indic (٠-٩) and Persian (۰-۹) digits to ASCII digits
const toWesternDigits = (s: string) =>
  s.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
   .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));

// Strips everything but digits and auto-inserts the DD/MM/YYYY slashes as the user types
const formatAsDisplay = (raw: string) => {
  const digits = toWesternDigits(raw).replace(/\D/g, '').slice(0, 8);
  const day = digits.slice(0, 2);
  const month = digits.slice(2, 4);
  const year = digits.slice(4, 8);
  return [day, month, year].filter(Boolean).join('/');
};

const isCompleteDisplayDate = (value: string) => /^\d{2}\/\d{2}\/\d{4}$/.test(value);

const isCompleteIsoDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(new Date(value).getTime());

const isoToDisplay = (iso: string) => {
  if (!isCompleteIsoDate(iso)) return '';
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
};

const displayToIso = (display: string) => {
  if (!isCompleteDisplayDate(display)) return null;
  const [day, month, year] = display.split('/');
  const iso = `${year}-${month}-${day}`;
  return isCompleteIsoDate(iso) ? iso : null;
};

interface DateFieldProps {
  value: string;
  onChange: (isoDate: string) => void;
  required?: boolean;
  className?: string;
}

// A keyboard-first date input: type digits directly (no reliance on native
// date-segment editing, which is unreliable inside RTL layouts), with a
// calendar button that still opens the native OS picker via showPicker().
export default function DateField({ value, onChange, required, className }: DateFieldProps) {
  const [text, setText] = useState(isoToDisplay(value));
  const nativeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setText(isoToDisplay(value));
  }, [value]);

  const handleTextChange = (raw: string) => {
    const formatted = formatAsDisplay(raw);
    setText(formatted);
    const iso = displayToIso(formatted);
    if (iso) {
      onChange(iso);
    }
  };

  const handleBlur = () => {
    // Revert to the last valid value if the user left an incomplete/invalid date behind
    if (!displayToIso(text)) {
      setText(isoToDisplay(value));
    }
  };

  const openNativePicker = () => {
    const input = nativeInputRef.current;
    if (!input) return;
    if (typeof input.showPicker === 'function') {
      input.showPicker();
    } else {
      input.focus();
    }
  };

  return (
    <div className={`relative flex items-center ${className || ''}`}>
      <input
        type="text"
        dir="ltr"
        required={required}
        inputMode="numeric"
        placeholder="DD/MM/YYYY"
        value={text}
        onChange={(e) => handleTextChange(e.target.value)}
        onBlur={handleBlur}
        maxLength={10}
        className="w-full bg-[var(--surface-alt)] border border-[var(--border-soft)] rounded px-2 py-1 pl-7 text-xs text-[var(--text-strong)] focus:outline-none focus:border-indigo-500 font-mono tracking-wide"
      />
      <button
        type="button"
        onClick={openNativePicker}
        className="absolute left-1.5 text-zinc-500 hover:text-indigo-400 transition"
        tabIndex={-1}
      >
        <Calendar className="w-3.5 h-3.5" />
      </button>
      <input
        ref={nativeInputRef}
        type="date"
        dir="ltr"
        value={isCompleteIsoDate(value) ? value : ''}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="absolute inset-0 opacity-0 pointer-events-none"
        tabIndex={-1}
      />
    </div>
  );
}
