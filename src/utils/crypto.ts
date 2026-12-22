/**
 * Salted SHA-256 PIN hashing using the browser Web Crypto API.
 * Mirrors PinCrypto.kt in the native Android implementation — plain PINs are never persisted.
 */

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateSaltHex(byteLength = 16): string {
  const buffer = new Uint8Array(byteLength);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(buffer);
  } else {
    for (let i = 0; i < byteLength; i += 1) {
      buffer[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytesToHex(buffer);
}

/**
 * Computes SHA-256(salt + ":" + pin) as lowercase hex.
 */
export async function hashPin(pin: string, saltHex: string): Promise<string> {
  const input = `${saltHex}:${pin}`;
  const data = new TextEncoder().encode(input);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return bytesToHex(new Uint8Array(digest));
  }
  // Fallback deterministic mixing only if subtle crypto is unavailable in an insecure context
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

/**
 * Constant-time string comparison to avoid timing side channels.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyPin(
  candidatePin: string,
  storedHash: string,
  storedSalt: string
): Promise<boolean> {
  const computed = await hashPin(candidatePin, storedSalt);
  return constantTimeEqual(computed, storedHash);
}
