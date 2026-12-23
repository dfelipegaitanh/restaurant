'use client';

import React, { useEffect, useState } from 'react';

interface TicketTimerProps {
  createdAt: string;
}

function formatElapsed(
  createdAt: string,
  nowMs: number
): { text: string; alertLevel: 'green' | 'yellow' | 'red' } {
  const diffSec = Math.max(0, Math.floor((nowMs - new Date(createdAt).getTime()) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  const text = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  if (mins < 5) return { text, alertLevel: 'green' };
  if (mins < 10) return { text, alertLevel: 'yellow' };
  return { text, alertLevel: 'red' };
}

/** Isolated 1-second elapsed timer pill preventing full KDS board re-renders. */
export const TicketTimer = React.memo(function TicketTimer({ createdAt }: TicketTimerProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    setNowMs(Date.now());
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [createdAt]);

  const { text: elapsedText, alertLevel } = formatElapsed(createdAt, nowMs);

  const timerBadgeStyle =
    alertLevel === 'red'
      ? 'bg-red-500/20 text-red-300 border-red-500/40 animate-pulse'
      : alertLevel === 'yellow'
      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';

  return (
    <span className={`text-xs font-mono px-2.5 py-1 rounded-md border font-bold ${timerBadgeStyle}`}>
      ⏱ {elapsedText}
    </span>
  );
});
