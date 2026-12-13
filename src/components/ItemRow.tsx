"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";

import { deleteItem, editItem, setItemDone } from "@/app/actions/items";
import type { FormState } from "@/lib/validation";

type Item = { id: string; text: string; done: boolean };

/** One item in a list: tick it off, delete it, or edit it. Edit swaps the text for a box with Save and Cancel. */
export function ItemRow({ item }: { item: Item }) {
  const [editing, setEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const checkbox = useRef<HTMLInputElement>(null);
  const keepFocus = useRef(false);
  const [done, setOptimisticDone] = useOptimistic(item.done);
  const [error, setError] = useState<string>();
  const [pending, startChange] = useTransition();

  function change(action: () => Promise<FormState>, optimisticDone?: boolean) {
    startChange(async () => {
      if (optimisticDone !== undefined) setOptimisticDone(optimisticDone);
      setError(undefined);
      const result = await action();
      setError(result.error);
    });
  }

  // A ticked item moves down the list, which can drop keyboard focus. Give it back.
  useEffect(() => {
    if (keepFocus.current && document.activeElement === document.body) checkbox.current?.focus();
    keepFocus.current = false;
  }, [item.done]);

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
        <div className="flex items-center gap-1">
          <label className="tick flex size-11 shrink-0 cursor-pointer items-center justify-center">
            {/* Never disabled: that would drop focus, and a mistake should be undoable at once. */}
            <input
              ref={checkbox}
              type="checkbox"
              className="size-5 cursor-pointer accent-accent"
              aria-label={`Done: ${item.text}`}
              checked={done}
              onChange={(event) => {
                const next = event.target.checked;
                // A short buzz for finishing something, where the device supports it.
                if (next) navigator.vibrate?.(10);
                keepFocus.current = document.activeElement === event.target;
                change(() => setItemDone(item.id, next), next);
              }}
            />
          </label>
          <p className="min-w-0 flex-1 wrap-anywhere">
            <span className="strike" data-done={done}>
              {item.text}
            </span>
          </p>
          <button
            ref={editButton}
            type="button"
            className="btn-ghost shrink-0"
            aria-label={`Edit ${item.text}`}
            onClick={() => setEditing(true)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn-ghost shrink-0"
            aria-label={`Delete ${item.text}`}
            disabled={pending}
            onClick={(event) => {
              // This row is about to go, so move focus to its neighbour's checkbox.
              const row = event.currentTarget.closest("li");
              const next = row?.nextElementSibling ?? row?.previousElementSibling;
              next?.querySelector<HTMLInputElement>("input[type=checkbox]")?.focus();
              change(() => deleteItem(item.id));
            }}
          >
            Delete
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="error mt-2">
          {error}
        </p>
      )}
    </li>
  );
}

function EditForm({ item, onClose }: { item: Item; onClose: () => void }) {
  const errorId = useId();
  const inputId = useId();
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
      <label htmlFor={inputId} className="-mb-1 pl-1 text-sm font-medium">
        Item text
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id={inputId}
          name="text"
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
