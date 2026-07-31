import { INSTAGRAM_URL } from "@/lib/site-content";

export function Footer() {
  return (
    <footer
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 18,
        alignItems: "center",
        justifyContent: "space-between",
        padding: "28px var(--pad-x)",
        borderTop: "1px solid rgba(242,239,233,.1)",
        background: "var(--surface)",
        fontSize: 12.5,
        color: "var(--text-45)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span
          style={{
            fontFamily: "var(--font-display)",
            letterSpacing: "2.2px",
            textTransform: "uppercase",
            color: "var(--cream)",
            fontSize: 14,
          }}
        >
          Fitness Charii
        </span>
        <span>· Online coaching</span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
          Instagram
        </a>
        <a href="#form">Client form</a>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}
