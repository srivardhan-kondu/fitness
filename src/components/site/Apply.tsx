import { IntakeForm } from "@/components/form/IntakeForm";
import { APPLY_STEPS, INSTAGRAM_URL } from "@/lib/site-content";

export function Apply() {
  return (
    <section id="apply" className="section section--tint">
      <div className="shell stack" style={{ gap: "clamp(26px,4vw,44px)" }}>
        <div className="grid-auto" style={{ ["--min-col" as string]: "320px", ["--gap" as string]: "clamp(24px,4vw,44px)", alignItems: "start" }}>
          <div className="stack" style={{ gap: 20 }}>
            <div className="eyebrow">Step one</div>
            <h2 className="display display--md">Elite client consultation</h2>
            <p className="body" style={{ maxWidth: "44ch" }}>
              Before I build anything, I need your health details — goals, medical history, injuries, food habits,
              sleep, activity, measurements and mindset. Fill it once; your plan is built from it.
            </p>
          </div>

          <div className="stack" style={{ gap: 18 }}>
            <ol className="stack" style={{ gap: 1, background: "rgba(242,239,233,.1)", border: "1px solid rgba(242,239,233,.1)", listStyle: "none", margin: 0, padding: 0 }}>
              {APPLY_STEPS.map((s) => (
                <li key={s.n} style={{ background: "var(--surface-3)", padding: "18px 20px", display: "flex", gap: 14, alignItems: "flex-start" }}>
                  <span style={{ fontFamily: "var(--font-display)", color: "var(--gold)", fontSize: 14 }}>{s.n}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{s.title}</div>
                    <div style={{ fontSize: 13, color: "var(--text-55)", paddingTop: 4 }}>{s.body}</div>
                  </div>
                </li>
              ))}
            </ol>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <a href="#form" className="btn btn--gold" style={{ minHeight: 50, padding: "0 26px", fontSize: 13.5 }}>
                Start the form
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--ghost"
                style={{ minHeight: 50, padding: "0 24px", fontSize: 13.5 }}
              >
                Ask a question first
              </a>
            </div>

            <p className="meta" style={{ margin: 0 }}>
              Your health details are used only to build your coaching plan. Nothing is shared.
            </p>
          </div>
        </div>

        <div id="form" className="stack" style={{ gap: "clamp(16px,2.4vw,26px)", scrollMarginTop: 80 }}>
          <IntakeForm />
        </div>
      </div>
    </section>
  );
}
