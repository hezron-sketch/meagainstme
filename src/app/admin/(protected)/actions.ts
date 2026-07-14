"use server";

import { redirect } from "next/navigation";

import { clearAdminCookie } from "@/lib/admin-auth";

export async function logout() {
  clearAdminCookie();
  redirect("/admin/login");
}
