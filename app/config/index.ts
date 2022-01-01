import { config } from 'dotenv';

// (note): This module is only accessible through server api
// don't use it in client side, else there will be build failure

// load config
config();

export const CONFIG = {
  APP_SECRET: process.env.APP_SECRET,
  APP_SALT_ROUNDS: process.env.APP_SALT_ROUNDS || 10,

  COOKIES: {
    ACCESS_TOKEN: '__session__',
    REFRESH_TOKEN: '__refresh_session__',
  },

  JWT: {
    ACCESS_TOKEN_EXPIRES: process.env.ACCESS_TOKEN_EXPIRES || '1d',
    REFRESH_TOKEN_EXPIRES: process.env.REFRESH_TOKEN_EXPIRES || '30d',
  },
};
