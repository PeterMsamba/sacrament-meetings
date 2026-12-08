"use server";

import { redirect } from "next/navigation";
import { clearBishopricSession, createBishopricSession } from "./auth";

export type LoginState = {
  error?: string;
};

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const expectedPasscode = process.env.BISHOPRIC_PASSCODE;
  if (!expectedPasscode) {
    return { error: "Server authentication is not configured." };
  }

  if (!username || password !== expectedPasscode) {
    return { error: "Invalid bishopric credentials. Please try again." };
  }

  await createBishopricSession(username);
  redirect("/meetings");
}

export async function logoutAction() {
  await clearBishopricSession();
  redirect("/login");
}