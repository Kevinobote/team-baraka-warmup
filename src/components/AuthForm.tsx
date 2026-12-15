"use client";

import Link from "next/link";
import { useActionState } from "react";

import { logIn, signUp } from "@/app/actions/auth";
import { PASSWORD_MIN, type FormState } from "@/lib/validation";

const MODES = {
  login: {
    action: logIn,
    title: "Log in",
    submit: "Log in",
    pending: "Logging in…",
    passwordAutoComplete: "current-password",
    switchText: "New here?",
    switchLink: "Create an account",
    switchHref: "/signup",
  },
  signup: {
    action: signUp,
    title: "Create your account",
    submit: "Sign up",
    pending: "Creating account…",
    passwordAutoComplete: "new-password",
    switchText: "Already have an account?",
    switchLink: "Log in",
    switchHref: "/login",
  },
} as const;

export function AuthForm({ mode }: { mode: keyof typeof MODES }) {
  const copy = MODES[mode];
  const [state, formAction, pending] = useActionState<FormState, FormData>(copy.action, {});
  const describedBy = state.error ? "auth-error" : undefined;

  return (
    <div className="card w-full max-w-sm">
      <h1 className="text-2xl font-semibold">{copy.title}</h1>
      <form action={formAction} className="mt-6 flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={state.email}
            className="input"
            aria-invalid={Boolean(state.error)}
            aria-describedby={describedBy}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Password
          <input
            name="password"
            type="password"
            autoComplete={copy.passwordAutoComplete}
            className="input"
            aria-invalid={Boolean(state.error)}
            aria-describedby={describedBy}
          />
          {mode === "signup" && (
            <span className="font-normal text-muted">At least {PASSWORD_MIN} characters.</span>
          )}
        </label>
        {state.error && (
          <p id="auth-error" role="alert" className="error">
            {state.error}
          </p>
        )}
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? copy.pending : copy.submit}
        </button>
      </form>
      <p className="mt-4 text-sm text-muted">
        {copy.switchText}{" "}
        <Link href={copy.switchHref} className="link inline-flex min-h-11 items-center">
          {copy.switchLink}
        </Link>
      </p>
    </div>
  );
}
