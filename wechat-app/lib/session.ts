import { cookies as nextCookies } from 'next/headers';
import { randomUUID } from 'crypto';

const COOKIE_NAME = 'anonId';
const ONE_YEAR = 60 * 60 * 24 * 365;

export function getOrCreateAnonId(cookiesStore = nextCookies()) {
  const cookie = cookiesStore.get(COOKIE_NAME);
  if (cookie?.value) return cookie.value;
  const id = randomUUID();
  cookiesStore.set(COOKIE_NAME, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: true,
    path: '/',
    maxAge: ONE_YEAR
  });
  return id;
}

export function getAnonId(cookiesStore = nextCookies()) {
  const cookie = cookiesStore.get(COOKIE_NAME);
  return cookie?.value ?? null;
}


