// third-party
import { hashSync, compareSync } from 'bcrypt';

// config
import { CONFIG } from '~/shared/config';

export function hashPassword(password: string) {
  return hashSync(password, CONFIG.APP_SALT_ROUNDS);
}

export function comparePassword(rawPassword: string, hashedPassword: string) {
  return compareSync(rawPassword, hashedPassword);
}
