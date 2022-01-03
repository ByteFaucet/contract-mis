import { createCookie, createCookieSessionStorage } from 'remix';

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

// handling basic cookie session for notification and other things
export const notificationSession = createCookieSessionStorage({
  cookie: {
    name: '__notify',
    sameSite: 'lax',
    path: '/',
    httpOnly: false,
    secrets: [CONFIG.APP_SECRET],
    secure: CONFIG.NODE_ENV === 'production',
    // notification will only stay on for 10 secs at max within the session
    expires: new Date(Date.now() + 10 * 1000),
  },
});
