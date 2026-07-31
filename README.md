# Fitness Charii

Marketing site + client consultation intake + coach dashboard, in one Next.js app.

Converted from the original single-file `Fitness Charii.dc.html` design. The look is
unchanged; the form now actually goes somewhere.

---

## What happens when someone submits

```
Browser                    Server                        Coach
   │                          │                            │
   ├─ POST /api/intake ──────▶│                            │
   │                          ├─ rate limit (5/hr per IP)  │
   │                          ├─ honeypot check            │
   │                          ├─ Zod validation            │
   │                          ├─ save to MongoDB ──────────┤
   │                          ├─ email via Resend ────────▶│ 📧 full intake
   │◀── 201 + your own copy ──┤                            │    + dashboard link
   │                          │                            │
                                                           ▼
                                                    /admin dashboard
                                              New → Reviewed → Contacted
                                                  → Client / Declined
```

The email is **awaited, not fire-and-forget** — a serverless function can be frozen
the instant it responds, which silently drops background work. If the email fails the
submission still succeeds (201) and the lead is safe in the database; the failure is
logged. A broken mail provider must never cost a lead.

---

## Architecture

**One schema drives everything.** [`src/lib/intake-schema.ts`](src/lib/intake-schema.ts)
declares the 10 sections and their fields once. From that single definition come:

