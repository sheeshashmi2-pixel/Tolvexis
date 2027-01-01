import { useEffect, useState } from 'react';

export interface CountdownState {
  hasExpiry: boolean;
  expired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
}

export function isOfferExpired(expiresAt: string, nowMs: number = Date.now()): boolean {
  if (!expiresAt) return false;
  const target = Date.parse(expiresAt);
  if (Number.isNaN(target)) return false;
  return target <= nowMs;
}

export function useCountdown(expiresAt: string, nowMs: number): CountdownState {
  if (!expiresAt) {
    return {
      hasExpiry: false,
      expired: false,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formatted: '',
    };
  }

  const target = Date.parse(expiresAt);
  if (Number.isNaN(target)) {
    return {
      hasExpiry: false,
      expired: false,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formatted: '',
    };
  }

  const diff = Math.max(0, target - nowMs);
  if (diff <= 0) {
    return {
      hasExpiry: true,
      expired: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formatted: '00:00:00',
    };
  }

  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  const formatted =
    days > 0
      ? `${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
      : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  return {
    hasExpiry: true,
    expired: false,
    days,
    hours,
    minutes,
    seconds,
    formatted,
  };
}

export function useLiveClock(enabled: boolean): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled) return;
    let id: number | null = null;

    const start = () => {
      if (id !== null) return;
      setNow(Date.now());
      id = window.setInterval(() => {
        setNow(Date.now());
      }, 1000);
    };

    const stop = () => {
      if (id !== null) {
        window.clearInterval(id);
        id = null;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    if (!document.hidden) {
      start();
    }
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [enabled]);

  return now;
}
