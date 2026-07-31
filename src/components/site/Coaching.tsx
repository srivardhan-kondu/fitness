import { COACHING_PILLARS } from "@/lib/site-content";

export function Coaching() {
  return (
    <section
      id="coaching"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))",
        gap: "clamp(30px,5vw,70px)",
        alignItems: "center",
        padding: "var(--pad-y) var(--pad-x)",
        borderBottom: "1px solid var(--line-soft)",
      }}
    >
      <div className="stack" style={{ gap: 24 }}>
        <div className="eyebrow">Built around you</div>
        <h2 className="display display--lg">Customized coaching</h2>
        <p className="body" style={{ maxWidth: "48ch" }}>
          Your plan starts with your body, your schedule, your food and your history — collected properly before day
          one, then adjusted every week as you progress.
        </p>

        <div className="grid-hairline">
          {COACHING_PILLARS.map((p) => (
            <div key={p.n} style={{ padding: "22px 20px" }}>
              <div style={{ fontSize: 11, letterSpacing: "2px", color: "var(--gold)" }}>{p.n}</div>
              <div style={{ fontWeight: 600, fontSize: 15.5, paddingTop: 10 }}>{p.title}</div>
              <div style={{ fontSize: 13, lineHeight: 1.6, color: "var(--text-55)", paddingTop: 6 }}>{p.body}</div>
            </div>
          ))}
          <div
            style={{
              padding: "22px 20px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 20,
                color: "var(--gold)",
                textTransform: "uppercase",
                lineHeight: 1.1,
              }}
            >
              Train movement,
              <br />
              not just weight
            </div>
          </div>
        </div>
      </div>

      <div style={{ position: "relative", minHeight: "clamp(360px,52vw,620px)", border: "1px solid var(--line)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/coach-mirror-black.jpg"
          alt="Coach progress"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 22%",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(0deg,rgba(7,7,6,.9),rgba(7,7,6,0) 55%)",
          }}
        />
        <p
          style={{
            position: "absolute",
            left: "clamp(18px,3vw,32px)",
            right: "clamp(18px,3vw,32px)",
            bottom: "clamp(18px,3vw,30px)",
            margin: 0,
            fontSize: "clamp(15px,1.6vw,19px)",
            lineHeight: 1.55,
            fontWeight: 500,
          }}
        >
          My goal isn&apos;t a 30-day transformation. <span className="gold">My goal is helping you stay strong for life.</span>
        </p>
      </div>
    </section>
  );
}
