import Link from "next/link";
import { logout } from "../actions";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-shell">
      <header className="admin-bar">
        <Link href="/admin" className="admin-bar__brand">
          <span
            style={{
              display: "grid",
              placeItems: "center",
              width: 30,
              height: 30,
              border: "1px solid rgba(227,178,60,.55)",
              color: "var(--gold)",
              fontSize: 15,
            }}
          >
            FC
          </span>
          Fitness Charii
          <span className="admin-bar__tag">Coach</span>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn--quiet btn--sm">
            View site
          </a>
          <form action={logout}>
            <button type="submit" className="btn btn--quiet btn--sm">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <main className="admin-main">{children}</main>
    </div>
  );
}
