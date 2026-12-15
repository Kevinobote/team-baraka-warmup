"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import { renameList } from "@/app/actions/lists";
import { TextForm } from "@/components/TextForm";

export function RenameList({ id, name }: { id: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [formKey, setFormKey] = useState(0);
  const close = () => dialog.current?.close();

  function open() {
    // Start with a fresh form each time. It must be in place before the pop-up opens,
    // because that's when the browser puts the cursor in the first box.
    flushSync(() => setFormKey((key) => key + 1));
    dialog.current?.showModal();
  }

  return (
    <>
      <button type="button" onClick={open} className="cloth-action">
        Rename
      </button>
      <dialog
        ref={dialog}
        className="card m-auto w-[calc(100%-2rem)] max-w-md text-foreground backdrop:bg-black/60"
      >
        <h2 className="mb-4 font-display text-2xl font-bold wrap-anywhere">Rename list “{name}”</h2>
        <TextForm
          key={formKey}
          action={renameList.bind(null, id)}
          label="New list name"
          placeholder="New list name"
          submitLabel="Rename"
          defaultValue={name}
          onSuccess={close}
          onCancel={close}
        />
      </dialog>
    </>
  );
}