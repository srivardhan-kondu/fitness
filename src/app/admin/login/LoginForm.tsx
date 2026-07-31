"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { login, type LoginState } from "../actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn--gold" disabled={pending} style={{ minHeight: 50 }}>
      {pending && <span className="spinner" aria-hidden="true" />}
      {pending ? "Checking…" : "Sign in"}
    </button>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, formAction] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={formAction} className="login-card">
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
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
          }}
        >
          FC
        </span>
        <span style={{ fontFamily: "var(--font-display)", fontSize: 16, letterSpacing: "2.2px", textTransform: "uppercase" }}>
          Coach dashboard
        </span>
      </div>

      <p className="meta" style={{ margin: 0 }}>
        This area holds client health information. Sign in to continue.
      </p>

      <input type="hidden" name="next" value={next} />

      <div className="field">
        <label className="field__label" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className="input"
          required
          autoFocus
          autoComplete="current-password"
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "login-error" : undefined}
        />
        {state.error && (
          <div className="field__error" id="login-error" role="alert">
            {state.error}
          </div>
        )}
      </div>

      <SubmitButton />
    </form>
  );
}
