import crypto from "crypto";

export interface AuthPayload {
  sub: string;
  username: string;
  iat: number;
  exp: number;
}

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set (min 16 chars) in production.");
  }
  return EPHEMERAL_DEV_SECRET;
}

const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString("hex");

export function warnIfEphemeralSecret(): void {
  const configured = process.env.SESSION_SECRET?.trim();
  if (!configured || configured.length < 16) {
    console.warn("[auth] SESSION_SECRET not set; using an ephemeral secret for this process. Sessions will reset on restart.");
  }
}

/** Hash a password with a unique 16-byte random salt using scrypt. */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

/** Verify a password against a stored scrypt hash using timing-safe comparison. */
export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith("scrypt$")) return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3) return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const expectedBuf = Buffer.from(expectedHex, "hex");
  const actualBuf = crypto.scryptSync(password, salt, expectedBuf.length);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}

/** Sign an HS256 JWT session token using Node's built-in crypto module. */
export function signSessionToken(userId: string, username: string): string {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const now = Math.floor(Date.now() / 1000);
  const payload: AuthPayload = {
    sub: userId,
    username,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const body = base64UrlEncode(JSON.stringify(payload));
  const signature = crypto
    .createHmac("sha256", getSessionSecret())
    .update(`${header}.${body}`)
    .digest();
  return `${header}.${body}.${base64UrlEncode(signature)}`;
}

/** Verify an HS256 JWT session token. Returns null if invalid or expired. */
export function verifySessionToken(token: string | undefined | null): AuthPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, sigB64] = parts;
  if (!header || !body || !sigB64) return null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getSessionSecret())
      .update(`${header}.${body}`)
      .digest();
    const actualSig = base64UrlDecode(sigB64);
    if (expectedSig.length !== actualSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, actualSig)) return null;

    const payload = JSON.parse(base64UrlDecode(body).toString("utf8")) as AuthPayload;
    if (!payload.sub || !payload.username || typeof payload.exp !== "number") return null;
    if (payload.exp <= Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

// Common passwords that should be rejected
const COMMON_PASSWORDS = new Set([
  "password", "12345678", "qwertyui", "123456789", "1234567890",
  "password123", "qwerty123", "11111111", "22222222", "admin123",
  "letmein123", "welcome123", "monkey123", "dragon123", "master123",
  "login123", "abc123456", "1234567891", "iloveyou12", "shadow123",
  "sunshine12", "football12", "princess12", "baseball12", "superman12",
]);

export function validateUsername(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== "string") return { ok: false, error: "Username is required" };
  const value = raw.trim();
  if (value.length < 3 || value.length > 24) {
    return { ok: false, error: "Username must be 3 to 24 characters" };
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
    return { ok: false, error: "Username can only contain letters, numbers, _ and -" };
  }
  return { ok: true, value };
}

export function validatePassword(
  raw: unknown,
  username?: string
): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== "string") return { ok: false, error: "Password is required" };
  if (raw.length < 8 || raw.length > 128) {
    return { ok: false, error: "Password must be at least 8 characters (max 128)" };
  }

  // Reject username-as-password (case-insensitive)
  if (username) {
    if (raw.toLowerCase() === username.toLowerCase()) {
      return { ok: false, error: "Password cannot be the same as your username" };
    }
  }

  // Reject common passwords (case-insensitive)
  if (COMMON_PASSWORDS.has(raw.toLowerCase())) {
    return { ok: false, error: "This password is too common. Please choose a stronger one." };
  }

  return { ok: true, value: raw };
}
