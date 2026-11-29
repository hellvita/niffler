'use client';
import { useRef } from 'react';
import { useRouter } from 'next/navigation';
import { format, addDays, subDays, parseISO } from 'date-fns';
import { Button } from './Button';
import { DateInput } from './DateInput';

export function DateNavigator({ date }: { date: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const parsed = parseISO(date);

  const navigate = (d: Date) => router.push(`/day/${format(d, 'yyyy-MM-dd')}`);

  return (
    <div className="flex items-center gap-3">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => navigate(subDays(parsed, 1))}
        aria-label="Previous day"
      >
        ←
      </Button>

      <div className="relative flex-1 text-center">
        <button
          onClick={() => {
            try {
              inputRef.current?.showPicker();
            } catch {
              inputRef.current?.focus();
            }
          }}
          className="text-base font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-text-secondary)] transition-colors"
        >
          {format(parsed, 'EEEE, MMMM d, yyyy')}
        </button>
        <DateInput
          ref={inputRef}
          value={date}
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            if (e.target.value) router.push(`/day/${e.target.value}`);
          }}
          className="pointer-events-none absolute inset-0 opacity-0"
        />
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => navigate(addDays(parsed, 1))}
        aria-label="Next day"
      >
        →
      </Button>

      <Button variant="secondary" size="sm" onClick={() => navigate(new Date())}>
        Today
      </Button>
    </div>
  );
}