- the rendered form (`IntakeForm` maps over `SECTIONS`)
- the client-side validation
- the server-side Zod validation (so the API can't drift from the form)
- the coach's email layout
- the admin detail view's grouping
- the CSV export's column headers

Add a question there and it appears in all six places. No migration needed — anything
outside the promoted columns lands in the `answers` document.

```
src/
├─ app/
│  ├─ page.tsx                    public site (static)
│  ├─ globals.css                 design tokens + component classes
│  ├─ api/intake/route.ts         POST — validate, store, notify
│  ├─ admin/
│  │  ├─ login/                   password → signed session cookie
│  │  ├─ (panel)/                 route group: chrome + gated pages
│  │  │  ├─ page.tsx              lead list, pipeline, search, paging
│  │  │  └─ leads/[id]/page.tsx   full intake, status, notes, delete
│  │  ├─ export/route.ts          CSV download
│  │  └─ actions.ts               server actions (each re-checks auth)
│  └─ layout.tsx
├─ components/
│  ├─ site/                       one component per marketing section
│  ├─ form/                       IntakeForm + FormField
│  └─ admin/
├─ lib/
│  ├─ intake-schema.ts            ← single source of truth
│  ├─ site-content.ts             marketing copy, editable without touching layout
│  ├─ db.ts, auth.ts, email.ts, format.ts, request.ts
└─ middleware.ts                  gates /admin/* before any component runs
```

### Why an admin panel, not just email

Email alone means client health data sits permanently in an inbox with no way to
search it, no record of who has been replied to, and no way to see the shape of the
pipeline. The dashboard gives the coach a status per lead, private notes, filtering,
and a CSV export — and keeps the medical history in one controlled place.

---

## Security posture

This app stores medical history, medications, injuries and body measurements. What's in place:

| Concern | Handling |
|---|---|
| Admin access | Password → HMAC-SHA256 signed, httpOnly, 12h session cookie |
| Route protection | Edge middleware gates `/admin/*`; every server action **and** the CSV route re-check independently |
| Brute force | 8 login attempts per IP per 15 min |
| Spam | Honeypot field + 5 submissions per IP per hour + 64KB body cap |
| Password compare | Constant-time, so timing can't leak it |
| IP storage | Salted SHA-256 hash — no raw IP beside medical data |
| Search engines | `X-Robots-Tag: noindex` on `/admin`, plus `noindex` metadata |
| Headers | `X-Frame-Options: DENY`, `nosniff`, strict referrer policy |
| Injection | Prisma parameterises all queries; React escapes all output; email HTML is manually escaped |

**Known limits, by design:**

- The rate limiter is in-memory and therefore **per serverless instance**. It stops
  casual abuse, not a distributed attack. For a hard global limit, swap
  `rateLimit()` in `src/lib/request.ts` for Upstash Redis — no caller changes.
- One shared password, no per-user accounts or audit log. Correct for a single coach;
  revisit if anyone else ever needs access.
- Progress photos are **not** uploaded. See below.

### About the photo upload fields

The original design had three file inputs (front/side/back). They never actually
transmitted anything — the old code only recorded the *filenames*. Rather than
reproduce a control that silently does nothing, section 07 now tells the client the
coach will request photos over their preferred channel after review.

That is a deliberate call: storing identifiable body photos alongside medical history
needs private object storage with authenticated access, a retention policy and a
deletion path. It is worth doing properly, as its own piece of work, rather than
bolting on a public blob URL. **Say the word and I'll add it.**

---

## Setup

### 1. Database — MongoDB Atlas

Prisma's MongoDB connector **requires a replica set**. Atlas (including the free M0
tier) is one by default; a standalone local `mongod` is not and will fail to connect.

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. **Database Access** → add a user with a password
3. **Network Access** → allow `0.0.0.0/0` (Vercel's IPs are dynamic)
4. **Connect → Drivers** → copy the `mongodb+srv://…` string, append the database name

### 2. Environment

```bash
cp .env.example .env
```

Fill in `.env`, then generate a session secret:

```bash
openssl rand -base64 32
```

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Atlas connection string (URL-encode special chars in the password) |
| `ADMIN_PASSWORD` | What the coach types at `/admin/login` |
| `SESSION_SECRET` | Signs the session cookie — 32+ random chars |
| `RESEND_API_KEY` | Optional in dev; email is skipped and logged if unset |
| `RESEND_FROM` | Must be on a domain verified in Resend |
| `COACH_EMAIL` | Where new-lead alerts land |
| `NEXT_PUBLIC_SITE_URL` | Builds the "open in dashboard" link in emails |

### 3. Run

```bash
npm install
npm run db:push     # create collections + indexes
npm run dev         # http://localhost:3000
```

Dashboard: `http://localhost:3000/admin`

### 4. Email — Resend

1. Sign up at [resend.com](https://resend.com) (3,000 emails/month free)
2. Add and verify your sending domain (DNS records)
3. Create an API key → `RESEND_API_KEY`
4. Set `RESEND_FROM` to an address on that verified domain

Without a verified domain, Resend only delivers to your own address — fine for testing.

---

## Deploying to Vercel

```bash
npm i -g vercel
vercel
```

Then in **Project → Settings → Environment Variables**, add all seven variables from
`.env` (set `NEXT_PUBLIC_SITE_URL` to the real domain). Redeploy.

`npm run build` runs `prisma generate` first, so the client is always built against
the current schema.

**After the first deploy:**

- [ ] Submit a test application end to end
- [ ] Confirm the coach's email arrives (check spam on the first send)
- [ ] Sign in to `/admin` and confirm the lead is there
- [ ] Change `ADMIN_PASSWORD` from anything used during setup
- [ ] Confirm `/admin` is not indexed

---

## Editing content

| Change | File |
|---|---|
| Form questions, options, required fields | `src/lib/intake-schema.ts` |
| Headlines, pillars, expertise, testimonials | `src/lib/site-content.ts` |
| Client before/after photos | drop in `public/assets/`, set paths in `TRANSFORMATIONS` |
| Colours, type scale, spacing | `:root` in `src/app/globals.css` |

Transformation cards with `before: null` / `after: null` render a "photo coming soon"
frame rather than a broken image, so the section is safe to ship before the photos exist.

---

## Verified

Checked against a real MongoDB replica set:

- Homepage renders all 72 fields across 10 sections
- Validation: missing required → `Required`; bad email/phone/age → targeted messages
- Honeypot returns a fake `200` and writes nothing
- Rate limit returns `429` + `Retry-After` after 5 submissions
- Valid submission → `201`, persisted, email attempted
- Email failure still returns `201` (lead never lost)
- Session cookie: valid accepted; expired, bad-signature and payload-tampered all rejected
- Admin list, pipeline counts, case-insensitive search, status filter, empty states
- Status transition stamps `reviewedAt` once; notes save; delete removes the lead
- CSV export: correct headers, filtered variant, notes column, UTF-8 BOM
- Invalid ObjectId → `404`, not a `500`
- `npm audit` → 0 vulnerabilities

Not covered by automated tests: real email delivery through Resend, and visual
regression against the original design.
