import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const ADMIN_COOKIE = "lolim_admin";

// ponytail: cookie value IS the shared secret (httpOnly, so client JS never
// sees it). One operator, one secret — a real user/session table can come
// later if this ever needs more than one admin.
export function isAdminAuthed() {
  const value = cookies().get(ADMIN_COOKIE)?.value;
  return Boolean(value && process.env.ADMIN_SECRET && value === process.env.ADMIN_SECRET);
}

export function requireAdmin() {
  if (!isAdminAuthed()) redirect("/admin/login");
}

export function setAdminCookie() {
  cookies().set(ADMIN_COOKIE, process.env.ADMIN_SECRET!, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAdminCookie() {
  cookies().delete(ADMIN_COOKIE);
}
