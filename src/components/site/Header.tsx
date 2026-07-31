import { NAV_LINKS } from "@/lib/site-content";

export function Header() {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 20,
        flexWrap: "wrap",
        padding: "14px clamp(16px,4vw,56px)",
        background: "rgba(7,7,6,.82)",
        backdropFilter: "blur(14px)",
        borderBottom: "1px solid var(--line-gold-soft)",
      }}
    >
      <a href="#top" style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--cream)" }}>
        <span
          style={{
            display: "grid",
            placeItems: "center",
            width: 34,
            height: 34,
            border: "1px solid rgba(227,178,60,.55)",
            color: "var(--gold)",
            fontFamily: "var(--font-display)",
            fontSize: 17,
            letterSpacing: ".5px",
          }}
        >
          FC
        </span>
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 17,
            letterSpacing: "2.4px",
            textTransform: "uppercase",
          }}
        >
          Fitness Charii
        </span>
      </a>

      <nav
        style={{
          display: "flex",
          alignItems: "center",
          gap: "clamp(14px,2vw,30px)",
          flexWrap: "wrap",
          fontSize: 12.5,
          letterSpacing: "1.6px",
          textTransform: "uppercase",
          fontWeight: 500,
        }}
      >
        {NAV_LINKS.map((l) => (
          <a key={l.href} href={l.href} className="navlink">
            {l.label}
          </a>
        ))}
        <a href="#apply" className="btn btn--gold" style={{ minHeight: 40, padding: "0 20px", letterSpacing: "1.4px" }}>
          Start now
        </a>
      </nav>
    </header>
  );
}
