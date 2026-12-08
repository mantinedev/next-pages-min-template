import { useEffect, useSyncExternalStore } from 'react';

const ACTIVE_COOKIE = 'blobatarActive';
const UNLOCKED_COOKIE = 'blobatarUnlocked';
const COOKIE_MAX_AGE_DAYS = 365;

let active = false;
let unlocked = false;
let hydrated = false;
let pendingEntrance = false;
let entranceOrigin = { x: 0, y: 0 };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; max-age=${COOKIE_MAX_AGE_DAYS * 86400}; path=/`;
}

function hydrate() {
  if (hydrated || typeof document === 'undefined') return;
  hydrated = true;
  if (readCookie(UNLOCKED_COOKIE) === '1') unlocked = true;
  if (readCookie(ACTIVE_COOKIE) === '1') active = true;
  if (unlocked || active) emit();
}

export function activateBlobatar(origin: { x: number; y: number }) {
  active = true;
  unlocked = true;
  pendingEntrance = true;
  entranceOrigin = origin;
  writeCookie(ACTIVE_COOKIE, '1');
  writeCookie(UNLOCKED_COOKIE, '1');
  emit();
}

export function consumeBlobatarEntrance(): { x: number; y: number } | null {
  if (!pendingEntrance) return null;
  pendingEntrance = false;
  return entranceOrigin;
}

export function toggleBlobatar() {
  active = !active;
  writeCookie(ACTIVE_COOKIE, active ? '1' : '0');
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useBlobatarActive() {
  useEffect(hydrate, []);
  return useSyncExternalStore(
    subscribe,
    () => active,
    () => false,
  );
}

export function useBlobatarUnlocked() {
  useEffect(hydrate, []);
  return useSyncExternalStore(
    subscribe,
    () => unlocked,
    () => false,
  );
}
