import { MARQUEE_ITEMS } from "@/lib/site-content";

function Track() {
  return (
    <div
      style={{
        display: "flex",
        gap: 44,
        paddingRight: 44,
        fontFamily: "var(--font-display)",
        fontSize: "clamp(15px,1.7vw,22px)",
        letterSpacing: "3px",
        textTransform: "uppercase",
        color: "rgba(242,239,233,.34)",
        whiteSpace: "nowrap",
        alignItems: "center",
      }}
    >
      {MARQUEE_ITEMS.map((item) => (
        <span key={item} style={{ display: "contents" }}>
          <span>{item}</span>
          <span className="gold">/</span>
        </span>
      ))}
    </div>
  );
}

export function Marquee() {
  return (
    <div
      aria-hidden="true"
      style={{
        overflow: "hidden",
        borderBottom: "1px solid var(--line-gold-soft)",
        background: "var(--surface-3)",
        padding: "16px 0",
      }}
    >
      <div style={{ display: "flex", width: "max-content", animation: "mq 34s linear infinite" }}>
        {/* Duplicated so the -50% translate loops seamlessly. */}
        <Track />
        <Track />
      </div>
    </div>
  );
}
