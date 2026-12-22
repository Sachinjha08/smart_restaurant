import { createHmac, timingSafeEqual } from "node:crypto";

export const platformAdminCookie = "savor_platform_admin";
const sessionLifetimeSeconds = 60 * 60 * 12;

function safeEqual(left: string, right: string) {
  const leftHash = createHmac("sha256", "savor-admin-compare").update(left).digest();
  const rightHash = createHmac("sha256", "savor-admin-compare").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

function sessionSecret() {
  const secret = process.env.PLATFORM_ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("PLATFORM_ADMIN_SESSION_SECRET is missing.");
  return secret;
}

export function verifyAdminCredentials(email: string, password: string) {
  const configuredEmail = process.env.PLATFORM_ADMIN_EMAIL;
  const configuredPassword = process.env.PLATFORM_ADMIN_PASSWORD;
  if (!configuredEmail || !configuredPassword) throw new Error("Platform admin login is not configured.");
  return safeEqual(email.trim().toLowerCase(), configuredEmail.trim().toLowerCase()) && safeEqual(password, configuredPassword);
}

export function createAdminSession(email: string) {
  const payload = Buffer.from(JSON.stringify({ email: email.trim().toLowerCase(), expiresAt: Date.now() + sessionLifetimeSeconds * 1000 })).toString("base64url");
  const signature = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  return { token: `${payload}.${signature}`, maxAge: sessionLifetimeSeconds };
}

export function isPlatformAdmin(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const escapedName = platformAdminCookie.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const token = cookieHeader.match(new RegExp(`(?:^|;\\s*)${escapedName}=([^;]+)`))?.[1];
  if (!token) return false;

  try {
    const [payload, suppliedSignature] = decodeURIComponent(token).split(".");
    if (!payload || !suppliedSignature) return false;
    const expectedSignature = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
    const expected = Buffer.from(expectedSignature);
    const supplied = Buffer.from(suppliedSignature);
    if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return false;
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { email?: string; expiresAt?: number };
    return Boolean(claims.email && claims.email.toLowerCase() === process.env.PLATFORM_ADMIN_EMAIL?.trim().toLowerCase() && claims.expiresAt && claims.expiresAt > Date.now());
  } catch {
    return false;
  }
}
