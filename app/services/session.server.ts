import { createCookieSessionStorage } from 'remix';

// config
import { CONFIG } from '../config';

const ONE_WEEK = 1000 * 60 * 60 * 24 * 7; // one in ms

export const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: CONFIG.COOKIES.SESSION,
    sameSite: 'lax',
    path: '/',
    httpOnly: true,
    secrets: [CONFIG.APP_SECRET],
    secure: CONFIG.NODE_ENV === 'production',
    expires: new Date(Date.now() + ONE_WEEK),
  },
});

// you can also export the methods individually for your own usage
export const { getSession, commitSession, destroySession } = sessionStorage;
