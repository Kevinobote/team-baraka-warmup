"use client";

import { useRef, useState } from "react";

import { renameList } from "@/app/actions/lists";
import { TextForm } from "@/components/TextForm";

export function RenameList({ id, name }: { id: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [formKey, setFormKey] = useState(0);
  const close = () => dialog.current?.close();

  function open() {
    setFormKey((key) => key + 1); // start with a fresh form each time
    dialog.current?.showModal();
  }

  return (
    <>
      <button type="button" onClick={open} className="link min-h-11">
        Rename
      </button>
      <dialog
        ref={dialog}
        className="card m-auto w-[calc(100%-2rem)] max-w-md text-inherit backdrop:bg-black/60"
      >
        <h2 className="mb-4 text-xl font-semibold wrap-anywhere">Rename list “{name}”</h2>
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