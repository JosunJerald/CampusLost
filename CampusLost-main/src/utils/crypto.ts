/**
 * Utility functions for client-side cryptographic hashing and secure token generation.
 * Uses the native Web Crypto API (supported in all modern browsers) without external dependencies.
 */

/**
 * Computes the SHA-256 hash of a string.
 * Used for verifying administrator invitation tokens without storing plaintext secrets.
 */
export async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message.trim());
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Generates an institutional admin invitation code in the format:
 * EEC-ADM-XXXX-XXXX using cryptographically secure random values.
 * Excludes ambiguous characters (0, O, 1, I) for readability.
 */
export function generateSecureAdminInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const randomBytes = new Uint8Array(8);
  crypto.getRandomValues(randomBytes);
  const p1 = Array.from(randomBytes.slice(0, 4)).map((b) => chars[b % chars.length]).join('');
  const p2 = Array.from(randomBytes.slice(4, 8)).map((b) => chars[b % chars.length]).join('');
  return `EEC-ADM-${p1}-${p2}`;
}
