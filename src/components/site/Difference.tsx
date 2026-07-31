import { FITNESS_CHARII, TYPICAL_TRAINER } from "@/lib/site-content";

function Column({
  heading,
  items,
  variant,
}: {
  heading: string;
  items: readonly string[];
  variant: "them" | "us";
}) {
  const us = variant === "us";
  return (
    <div
      className="stack"
      style={{
        border: `1px solid ${us ? "rgba(227,178,60,.45)" : "var(--line)"}`,
        padding: "clamp(24px,3vw,36px)",
        gap: 18,
        background: us
          ? "linear-gradient(160deg,rgba(227,178,60,.09),rgba(7,7,6,0) 60%),var(--surface)"
          : "var(--surface)",
      }}
    >
      <div
        style={{
          fontSize: 12,
          letterSpacing: "2.6px",
          textTransform: "uppercase",
          color: us ? "var(--gold)" : "rgba(242,239,233,.5)",
          fontWeight: 600,
        }}
      >
        {heading}
      </div>
      <ul
        className="stack"
        style={{
          gap: 14,
          fontSize: 15.5,
          color: us ? undefined : "var(--text-62)",
          listStyle: "none",
          margin: 0,
          padding: 0,
        }}
      >
        {items.map((item) => (
          <li key={item} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <span aria-hidden="true" style={{ color: us ? "var(--gold)" : "var(--danger)" }}>
              {us ? "✓" : "✕"}
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Difference() {
  return (
    <section className="section">
      <div className="shell stack" style={{ maxWidth: 1100, gap: "clamp(26px,4vw,46px)" }}>
        <div className="stack" style={{ gap: 14, alignItems: "center", textAlign: "center" }}>
          <div className="eyebrow">The difference</div>
          <h2 className="display display--md">What makes me different</h2>
        </div>
        <div className="grid-auto" style={{ ["--min-col" as string]: "300px", ["--gap" as string]: "clamp(18px,3vw,28px)" }}>
          <Column heading="Typical trainer" items={TYPICAL_TRAINER} variant="them" />
          <Column heading="Fitness Charii" items={FITNESS_CHARII} variant="us" />
        </div>
      </div>
    </section>
  );
}
