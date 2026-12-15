"use client";

import { useActionState, useRef } from "react";

import { deleteList } from "@/app/actions/lists";
import type { FormState } from "@/lib/validation";

type Props = { id: string; name: string; itemCount: number };

/** Asks before deleting a list and everything in it. Afterwards the user is sent to the lists page. */
export function DeleteList({ id, name, itemCount }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, formAction, pending] = useActionState<FormState>(() => deleteList(id), {});

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="cloth-action">
        Delete
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="delete-list-title"
        className="card m-auto w-[calc(100%-2rem)] max-w-md text-foreground backdrop:bg-black/60"
      >
        <h2 id="delete-list-title" className="font-display text-2xl font-bold wrap-anywhere">
          Delete list “{name}”?
        </h2>
        <p className="mt-2 text-muted">
          {itemCount > 0 && `This also deletes ${itemCount === 1 ? "its 1 item" : `its ${itemCount} items`}. `}
          You can&apos;t undo this.
        </p>
        {state.error && (
          <p role="alert" className="error mt-4">
            {state.error}
          </p>
        )}
        <form action={formAction} className="mt-6 flex justify-end gap-2">
          {/* Cancel comes first, so the cursor starts on the safe choice. */}
          <button type="button" className="btn-ghost" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button type="submit" className="btn-primary bg-danger" disabled={pending}>
            Yes, delete
          </button>
        </form>
      </dialog>
    </>
  );
}
