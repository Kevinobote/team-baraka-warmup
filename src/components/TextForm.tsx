"use client";

import { useActionState, useId } from "react";

import type { FormState } from "@/lib/validation";

type Props = {
  /** Reads the typed text from the "text" field. Return {} to clear the box, or { error, text } to keep it. */
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  label: string;
  placeholder: string;
  submitLabel: string;
};

/** A text box and a button for adding one thing, such as a list. */
export function TextForm({ action, label, placeholder, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  const errorId = useId();
  const inputId = useId();

  return (
    <form action={formAction} className="flex flex-col gap-2" noValidate>
      <label htmlFor={inputId} className="-mb-1 text-sm font-medium">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          name="text"
          placeholder={placeholder}
          defaultValue={state.text}
          autoComplete="off"
          className="input min-w-0 flex-1"
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? errorId : undefined}
        />
        <button type="submit" className="btn-primary shrink-0" disabled={pending}>
          {submitLabel}
        </button>
      </div>
      {state.error && (
        <p id={errorId} role="alert" className="error">
          {state.error}
        </p>
      )}
    </form>
  );
}
