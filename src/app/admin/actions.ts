"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { LeadStatus } from "@prisma/client";
import {
  SESSION_COOKIE,
  createSession,
  sessionCookieOptions,
  verifyPassword,
  verifySession,
} from "@/lib/auth";
import { isObjectId, prisma } from "@/lib/db";
import { rateLimit } from "@/lib/request";

export interface LoginState {
  error?: string;
}

/**
 * Every mutating action re-checks the session. Middleware already gates the
 * /admin pages, but server actions are POST endpoints in their own right and
 * are reachable directly — they must not rely on the page guard.
 */
async function requireSession(): Promise<void> {
  const store = await cookies();
  if (!(await verifySession(store.get(SESSION_COOKIE)?.value))) {
    redirect("/admin/login");
  }
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/admin");

  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  // 8 attempts per 15 minutes makes an online guessing attack impractical.
  if (!rateLimit(`login:${ip}`, 8, 15 * 60 * 1000).ok) {
    return { error: "Too many attempts. Wait 15 minutes and try again." };
  }

  if (!password || !(await verifyPassword(password))) {
    return { error: "That password isn't right." };
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, await createSession(), sessionCookieOptions());

  // Only ever bounce to an internal path — never to a caller-supplied host.
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", sessionCookieOptions(0));
  redirect("/admin/login");
}

export async function updateLeadStatus(formData: FormData): Promise<void> {
  await requireSession();

  const id = String(formData.get("id") ?? "");
  const raw = String(formData.get("status") ?? "");
  if (!isObjectId(id) || !(raw in LeadStatus)) return;

  const status = raw as LeadStatus;
  const existing = await prisma.lead.findUnique({ where: { id }, select: { reviewedAt: true } });
  if (!existing) return;

  await prisma.lead.update({
    where: { id },
    data: {
      status,
      // Stamped once, the first time the lead leaves the NEW column.
      reviewedAt: existing.reviewedAt ?? (status === LeadStatus.NEW ? null : new Date()),
    },
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/leads/${id}`);
}

export async function saveCoachNotes(formData: FormData): Promise<void> {
  await requireSession();

  const id = String(formData.get("id") ?? "");
  const notes = String(formData.get("coachNotes") ?? "").slice(0, 5000);
  if (!isObjectId(id)) return;

  await prisma.lead.update({ where: { id }, data: { coachNotes: notes || null } });
  revalidatePath(`/admin/leads/${id}`);
}

export async function deleteLead(formData: FormData): Promise<void> {
  await requireSession();

  const id = String(formData.get("id") ?? "");
  if (!isObjectId(id)) return;

  // Tolerate an already-deleted record (double submit, stale tab).
  await prisma.lead.deleteMany({ where: { id } });

  revalidatePath("/admin");
  redirect("/admin");
}
