import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site-content";

export function FinalCta() {
  return (
    <section style={{ padding: "clamp(64px,9vw,130px) var(--pad-x)", textAlign: "center" }}>
      <div className="stack" style={{ maxWidth: 820, margin: "0 auto", gap: 24, alignItems: "center" }}>
        <h2 className="display" style={{ fontSize: "clamp(32px,5vw,68px)" }}>
          Ready to transform your lifestyle?
        </h2>
        <p style={{ margin: 0, fontSize: "clamp(15px,1.7vw,19px)", lineHeight: 1.7, color: "var(--text-70)" }}>
          Don&apos;t just chase weight loss. Build strength. Build confidence.{" "}
          <span className="gold">Build a healthier future.</span>
        </p>
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="cta-card"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            alignItems: "center",
            border: "1px solid rgba(227,178,60,.5)",
            padding: "26px 44px",
            background: "linear-gradient(160deg,rgba(227,178,60,.1),rgba(7,7,6,0))",
            color: "var(--cream)",
          }}
        >
          <span style={{ fontSize: 11, letterSpacing: "3px", textTransform: "uppercase", color: "rgba(242,239,233,.6)" }}>
            Send this DM
          </span>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(26px,3.4vw,40px)",
              textTransform: "uppercase",
              color: "var(--gold)",
            }}
          >
            DM &quot;Coach&quot;
          </span>
          <span style={{ fontSize: 13, letterSpacing: "1.6px", color: "var(--text-70)" }}>{INSTAGRAM_HANDLE}</span>
        </a>
      </div>
    </section>
  );
}
