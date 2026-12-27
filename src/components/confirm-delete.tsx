"use client";
import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

function Confirm() {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="btn btn-danger"><Trash2 size={15} />{pending ? "Deleting…" : "Yes, delete"}</button>;
}

export function ConfirmDelete({ action, name, id, what, done }: {
  action: (form: FormData) => Promise<void>; name: string; id: string; what: string; done?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="btn btn-danger" onClick={() => dialog.current?.showModal()}>
        <Trash2 size={14} />Delete
      </button>
      <dialog ref={dialog} className="m-auto w-[min(92vw,24rem)] rounded-xl border border-line bg-surface p-5 text-left text-text backdrop:bg-black/70">
        <h2 className="text-lg font-semibold">Are you sure?</h2>
        <p className="mt-1 text-sm text-muted">This {what} will be deleted. You cannot undo this.</p>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" autoFocus className="btn" onClick={() => dialog.current?.close()}>Cancel</button>
          {/* A redirecting action is passed straight through; others get a toast. */}
          <form action={done ? async (form) => { await action(form); toast.success(done); } : action}>
            <input type="hidden" name={name} value={id} />
            <Confirm />
          </form>
        </div>
      </dialog>
    </>
  );
}
