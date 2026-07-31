import { HERO_STATS, INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site-content";

export function Hero() {
  return (
    <section
      id="top"
      style={{
        position: "relative",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,380px),1fr))",
        alignItems: "stretch",
        minHeight: "min(88vh,880px)",
        borderBottom: "1px solid var(--line-gold-soft)",
      }}
    >
      <div
        className="fade-up"
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 26,
          padding: "clamp(40px,6vw,90px) var(--pad-x)",
        }}
      >
        <div className="eyebrow eyebrow--rule">Online strength &amp; lifestyle coach</div>

        <h1 className="display display--xl">
          Not just another
          <br />
          <span className="gold">trainer.</span>
        </h1>

        <p className="lead" style={{ maxWidth: "46ch" }}>
          I don&apos;t just help people lose weight. I help them move better, become stronger and live healthier — with
          training and nutrition built around your body, not a template.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, paddingTop: 4 }}>
          <a href="#apply" className="btn btn--gold">
            Apply for coaching
          </a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
            DM &quot;Coach&quot; on Instagram
          </a>
        </div>

        <dl
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "clamp(20px,4vw,44px)",
            paddingTop: 14,
            marginTop: 6,
            marginBottom: 0,
            borderTop: "1px solid rgba(242,239,233,.1)",
          }}
        >
          {HERO_STATS.map((s) => (
            <div key={s.label} style={{ paddingTop: 18 }}>
              <dd
                style={{
                  margin: 0,
                  fontFamily: "var(--font-display)",
                  fontSize: 30,
                  color: "var(--gold)",
                  lineHeight: 1,
                }}
              >
                {s.value}
              </dd>
              <dt
                style={{
                  fontSize: 11.5,
                  letterSpacing: "1.8px",
                  textTransform: "uppercase",
                  color: "var(--text-55)",
                  paddingTop: 6,
                }}
              >
                {s.label}
              </dt>
            </div>
          ))}
        </dl>
      </div>

      <div style={{ position: "relative", minHeight: "clamp(380px,60vh,880px)", background: "var(--surface-2)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/coach-side.jpg"
          alt="Fitness Charii training"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "52% 28%",
            filter: "contrast(1.06) saturate(.95)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg,rgba(7,7,6,.96) 0%,rgba(7,7,6,.35) 34%,rgba(7,7,6,0) 62%),linear-gradient(0deg,rgba(7,7,6,.85),rgba(7,7,6,0) 45%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "clamp(18px,3vw,34px)",
            right: "clamp(18px,3vw,34px)",
            padding: "14px 18px",
            border: "1px solid rgba(227,178,60,.4)",
            background: "rgba(7,7,6,.62)",
            backdropFilter: "blur(6px)",
          }}
        >
          <div style={{ fontSize: 10.5, letterSpacing: "2.6px", textTransform: "uppercase", color: "var(--gold)" }}>
            Coach
          </div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 19,
              letterSpacing: "1.4px",
              textTransform: "uppercase",
              paddingTop: 4,
            }}
          >
            {INSTAGRAM_HANDLE}
          </div>
        </div>
      </div>
    </section>
  );
}
