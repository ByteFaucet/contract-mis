// third-party
import { config } from 'dotenv';
import invariant from 'tiny-invariant';

// (note): This module is only accessible through server api
// don't use it in client side, else there will be build failure

// load config
config();

// check for necessary environment variables
// invariant(
//   process.env?.EMAIL_USER,
//   'EMAIL_USER must be defined for the project'
// );
// invariant(
//   process.env?.EMAIL_PASSWORD,
//   'EMAIL_PASSWORD must be defined for the project'
// );
invariant(
  process.env?.SPARROW_TOKEN,
  'SPARROW_TOKEN must be defined for the project'
);
invariant(
  process.env?.CLOUDINARY_KEY,
  'CLOUDINARY_KEY must be defined for the project'
);
invariant(
  process.env?.CLOUDINARY_SECRET,
  'CLOUDINARY_SECRET must be defined for the project'
);

export const CONFIG = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  APP_SECRET: process.env.APP_SECRET ?? 'supersecretadmin',
  APP_SALT_ROUNDS: process.env.APP_SALT_ROUNDS ?? 10,
  APP_DOMAIN: process.env.APP_DOMAIN ?? 'http://localhost:3000',
  EMBLEM_URL:
    'https://res.cloudinary.com/bytefacut-pvt-ltd/image/upload/v1644686916/contract-mis/Emblem-Nepal_mhwuk3.png',

  COOKIES: {
    SESSION: '__session__',
    ACCESS_TOKEN: '__session__',
    REFRESH_TOKEN: '__refresh_session__',
  },

  JWT: {
    ACCESS_TOKEN_EXPIRES: process.env.ACCESS_TOKEN_EXPIRES || '1d',
    REFRESH_TOKEN_EXPIRES: process.env.REFRESH_TOKEN_EXPIRES || '30d',
  },

  SMS: {
    BASE_URL: 'https://api.sparrowsms.com/v2',
    SPARROW_TOKEN: process.env.SPARROW_TOKEN || '',
  },

  EMAIL: {
    user: process.env.EMAIL_USER || '',
    password: process.env.EMAIL_PASSWORD || '',
  },
  CLOUDINARY: {
    API_KEY: process.env.CLOUDINARY_KEY,
    API_SECRET: process.env.CLOUDINARY_SECRET,
  },
};
