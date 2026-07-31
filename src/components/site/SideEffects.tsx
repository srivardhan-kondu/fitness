import { SIDE_EFFECTS } from "@/lib/site-content";

export function SideEffects() {
  return (
    <section className="section">
      <div className="shell stack" style={{ maxWidth: 1100, gap: "clamp(26px,4vw,44px)" }}>
        <div className="stack" style={{ gap: 14, alignItems: "center", textAlign: "center" }}>
          <div className="eyebrow">Fair warning</div>
          <h2 className="display display--md">Side effects of training with me</h2>
        </div>

        <ul className="grid-hairline" style={{ ["--min-col" as string]: "240px", listStyle: "none", margin: 0, padding: 0 }}>
          {SIDE_EFFECTS.map((s) => (
            <li
              key={s}
              style={{
                background: "var(--surface)",
                padding: 22,
                display: "flex",
                gap: 12,
                alignItems: "center",
                fontSize: 15.5,
              }}
            >
              <span aria-hidden="true" className="gold">
                ✓
              </span>
              {s}
            </li>
          ))}
        </ul>

        <div style={{ textAlign: "center", fontSize: 13, letterSpacing: "2px", textTransform: "uppercase", color: "var(--gold)" }}>
          Side effects are permanent. You&apos;ve been warned.
        </div>
      </div>
    </section>
  );
}
