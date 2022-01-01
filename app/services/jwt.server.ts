// third-party
import { sign as jwtSign, verify as jwtVerify } from 'jsonwebtoken';

// config
import { CONFIG } from '../config';

export function sign(
  payload: Record<string, any>,
  expiresIn: string = CONFIG.JWT.ACCESS_TOKEN_EXPIRES
) {
  return jwtSign(payload, String(CONFIG.APP_SECRET), {
    algorithm: 'HS256',
    expiresIn,
  });
}

export function verify(encodedPayload: string) {
  return jwtVerify(encodedPayload, String(CONFIG.APP_SECRET));
}
