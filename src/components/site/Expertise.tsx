import { EXPERTISE } from "@/lib/site-content";

export function Expertise() {
  return (
    <section id="expertise" className="section section--tint">
      <div className="shell stack" style={{ gap: "clamp(26px,4vw,50px)" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 20,
          }}
        >
          <div className="stack" style={{ gap: 16 }}>
            <div className="eyebrow">Fitness Charii skills</div>
            <h2 className="display display--lg">My expertise</h2>
          </div>
          <div
            style={{
              fontSize: 13,
              letterSpacing: "1.4px",
              color: "rgba(242,239,233,.5)",
              textTransform: "uppercase",
            }}
          >
            Always learning. Always improving.
          </div>
        </div>

        <ul style={{ display: "grid", listStyle: "none", margin: 0, padding: 0 }}>
          {EXPERTISE.map((e, i) => (
            <li
              key={e.n}
              className={e.soon ? undefined : "expertise-row"}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "clamp(14px,3vw,32px)",
                padding: "22px 4px",
                borderTop: "1px solid var(--line)",
                borderBottom: i === EXPERTISE.length - 1 ? "1px solid var(--line)" : undefined,
                opacity: e.soon ? 0.72 : undefined,
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 15,
                  color: "var(--gold)",
                  minWidth: 34,
                }}
              >
                {e.n}
              </span>
              <span style={{ flex: 1, fontSize: "clamp(17px,2.2vw,28px)", fontWeight: 500 }}>{e.title}</span>
              {e.soon ? (
                <span
                  style={{
                    fontSize: 11,
                    letterSpacing: "1.6px",
                    textTransform: "uppercase",
                    color: "var(--gold)",
                    border: "1px solid rgba(227,178,60,.45)",
                    padding: "5px 10px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {e.tag}
                </span>
              ) : (
                <span
                  style={{
                    fontSize: 12,
                    letterSpacing: "1.6px",
                    textTransform: "uppercase",
                    color: "rgba(242,239,233,.4)",
                  }}
                >
                  {e.tag}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
