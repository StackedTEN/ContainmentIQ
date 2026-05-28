import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Small, fast, NON-cryptographic hash (FNV-1a-ish) used purely to give the
 * containment ledger a visible "tamper-evident chain" for the demo.
 * This is illustrative only and is NOT a security control.
 */
export function chainHash(previous: string, payload: string): string {
  const input = `${previous}|${payload}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // 8-char hex
  return (h >>> 0).toString(16).padStart(8, "0");
}

export function shortId(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

export function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return iso;
  }
}

export function formatClock(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  } catch {
    return iso;
  }
}

/** Human countdown string between now and a future ISO timestamp. */
export function countdownTo(targetIso: string, fromMs = Date.now()): string {
  const diff = new Date(targetIso).getTime() - fromMs;
  if (diff <= 0) return "overdue";
  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  return `${hours}h ${minutes}m`;
}
