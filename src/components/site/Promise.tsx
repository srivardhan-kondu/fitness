export function Promise() {
  return (
    <section
      style={{
        position: "relative",
        padding: "clamp(64px,9vw,140px) var(--pad-x)",
        borderBottom: "1px solid var(--line-soft)",
        overflow: "hidden",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/coach-mirror-red.jpg"
        alt=""
        aria-hidden="true"
        loading="lazy"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "50% 20%",
          opacity: 0.32,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(120% 90% at 20% 30%,rgba(7,7,6,.7),rgba(7,7,6,.95))",
        }}
      />
      <div className="stack" style={{ position: "relative", maxWidth: 900, margin: "0 auto", gap: 22 }}>
        <div className="eyebrow">My promise</div>
        <p
          style={{
            margin: 0,
            fontSize: "clamp(20px,3vw,38px)",
            lineHeight: 1.35,
            fontWeight: 300,
            color: "rgba(242,239,233,.9)",
          }}
        >
          I won&apos;t sell shortcuts.
          <br />
          I won&apos;t promote crash diets.
          <br />
          I won&apos;t promise impossible results.
        </p>
        <p
          style={{
            margin: 0,
            fontFamily: "var(--font-display)",
            fontSize: "clamp(24px,3.4vw,44px)",
            lineHeight: 1.15,
            textTransform: "uppercase",
            color: "var(--gold)",
          }}
        >
          I&apos;ll teach you how to build a body that lasts a lifetime.
        </p>
      </div>
    </section>
  );
}
