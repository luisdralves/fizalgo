import 'server-only';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

// node:crypto scrypt: no native addon, ABI-safe in the bun-build / node-run pipeline.
const scryptAsync = promisify(scrypt);
const KEYLEN = 64;

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scryptAsync(password.normalize('NFKC'), salt, KEYLEN)) as Buffer;
  return `${salt}:${derived.toString('hex')}`;
};

export const verifyPassword = async (hash: string, password: string): Promise<boolean> => {
  const [salt, key] = hash.split(':');
  if (!salt || !key) {
    return false;
  }
  const keyBuffer = Buffer.from(key, 'hex');
  const derived = (await scryptAsync(password.normalize('NFKC'), salt, KEYLEN)) as Buffer;
  return keyBuffer.length === derived.length && timingSafeEqual(keyBuffer, derived);
};
