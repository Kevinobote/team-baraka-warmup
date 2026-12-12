"use client";

import Link from "next/link";
import { useActionState } from "react";

import { logIn } from "@/app/actions/auth";
import type { FormState } from "@/lib/validation";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(logIn, {});
  const describedBy = state.error ? "login-error" : undefined;

  return (
    <div className="card w-full max-w-sm">
      <h1 className="text-2xl font-semibold">Log in</h1>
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
            autoComplete="current-password"
            className="input"
            aria-invalid={Boolean(state.error)}
            aria-describedby={describedBy}
          />
        </label>
        {state.error && (
          <p id="login-error" role="alert" className="error">
            {state.error}
          </p>
        )}
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        New here?{" "}
        <Link href="/signup" className="link">
          Create an account
        </Link>
      </p>
    </div>
  );
}
