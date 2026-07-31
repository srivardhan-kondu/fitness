import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { notifyCoachOfLead } from "@/lib/email";
import { REQUIRED_FIELD_IDS, intakeSchema } from "@/lib/intake-schema";
import { clientIp, hashIp, rateLimit, sweepRateLimits } from "@/lib/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 5 submissions per IP per hour — generous for a person, useless for a bot. */
const LIMIT = 5;
const WINDOW_MS = 60 * 60 * 1000;

/** Reject oversized bodies before parsing them. */
const MAX_BODY_BYTES = 64 * 1024;

export async function POST(req: Request) {
  const ip = clientIp(req);

  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "That submission is too large." }, { status: 413 });
  }

  sweepRateLimits();
  const limited = rateLimit(`intake:${ip}`, LIMIT, WINDOW_MS);
  if (!limited.ok) {
    return NextResponse.json(
      { ok: false, error: "You've already submitted a few times. Please message the coach on Instagram instead." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed request." }, { status: 400 });
  }

  const parsed = intakeSchema.safeParse(body);
  if (!parsed.success) {
    // The honeypot is the one failure we don't explain — answer 200 so a bot
    // sees success and moves on, while nothing is written.
    const flat = parsed.error.flatten();
    if (flat.fieldErrors.hp) {
      console.warn(`[intake] honeypot tripped from ${hashIp(ip)}`);
      return NextResponse.json({ ok: true });
    }

    const fieldErrors: Record<string, string> = {};
    for (const [key, messages] of Object.entries(flat.fieldErrors)) {
      if (messages?.[0]) fieldErrors[key] = messages[0];
    }

    // A missing required field should read "Required", not whatever its type
    // rule says (an absent number coerces to NaN → "must be a number"). Same
    // wording the client shows, so the two never contradict each other.
    const raw = (body ?? {}) as Record<string, unknown>;
    for (const id of REQUIRED_FIELD_IDS) {
      if (fieldErrors[id] && (raw[id] === undefined || raw[id] === null || raw[id] === "")) {
        fieldErrors[id] = "Required";
      }
    }
    return NextResponse.json(
      { ok: false, error: "Some answers need fixing.", fieldErrors },
      { status: 422 },
    );
  }

  // Drop the honeypot; everything else is validated and safe to persist.
  const { hp: _hp, ...answers } = parsed.data as Record<string, unknown> & { hp?: string };
  const submittedAt = new Date();

  try {
    const lead = await prisma.lead.create({
      data: {
        firstName: String(answers.firstName),
        lastName: String(answers.lastName),
        email: String(answers.email),
        phone: String(answers.phone),
        age: typeof answers.age === "number" ? answers.age : null,
        gender: str(answers.gender),
        city: str(answers.city),
        primaryGoal: str(answers.primaryGoal),
        commitmentLevel: num(answers.commitmentLevel),
        trainingLevel: str(answers.trainingLevel),
        gymAccess: str(answers.gymAccess),
        preferredContact: str(answers.preferredContact),
        answers: answers as object,
        ipHash: hashIp(ip),
        userAgent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
      },
      select: { id: true },
    });

    // Awaited deliberately: on serverless the function can be frozen the
    // moment the response is returned, which would silently drop a
    // fire-and-forget send. notifyCoachOfLead never throws.
    const notified = await notifyCoachOfLead(answers, lead.id, submittedAt);
    if (!notified.sent) {
      console.warn(`[intake] lead ${lead.id} saved but coach not emailed`);
    }

    return NextResponse.json({ ok: true, id: lead.id }, { status: 201 });
  } catch (err) {
    console.error("[intake] failed to store lead:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          "We couldn't save your consultation. Please try again — or download your answers below and send them on Instagram.",
      },
      { status: 500 },
    );
  }
}

function str(v: unknown): string | null {
  const s = typeof v === "string" ? v.trim() : "";
  return s === "" ? null : s;
}

function num(v: unknown): number | null {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) && n !== 0 ? n : null;
}
