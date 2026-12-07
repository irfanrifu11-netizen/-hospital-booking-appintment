import crypto from "node:crypto";
import { cookies } from "next/headers";

const DEFAULT_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbx0WHqYtraWf6nEaZ7P95uICG1aOCLytPJOY5euXNrnyIWfGmMSwGLLaiY0OYkQZV46xg/exec";

export const ADMIN_COOKIE_NAME = "bmh_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export function getScriptUrl(): string {
  return (process.env.APPS_SCRIPT_URL ?? DEFAULT_SCRIPT_URL).trim();
}

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "admin@123";
}

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    `bmh-fallback-secret-${getAdminPassword()}`
  );
}

function signPayload(payload: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
}

export function createSessionToken(): string {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `admin:${expiresAt}`;
  const signature = signPayload(payload);
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const lastDot = token.lastIndexOf(".");
  if (lastDot <= 0) return false;

  const payload = token.slice(0, lastDot);
  const signature = token.slice(lastDot + 1);
  const expected = signPayload(payload);

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

  const [, expStr] = payload.split(":");
  const expiresAt = Number(expStr);
  if (!Number.isFinite(expiresAt)) return false;
  return expiresAt > Math.floor(Date.now() / 1000);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword();
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
