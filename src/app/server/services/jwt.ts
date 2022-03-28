// third-party
import { sign as jwtSign, verify as jwtVerify } from 'jsonwebtoken';

// config
import { CONFIG } from '~/shared/config';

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

export function generateAuthTokensForUser({
  userId,
  officeId,
}: {
  userId: string;
  officeId: string;
}) {
  const accessToken = sign(
    {
      userId,
      officeId,
    },
    CONFIG.JWT.ACCESS_TOKEN_EXPIRES
  );

  const refreshToken = sign(
    {
      userId,
      officeId,
      mode: 'refresh',
    },
    CONFIG.JWT.REFRESH_TOKEN_EXPIRES
  );

  return {
    accessToken,
    refreshToken,
  };
}
