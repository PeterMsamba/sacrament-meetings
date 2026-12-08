import crypto from "crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

const COOKIE_NAME = "smp_bishopric_session";

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is not configured.");
  }
  return secret;
}

function signPayload(payload: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
}

export async function createBishopricSession(username: string) {
  const expiresAt = Date.now() + 1000 * 60 * 60 * 12; // 12 hours
  const data = Buffer.from(JSON.stringify({ username, expiresAt })).toString(
    "base64url"
  );
  const sig = signPayload(data);
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, `${data}.${sig}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function clearBishopricSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getBishopricSession(): Promise<{
  username: string;
  expiresAt: number;
} | null> {
  try {
    await connection();
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token || !token.includes(".")) return null;

    const [data, sig] = token.split(".");
    if (!data || !sig) return null;

    const expectedSig = signPayload(data);
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    ) as { username?: string; expiresAt?: number };

    if (!parsed.username || !parsed.expiresAt || Date.now() > parsed.expiresAt) {
      return null;
    }

    return { username: parsed.username, expiresAt: parsed.expiresAt };
  } catch {
    return null;
  }
}