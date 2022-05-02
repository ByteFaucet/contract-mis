// remix
import { createCookieSessionStorage } from "@remix-run/node";

// config
import { CONFIG } from '~/shared/config';

const [ONE_HOUR, ONE_DAY, ONE_WEEK] = [
  1000 * 60 * 60,
  1000 * 60 * 60 * 24,
  1000 * 60 * 60 * 24 * 7,
];

// (bug): With TTL notification is not working in production build
// make sure to test it before using this
const NOTIFICATION_TTL = 5;

export const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: CONFIG.COOKIES.SESSION,
    sameSite: 'lax',
    path: '/',
    httpOnly: true,
    secrets: [CONFIG.APP_SECRET],
    secure: CONFIG.NODE_ENV === 'production',
    // (note): bug after 1 week of inactivity there might a issue
    // because we are not properly logging out the user.
    // expires: new Date(Date.now() + ONE_WEEK),
    expires: new Date(Date.now() + ONE_WEEK),
    maxAge: parseInt(`${ONE_WEEK / 1000}`),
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
    secure: false,
    // notification will only stay on for 15 secs at max within the session
    maxAge: NOTIFICATION_TTL,
  },
});
