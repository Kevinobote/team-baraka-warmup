"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState } from "react";

import { editItem } from "@/app/actions/items";
import type { FormState } from "@/lib/validation";

type Item = { id: string; text: string };

/** One item in a list. Edit swaps the text for a box with Save and Cancel. */
export function ItemRow({ item }: { item: Item }) {
  const [editing, setEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  // Closing the box puts keyboard users back on the Edit button they came from.
  useEffect(() => {
    if (!editing && returnFocus.current) {
      returnFocus.current = false;
      editButton.current?.focus();
    }
  }, [editing]);

  function close() {
    returnFocus.current = true;
    setEditing(false);
  }

  return (
    <li className="card p-3">
      {editing ? (
        <EditForm item={item} onClose={close} />
      ) : (
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 pl-1 wrap-anywhere">{item.text}</p>
          <button
            ref={editButton}
            type="button"
            className="btn-ghost shrink-0"
            aria-label={`Edit ${item.text}`}
            onClick={() => setEditing(true)}
          >
            Edit
          </button>
        </div>
      )}
    </li>
  );
}

function EditForm({ item, onClose }: { item: Item; onClose: () => void }) {
  const errorId = useId();
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    async (prev, form) => {
      const result = await editItem(item.id, prev, form);
      // A transition closes the box together with the updated text, so the old text doesn't flash.
      if (!result.error) startTransition(onClose);
      return result;
    },
    { text: item.text },
  );

  return (
    <form action={formAction} className="flex flex-col gap-2" noValidate>
      <div className="flex flex-wrap gap-2">
        <input
          name="text"
          aria-label="Item text"
          defaultValue={state.text}
          autoComplete="off"
          autoFocus
          className="input min-w-0 flex-1 basis-48"
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? errorId : undefined}
          onKeyDown={(event) => {
            if (event.key === "Escape") onClose();
          }}
        />
        <button type="submit" className="btn-primary shrink-0" disabled={pending}>
          Save
        </button>
        <button type="button" className="btn-ghost shrink-0" onClick={onClose} disabled={pending}>
          Cancel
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
