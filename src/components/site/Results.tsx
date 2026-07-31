import { TRANSFORMATIONS, type Transformation } from "@/lib/site-content";

/**
 * Renders a photo, or an explicit empty frame when the coach hasn't supplied
 * one yet. The original design used a drag-and-drop editor widget here; on a
 * deployed site the photo paths come from site-content.ts instead.
 */
function Frame({ src, alt, label }: { src: string | null; alt: string; label: "Before" | "After" }) {
  const after = label === "After";
  return (
    <div style={{ position: "relative", aspectRatio: "3/4", overflow: "hidden", background: "#111" }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 34%",
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            padding: 16,
            textAlign: "center",
            border: "1px dashed rgba(242,239,233,.16)",
            fontSize: 11,
            letterSpacing: "1.6px",
            textTransform: "uppercase",
            color: "rgba(242,239,233,.3)",
          }}
        >
          Photo coming soon
        </div>
      )}
      <div
        style={{
          position: "absolute",
          top: 10,
          left: 10,
          padding: "5px 10px",
          background: after ? "rgba(227,178,60,.92)" : "rgba(7,7,6,.8)",
          color: after ? "var(--surface)" : undefined,
          border: after ? undefined : "1px solid rgba(242,239,233,.22)",
          fontSize: 10,
          letterSpacing: "2px",
          textTransform: "uppercase",
          fontWeight: after ? 600 : 400,
          pointerEvents: "none",
        }}
      >
        {label}
      </div>
    </div>
  );
}

function Card({ t }: { t: Transformation }) {
  return (
    <article
      className="stack"
      style={{
        border: `1px solid ${t.featured ? "var(--line-gold)" : "var(--line)"}`,
        background: "var(--surface-3)",
      }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, background: "rgba(242,239,233,.14)" }}>
        <Frame src={t.before} alt={`${t.client} before`} label="Before" />
        <Frame src={t.after} alt={`${t.client} after`} label="After" />
      </div>
      <div className="stack" style={{ padding: 20, gap: 12 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
          <h3
            style={{
              margin: 0,
              fontFamily: "var(--font-display)",
              fontWeight: 400,
              fontSize: 20,
              letterSpacing: "1px",
              textTransform: "uppercase",
            }}
          >
            {t.title}
          </h3>
          <div style={{ fontSize: 11, letterSpacing: "1.8px", textTransform: "uppercase", color: "var(--text-45)" }}>
            {t.client}
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          {t.tags.map((tag) => (
            <span key={tag} className={t.featured ? "chip chip--gold" : "chip"}>
              {tag}
            </span>
          ))}
        </div>
        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65, color: "rgba(242,239,233,.6)" }}>{t.story}</p>
      </div>
    </article>
  );
}

function CoachFrame({ src, caption, gold }: { src: string; caption: string; gold?: boolean }) {
  return (
    <div
      style={{
        position: "relative",
        aspectRatio: "3/4",
        overflow: "hidden",
        border: `1px solid ${gold ? "var(--line-gold)" : "var(--line)"}`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={caption}
        loading="lazy"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "50% 25%",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(0deg,rgba(7,7,6,.88),rgba(7,7,6,0) 55%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 12,
          left: 12,
          right: 12,
          fontSize: 11,
          letterSpacing: "1.8px",
          textTransform: "uppercase",
          color: gold ? "var(--gold)" : "rgba(242,239,233,.8)",
          pointerEvents: "none",
        }}
      >
        {caption}
      </div>
    </div>
  );
}

export function Results() {
  return (
    <section id="results" className="section section--tint">
      <div className="shell stack" style={{ gap: "clamp(28px,4vw,52px)" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 20,
          }}
        >
          <div className="stack" style={{ gap: 14 }}>
            <div className="eyebrow">Client results</div>
            <h2 className="display display--md">
              Real people.
              <br />
              Real results.
            </h2>
          </div>
          <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: "var(--text-55)", maxWidth: "34ch" }}>
            Strength gained. Confidence built. Progress sustained. Every pair below is the same person, same angle,
            months apart.
          </p>
        </div>

        <div
          className="grid-auto"
          style={{ ["--min-col" as string]: "340px", ["--gap" as string]: "clamp(18px,2.6vw,30px)", alignItems: "start" }}
        >
          {TRANSFORMATIONS.map((t) => (
            <Card key={t.id} t={t} />
          ))}
        </div>

        <div
          className="grid-auto"
          style={{
            ["--min-col" as string]: "300px",
            ["--gap" as string]: "clamp(18px,2.6vw,30px)",
            alignItems: "center",
            paddingTop: "clamp(8px,2vw,18px)",
            borderTop: "1px solid rgba(242,239,233,.1)",
          }}
        >
          <div className="stack" style={{ gap: 14 }}>
            <div className="eyebrow">My own transformation</div>
            <h3 className="display display--sm">I coach the way I train</h3>
            <p style={{ margin: 0, maxWidth: "40ch", fontSize: 14.5, lineHeight: 1.7, color: "var(--text-62)" }}>
              Progressive, honest and boringly consistent. Still building — endurance and posterior chain are next.
            </p>
          </div>
          <CoachFrame src="/assets/coach-early.jpg" caption="Where I started" />
          <CoachFrame src="/assets/coach-flex.jpg" caption="Today" gold />
        </div>
      </div>
    </section>
  );
}
